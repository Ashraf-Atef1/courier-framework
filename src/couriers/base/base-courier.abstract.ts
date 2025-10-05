import { Logger } from '@nestjs/common';
import { HttpClientService } from '../../http/services/http-client.service';
import {
  CourierInterface,
  CourierConfig,
  CreateShipmentRequest,
  CreateShipmentResponse,
  TrackingResponse,
  PrintLabelResponse,
  CancelShipmentResponse,
  Address,
  PackageDetails,
} from '../../common/interfaces/courier.interface';
import { CourierStatus } from '../../common/enums/courier-status.enum';
import { CourierConfigException, ShipmentValidationException } from '../../common/exceptions/courier.exceptions';

/**
 * Abstract base courier class that provides common functionality
 * All courier implementations should extend this class
 */
export abstract class BaseCourier implements CourierInterface {
  protected readonly logger = new Logger(this.constructor.name);
  protected config: CourierConfig;
  protected httpClient: HttpClientService;
  protected isInitialized = false;

  constructor(httpClient: HttpClientService) {
    this.httpClient = httpClient;
  }

  /**
   * Initialize the courier with configuration
   */
  async initialize(config: CourierConfig): Promise<void> {
    this.validateConfig(config);
    this.config = config;
    
    // Initialize HTTP client
    this.httpClient.initialize({
      baseURL: config.baseUrl,
      timeout: config.timeout || 30000,
      retry: {
        maxAttempts: config.retryAttempts || 3,
        baseDelay: 1000,
        maxDelay: 10000,
        backoffMultiplier: 2,
      },
      headers: this.getDefaultHeaders(),
    });

    // Set authentication if provided
    if (config.apiSecret) {
      this.httpClient.setAuth(config.apiKey, config.apiSecret);
    }

    this.isInitialized = true;
    this.logger.log(`Courier ${this.getProviderName()} initialized successfully`);
  }

