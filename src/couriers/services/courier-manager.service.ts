import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CourierInterface, CourierConfig } from '../../common/interfaces/courier.interface';
import { CourierProvider } from '../../common/enums/courier-status.enum';
import { 
  CourierNotFoundException, 
  FeatureNotSupportedException,
  CourierApiException,
  CourierConfigException,
  ErrorCode 
} from '../../common/exceptions/courier.exceptions';
import { SmsaCourierService } from '../smsa/smsa-courier.service';
import { AramexCourierService } from '../aramex/aramex-courier.service';

/**
 * Courier manager service that handles multiple courier integrations
 * This is the main service that provides a unified interface to all couriers
 */
@Injectable()
export class CourierManagerService implements OnModuleInit {
  private readonly logger = new Logger(CourierManagerService.name);
  private couriers: Map<string, CourierInterface> = new Map();

  constructor(
    private readonly smsaCourier: SmsaCourierService,
    private readonly aramexCourier: AramexCourierService,
  ) {}

  async onModuleInit() {
    await this.initializeDefaultCouriers();
  }

  /**
   * Initialize default couriers
   */
  private async initializeDefaultCouriers(): Promise<void> {
    // Initialize SMSA
    await this.smsaCourier.initialize({
      apiKey: 'smsa-test-api-key',
      baseUrl: 'https://api.smsa.com',
      sandbox: true,
      additionalConfig: {
        mockMode: true, // Enable mock mode for testing
      },
    });
    this.couriers.set(CourierProvider.SMSA, this.smsaCourier);

    // Initialize Aramex
    await this.aramexCourier.initialize({
      apiKey: 'aramex-test-api-key',
      baseUrl: 'https://api.aramex.com',
      sandbox: true,
      additionalConfig: {
        mockMode: true, // Enable mock mode for testing
      },
    });
    this.couriers.set(CourierProvider.ARAMEX, this.aramexCourier);


    this.logger.log('Default couriers initialized: SMSA, Aramex');
  }