  /**
   * Create a new shipment
   */
  async createShipment(request: CreateShipmentRequest): Promise<CreateShipmentResponse> {
    this.ensureInitialized();
    
    // Validate request
    const validation = await this.validateShipmentRequest(request);
    if (!validation.valid) {
      throw new ShipmentValidationException(validation.errors.join(', '));
    }

    try {
      this.logger.log(`Creating shipment for reference: ${request.referenceNumber}`);
      const response = await this.createShipmentInternal(request);
      this.logger.log(`Shipment created successfully: ${response.waybillNumber}`);
      return response;
    } catch (error) {
      this.logger.error(`Failed to create shipment: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Track shipment status
   */
  async trackShipment(waybillNumber: string): Promise<TrackingResponse> {
    this.ensureInitialized();
    
    try {
      this.logger.log(`Tracking shipment: ${waybillNumber}`);
      const response = await this.trackShipmentInternal(waybillNumber);
      this.logger.log(`Shipment tracking completed: ${waybillNumber}`);
      return response;
    } catch (error) {
      this.logger.error(`Failed to track shipment: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Print shipment label
   */
  async printLabel(waybillNumber: string): Promise<PrintLabelResponse> {
    this.ensureInitialized();
    
    try {
      this.logger.log(`Printing label for shipment: ${waybillNumber}`);
      const response = await this.printLabelInternal(waybillNumber);
      this.logger.log(`Label printed successfully: ${waybillNumber}`);
      return response;
    } catch (error) {
      this.logger.error(`Failed to print label: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Cancel shipment (optional implementation)
   */
  async cancelShipment?(waybillNumber: string, reason?: string): Promise<CancelShipmentResponse> {
    this.ensureInitialized();
    
    if (!this.supportsFeature('cancellation')) {
      throw new Error(`Cancellation not supported by ${this.getProviderName()}`);
    }

    try {
      this.logger.log(`Cancelling shipment: ${waybillNumber}`);
      const response = await this.cancelShipmentInternal(waybillNumber, reason);
      this.logger.log(`Shipment cancelled successfully: ${waybillNumber}`);
      return response;
    } catch (error) {
      this.logger.error(`Failed to cancel shipment: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Check if courier supports a specific feature
   */
  supportsFeature(feature: string): boolean {
    const supportedFeatures = this.getSupportedFeatures();
    return supportedFeatures.includes(feature);
  }

  /**
   * Validate shipment request
   */
  async validateShipmentRequest(request: CreateShipmentRequest): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    // Common validations
    if (!request.referenceNumber?.trim()) {
      errors.push('Reference number is required');
    }

    if (!request.sender) {
      errors.push('Sender information is required');
    } else {
      errors.push(...this.validateAddress(request.sender, 'sender'));
    }

    if (!request.recipient) {
      errors.push('Recipient information is required');
    } else {
      errors.push(...this.validateAddress(request.recipient, 'recipient'));
    }

    if (!request.package) {
      errors.push('Package information is required');
    } else {
      errors.push(...this.validatePackage(request.package));
    }

    // Courier-specific validations
    const courierErrors = await this.validateShipmentRequestInternal(request);
    errors.push(...courierErrors);

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Ensure courier is initialized
   */
  protected ensureInitialized(): void {
    if (!this.isInitialized) {
      throw new CourierConfigException('Courier not initialized. Call initialize() first.');
    }
  }

  /**
   * Validate configuration
   */
  protected validateConfig(config: CourierConfig): void {
    if (!config.apiKey?.trim()) {
      throw new CourierConfigException('API key is required');
    }

    if (!config.baseUrl?.trim()) {
      throw new CourierConfigException('Base URL is required');
    }
  }

  /**
   * Validate address
   */
  protected validateAddress(address: Address, type: string): string[] {
    const errors: string[] = [];

    if (!address.name?.trim()) {
      errors.push(`${type} name is required`);
    }

    if (!address.addressLine1?.trim()) {
      errors.push(`${type} address line 1 is required`);
    }

    if (!address.city?.trim()) {
      errors.push(`${type} city is required`);
    }

    if (!address.postalCode?.trim()) {
      errors.push(`${type} postal code is required`);
    }

    if (!address.country?.trim()) {
      errors.push(`${type} country is required`);
    }

    if (!address.phone?.trim()) {
      errors.push(`${type} phone is required`);
    }

    return errors;
  }

  /**
   * Validate package details
   */
  protected validatePackage(packageDetails: PackageDetails): string[] {
    const errors: string[] = [];

    if (!packageDetails.weight || packageDetails.weight <= 0) {
      errors.push('Package weight must be greater than 0');
    }

    if (!packageDetails.length || packageDetails.length <= 0) {
      errors.push('Package length must be greater than 0');
    }

    if (!packageDetails.width || packageDetails.width <= 0) {
      errors.push('Package width must be greater than 0');
    }

    if (!packageDetails.height || packageDetails.height <= 0) {
      errors.push('Package height must be greater than 0');
    }

    return errors;
  }

  /**
   * Get default headers for HTTP requests
   */
  protected getDefaultHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'User-Agent': 'ZidShip-Courier-Framework/1.0.0',
    };
  }

  // Abstract methods that must be implemented by concrete courier classes

  /**
   * Get courier provider name
   */
  abstract getProviderName(): string;

  /**
   * Map courier-specific status to unified status
   */
  abstract mapStatus(courierStatus: string): CourierStatus;

  /**
   * Get supported features
   */
  abstract getSupportedFeatures(): string[];

  /**
   * Internal shipment creation implementation
   */
  protected abstract createShipmentInternal(request: CreateShipmentRequest): Promise<CreateShipmentResponse>;

  /**
   * Internal shipment tracking implementation
   */
  protected abstract trackShipmentInternal(waybillNumber: string): Promise<TrackingResponse>;

  /**
   * Internal label printing implementation
   */
  protected abstract printLabelInternal(waybillNumber: string): Promise<PrintLabelResponse>;

  /**
   * Internal shipment cancellation implementation (optional)
   */
  protected abstract cancelShipmentInternal?(waybillNumber: string, reason?: string): Promise<CancelShipmentResponse>;

  /**
   * Internal shipment request validation
   */
  protected abstract validateShipmentRequestInternal(request: CreateShipmentRequest): Promise<string[]>;
}