  /**
   * Register a new courier
   */
  async registerCourier(provider: string, courier: CourierInterface, config: CourierConfig): Promise<void> {
    try {
      await courier.initialize(config);
      this.couriers.set(provider, courier);
      this.logger.log(`Courier ${provider} registered successfully`);
    } catch (error) {
      this.logger.error(`Failed to register courier ${provider}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get a courier by provider name with detailed error context
   */
  getCourier(provider: string): CourierInterface {
    const normalizedProvider = provider.toUpperCase();
    const courier = this.couriers.get(normalizedProvider);
    
    if (!courier) {
      const availableCouriers = this.getAvailableProviders();
      const similarCouriers = availableCouriers.filter(c => 
        c.toLowerCase().includes(provider.toLowerCase()) || 
        provider.toLowerCase().includes(c.toLowerCase())
      );
      
      throw new CourierNotFoundException(
        provider,
        availableCouriers,
        {
          requestedProvider: provider,
          normalizedProvider,
          availableCouriers,
          similarCouriers,
          suggestion: similarCouriers.length > 0 
            ? `Did you mean: ${similarCouriers.join(', ')}?` 
            : `Available couriers: ${availableCouriers.join(', ')}`,
        }
      );
    }
    
    return courier;
  }

  /**
   * Get all registered couriers
   */
  getAllCouriers(): Map<string, CourierInterface> {
    return new Map(this.couriers);
  }

  /**
   * Get available courier providers
   */
  getAvailableProviders(): string[] {
    return Array.from(this.couriers.keys());
  }

  /**
   * Check if a courier is registered
   */
  isCourierRegistered(provider: string): boolean {
    return this.couriers.has(provider);
  }

  /**
   * Get couriers that support a specific feature
   */
  getCouriersByFeature(feature: string): string[] {
    const supportedCouriers: string[] = [];
    
    for (const [provider, courier] of this.couriers) {
      if (courier.supportsFeature(feature)) {
        supportedCouriers.push(provider);
      }
    }
    
    return supportedCouriers;
  }

  /**
   * Get the best courier for a shipment based on criteria
   */
  getBestCourier(criteria: {
    origin?: string;
    destination?: string;
    senderCountry?: string;
    recipientCountry?: string;
    weight?: number;
    priority?: string;
    features?: string[];
  }): string | null {
    const availableCouriers = this.getAvailableProviders();
    
    // Filter by features if specified
    let candidateCouriers = availableCouriers;
    if (criteria.features && criteria.features.length > 0) {
      candidateCouriers = criteria.features
        .map(feature => this.getCouriersByFeature(feature))
        .reduce((acc, curr) => acc.filter(courier => curr.includes(courier)), availableCouriers);
    }

    if (candidateCouriers.length === 0) {
      return null;
    }

    // Smart courier selection based on origin and destination
    // Use alternative property names as fallbacks
    const origin = (criteria.origin || criteria.senderCountry)?.toUpperCase();
    const destination = (criteria.destination || criteria.recipientCountry)?.toUpperCase();
    
    // Saudi Arabia domestic shipments - prefer SMSA
    if (origin === 'SA' && destination === 'SA') {
      if (candidateCouriers.includes('SMSA')) {
        this.logger.log('Selected SMSA for Saudi domestic shipment');
        return 'SMSA';
      }
    }
    
    // International shipments - prefer Aramex
    if (origin !== destination) {
      if (candidateCouriers.includes('ARAMEX')) {
        this.logger.log('Selected Aramex for international shipment');
        return 'ARAMEX';
      }
    }
    
    // MENA region shipments - prefer Aramex
    const menaCountries = ['SA', 'AE', 'EG', 'JO', 'KW', 'QA', 'BH', 'OM', 'IQ', 'LB', 'SY', 'YE'];
    if (menaCountries.includes(origin) && menaCountries.includes(destination)) {
      if (candidateCouriers.includes('ARAMEX')) {
        this.logger.log('Selected Aramex for MENA region shipment');
        return 'ARAMEX';
      }
    }
    
    // Express priority - prefer Aramex for international, SMSA for domestic
    if (criteria.priority === 'EXPRESS') {
      if (origin !== destination && candidateCouriers.includes('ARAMEX')) {
        this.logger.log('Selected Aramex for express international shipment');
        return 'ARAMEX';
      }
      if (origin === destination && candidateCouriers.includes('SMSA')) {
        this.logger.log('Selected SMSA for express domestic shipment');
        return 'SMSA';
      }
    }
    
    // Weight-based selection (if both couriers available)
    if (criteria.weight) {
      // For heavy packages, prefer Aramex
      if (criteria.weight > 5 && candidateCouriers.includes('ARAMEX')) {
        this.logger.log('Selected Aramex for heavy package');
        return 'ARAMEX';
      }
      // For light packages, prefer SMSA for domestic
      if (criteria.weight <= 2 && origin === destination && candidateCouriers.includes('SMSA')) {
        this.logger.log('Selected SMSA for light domestic package');
        return 'SMSA';
      }
    }
    
    // Default fallback - return first available courier
    this.logger.log(`Using fallback courier selection: ${candidateCouriers[0]}`);
    return candidateCouriers[0];
  }

  /**
   * Execute a courier operation with detailed error handling
   */
  async executeCourierOperation<T>(
    provider: string,
    operation: (courier: CourierInterface) => Promise<T>
  ): Promise<T> {
    const courier = this.getCourier(provider);
    
    try {
      this.logger.debug(`Executing courier operation for ${provider}`);
      const result = await operation(courier);
      this.logger.debug(`Courier operation completed successfully for ${provider}`);
      return result;
    } catch (error) {
      // Enhanced error logging with context
      this.logger.error(`Courier operation failed for ${provider}`, {
        provider,
        error: error.message,
        stack: error.stack,
        errorType: error.constructor?.name || 'Unknown',
        operation: operation.name || 'unknown',
        courierStatus: 'initialized', // Assume initialized if courier exists
        availableCouriers: this.getAvailableProviders(),
      });

      // Re-throw with enhanced context if it's not already a courier exception
      if (!(error instanceof CourierApiException || 
            error instanceof CourierConfigException || 
            error instanceof CourierNotFoundException)) {
        throw new CourierApiException(
          `Operation failed for courier '${provider}': ${error.message}`,
          provider,
          undefined,
          undefined,
          { originalError: error.message },
          {
            operation: operation.name || 'unknown',
            courierStatus: 'initialized', // Assume initialized if courier exists
            availableCouriers: this.getAvailableProviders(),
          }
        );
      }

      throw error;
    }
  }

  /**
   * Check if a courier supports a specific feature
   */
  supportsFeature(provider: string, feature: string): boolean {
    const courier = this.getCourier(provider);
    return courier.supportsFeature(feature);
  }

  /**
   * Get courier capabilities
   */
  getCourierCapabilities(provider: string): {
    provider: string;
    supportedFeatures: string[];
    name: string;
  } {
    const courier = this.getCourier(provider);
    
    return {
      provider,
      supportedFeatures: this.getSupportedFeatures(provider),
      name: courier.getProviderName(),
    };
  }

  /**
   * Get supported features for a courier
   */
  private getSupportedFeatures(provider: string): string[] {
    const courier = this.getCourier(provider);
    const features: string[] = [];
    
    // Check common features
    const commonFeatures = [
      'cancellation',
      'cod',
      'insurance',
      'signature_required',
      'saturday_delivery',
      'sunday_delivery',
      'express',
      'overnight',
      'same_day',
    ];
    
    for (const feature of commonFeatures) {
      if (courier.supportsFeature(feature)) {
        features.push(feature);
      }
    }
    
    return features;
  }

  /**
   * Health check for all couriers
   */
  async healthCheck(): Promise<Record<string, { status: string; message?: string }>> {
    const results: Record<string, { status: string; message?: string }> = {};
    
    for (const [provider, courier] of this.couriers) {
      try {
        // Simple health check - try to get provider name
        const name = courier.getProviderName();
        results[provider] = { status: 'healthy', message: `Provider: ${name}` };
      } catch (error) {
        results[provider] = { status: 'unhealthy', message: error.message };
      }
    }
    
    return results;
  }
}
