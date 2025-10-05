import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { Cacheable, CacheEvict, CachePut } from '../shared/decorators/cache.decorator';
import { CourierManagerService } from '../couriers/services/courier-manager.service';
import { ShipmentEntity } from '../database/entities/shipment.entity';
import { TrackingEventEntity } from '../database/entities/tracking-event.entity';
import {
  CreateShipmentResponse,
  TrackingResponse,
  PrintLabelResponse,
  CancelShipmentResponse,
} from '../common/interfaces/courier.interface';
import { CreateShipmentDto } from '../common/dto/create-shipment.dto';
import { CourierStatus } from '../common/enums/courier-status.enum';
import { 
  CourierNotFoundException,
  CourierApiException, 
  ShipmentValidationException, 
  DatabaseConstraintException,
  NoSuitableCourierException,
  ErrorCode 
} from '../common/exceptions/courier.exceptions';

/**
 * Shipments service that handles shipment operations
 */
@Injectable()
export class ShipmentsService {
  private readonly logger = new Logger(ShipmentsService.name);

  constructor(
    @InjectRepository(ShipmentEntity)
    private readonly shipmentRepository: Repository<ShipmentEntity>,
    @InjectRepository(TrackingEventEntity)
    private readonly trackingEventRepository: Repository<TrackingEventEntity>,
    private readonly courierManager: CourierManagerService,
  ) {}

  /**
   * Create a new shipment
   */
  @CacheEvict('shipment:*') // Clear all shipment-related cache
  async createShipment(
    request: CreateShipmentDto,
    courierProvider?: string,
  ): Promise<CreateShipmentResponse> {
    try {
      // Validate shipment data
      this.validateShipmentData(request);

      // Determine courier provider
      let provider: string;
      if (courierProvider) {
        // Validate that the specified courier exists
        if (!this.courierManager.getAvailableProviders().includes(courierProvider)) {
          throw new CourierNotFoundException(
            courierProvider,
            this.courierManager.getAvailableProviders(),
            { referenceNumber: request.referenceNumber }
          );
        }
        provider = courierProvider;
      } else {
        const criteria = {
          origin: request.sender.country,
          destination: request.recipient.country,
          weight: request.package.weight,
          priority: request.priority,
        };
        
        provider = this.courierManager.getBestCourier(criteria);
        
        if (!provider) {
          throw new NoSuitableCourierException(
            criteria,
            this.courierManager.getAvailableProviders(),
            { referenceNumber: request.referenceNumber }
          );
        }
      }

      this.logger.log(`Creating shipment with ${provider} for reference: ${request.referenceNumber}`);

      // Create shipment via courier
      const courierResponse = await this.courierManager.executeCourierOperation(
        provider,
        (courier) => courier.createShipment(request),
      );

      // Save shipment to database
      const shipment = await this.saveShipment(request, courierResponse, provider);

      // Add initial tracking event
      await this.addTrackingEvent(shipment.id, {
        status: CourierStatus.CREATED,
        description: 'Shipment created successfully',
        timestamp: new Date(),
      });

      this.logger.log(`Shipment created successfully: ${shipment.id}`);

      return {
        ...courierResponse,
        waybillNumber: shipment.waybillNumber,
        trackingNumber: shipment.trackingNumber,
        courierProvider: provider,
        serviceType: this.getServiceType(provider, request.sender.country, request.recipient.country),
      };
    } catch (error) {
      // Handle specific error types
      if (error instanceof QueryFailedError) {
        this.handleDatabaseError(error, request.referenceNumber);
      }
      
      this.logger.error(`Failed to create shipment for reference '${request.referenceNumber}': ${error.message}`, {
        error: error.message,
        stack: error.stack,
        referenceNumber: request.referenceNumber,
        courierProvider,
        requestData: {
          sender: request.sender,
          recipient: request.recipient,
          package: request.package,
        },
      });
      
      throw error;
    }
  }

  /**
   * Track a shipment
   */
  @Cacheable('shipment:tracking::waybillNumber', 300) // Cache for 5 minutes
  async trackShipment(waybillNumber: string): Promise<TrackingResponse> {
    try {
      // Get shipment from database
      const shipment = await this.shipmentRepository.findOne({
        where: { waybillNumber },
      });

      if (!shipment) {
        throw new Error(`Shipment not found: ${waybillNumber}`);
      }

      this.logger.log(`Tracking shipment: ${waybillNumber}`);

      // Track via courier
      const trackingResponse = await this.courierManager.executeCourierOperation(
        shipment.courierProvider,
        (courier) => courier.trackShipment(waybillNumber),
      );

      // Update shipment status
      await this.updateShipmentStatus(shipment.id, trackingResponse.status, trackingResponse.statusDescription);

      // Save tracking events
      for (const event of trackingResponse.events) {
        await this.addTrackingEvent(shipment.id, event);
      }

      this.logger.log(`Shipment tracking completed: ${waybillNumber}`);

      return trackingResponse;
    } catch (error) {
      this.logger.error(`Failed to track shipment: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Print shipment label
   */
  async printLabel(waybillNumber: string): Promise<PrintLabelResponse> {
    let shipment: any = null;
    
    try {
      // Get shipment from database
      shipment = await this.shipmentRepository.findOne({
        where: { waybillNumber },
      });

      if (!shipment) {
        throw new Error(`Shipment not found: ${waybillNumber}`);
      }

      this.logger.log(`Printing label for shipment: ${waybillNumber}`);

      // Check if shipment already has a label URL (for couriers like SMSA that generate labels during creation)
      if (shipment.labelUrl) {
        this.logger.log(`Label already available for shipment: ${waybillNumber}`);
        return {
          success: true,
          waybillNumber: shipment.waybillNumber,
          labelUrl: shipment.labelUrl,
          labelData: shipment.labelData || undefined,
        };
      }

      // Print label via courier
      const labelResponse = await this.courierManager.executeCourierOperation(
        shipment.courierProvider,
        (courier) => courier.printLabel(waybillNumber),
      );

      // Update shipment with label URL
      if (labelResponse.labelUrl) {
        await this.shipmentRepository.update(shipment.id, {
          labelUrl: labelResponse.labelUrl,
        });
      }

      this.logger.log(`Label printed successfully: ${waybillNumber}`);

      return labelResponse;
    } catch (error) {
      this.logger.error(`Failed to print label: ${error.message}`, error.stack);
      
      // Handle SMSA-specific limitation gracefully
      if (error.message.includes('SMSA labels are only available during shipment creation')) {
        // Check if shipment has a stored label URL
        if (shipment?.labelUrl) {
          this.logger.log(`Returning stored label for SMSA shipment: ${waybillNumber}`);
          return {
            success: true,
            waybillNumber: shipment.waybillNumber,
            labelUrl: shipment.labelUrl,
            labelData: shipment.labelData || undefined,
          };
        }
        
        throw new Error(`Label printing not supported for ${shipment?.courierProvider || 'this courier'}. Labels are generated during shipment creation and cannot be printed separately.`);
      }
      
      throw error;
    }
  }

  /**
   * Cancel a shipment
   */
  @CacheEvict('shipment:*', 'shipment:tracking::waybillNumber', 'shipment:details::waybillNumber', 'shipment:events::waybillNumber')
  async cancelShipment(waybillNumber: string, reason?: string): Promise<CancelShipmentResponse> {
    try {
      // Get shipment from database
      const shipment = await this.shipmentRepository.findOne({
        where: { waybillNumber },
      });

      if (!shipment) {
        throw new Error(`Shipment not found: ${waybillNumber}`);
      }

      // Check if courier supports cancellation
      if (!this.courierManager.supportsFeature(shipment.courierProvider, 'cancellation')) {
        throw new Error(`Cancellation not supported by ${shipment.courierProvider}`);
      }

      this.logger.log(`Cancelling shipment: ${waybillNumber}`);

      // Cancel via courier
      const cancelResponse = await this.courierManager.executeCourierOperation(
        shipment.courierProvider,
        (courier) => courier.cancelShipment(waybillNumber, reason),
      );

      // Update shipment status
      if (cancelResponse.success) {
        await this.updateShipmentStatus(shipment.id, CourierStatus.CANCELLED, 'Shipment cancelled');
      }

      this.logger.log(`Shipment cancellation completed: ${waybillNumber}`);

      return cancelResponse;
    } catch (error) {
      this.logger.error(`Failed to cancel shipment: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get shipment by waybill number
   */
  @Cacheable('shipment:details::waybillNumber', 600) // Cache for 10 minutes
  async getShipment(waybillNumber: string): Promise<ShipmentEntity> {
    const shipment = await this.shipmentRepository.findOne({
      where: { waybillNumber },
    });

    if (!shipment) {
      throw new Error(`Shipment not found: ${waybillNumber}`);
    }

    return shipment;
  }

  /**
   * Get shipment tracking events
   */
  @Cacheable('shipment:events::waybillNumber', 300) // Cache for 5 minutes
  async getTrackingEvents(waybillNumber: string): Promise<TrackingEventEntity[]> {
    const shipment = await this.getShipment(waybillNumber);
    
    return this.trackingEventRepository.find({
      where: { shipmentId: shipment.id },
      order: { timestamp: 'ASC' },
    });
  }

  /**
   * Save shipment to database
   */
  private async saveShipment(
    request: CreateShipmentDto,
    response: CreateShipmentResponse,
    provider: string,
  ): Promise<ShipmentEntity> {
    const shipment = this.shipmentRepository.create({
      referenceNumber: request.referenceNumber,
      waybillNumber: response.waybillNumber,
      trackingNumber: response.trackingNumber,
      courierProvider: provider as any,
      status: CourierStatus.CREATED,
      priority: request.priority,
      sender: request.sender,
      recipient: request.recipient,
      package: request.package,
      serviceType: request.serviceType,
      specialInstructions: request.specialInstructions,
      codAmount: request.codAmount,
      codCurrency: request.codCurrency,
      returnAddress: request.returnAddress,
      estimatedDeliveryDate: response.estimatedDeliveryDate,
      cost: response.cost,
      currency: response.currency,
      labelUrl: response.labelUrl,
      labelData: response.labelData,
      metadata: request.metadata,
    });

    return this.shipmentRepository.save(shipment);
  }

  /**
   * Update shipment status
   */
  private async updateShipmentStatus(
    shipmentId: string,
    status: CourierStatus,
    description: string,
  ): Promise<void> {
    await this.shipmentRepository.update(shipmentId, {
      status,
      lastStatusUpdate: new Date(),
      lastStatusDescription: description,
    });
  }

  /**
   * Add tracking event
   */
  private async addTrackingEvent(
    shipmentId: string,
    event: {
      status: CourierStatus;
      description: string;
      location?: string;
      details?: string;
      timestamp: Date;
    },
  ): Promise<TrackingEventEntity> {
    const trackingEvent = this.trackingEventRepository.create({
      shipmentId,
      status: event.status,
      description: event.description,
      location: event.location,
      details: event.details,
      timestamp: event.timestamp,
    });

    return this.trackingEventRepository.save(trackingEvent);
  }

  /**
   * Get service type based on courier and route
   */
  private getServiceType(provider: string, origin: string, destination: string): string {
    const isDomestic = origin === destination;
    const isMena = ['SA', 'AE', 'EG', 'JO', 'KW', 'QA', 'BH', 'OM', 'IQ', 'LB', 'SY', 'YE'].includes(origin) &&
                   ['SA', 'AE', 'EG', 'JO', 'KW', 'QA', 'BH', 'OM', 'IQ', 'LB', 'SY', 'YE'].includes(destination);

    if (provider === 'SMSA') {
      return isDomestic ? 'DOMESTIC_EXPRESS' : 'INTERNATIONAL_EXPRESS';
    } else if (provider === 'ARAMEX') {
      if (isDomestic) {
        return 'DOMESTIC_EXPRESS';
      } else if (isMena) {
        return 'MENA_EXPRESS';
      } else {
        return 'INTERNATIONAL_EXPRESS';
      }
    }

    return 'STANDARD';
  }

  /**
   * Validate shipment data with detailed error messages
   */
  private validateShipmentData(request: CreateShipmentDto): void {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate reference number
    if (!request.referenceNumber || request.referenceNumber.trim().length === 0) {
      errors.push('Reference number is required');
    } else if (request.referenceNumber.length > 50) {
      errors.push('Reference number must be 50 characters or less');
    }

    // Validate sender
    if (!request.sender) {
      errors.push('Sender information is required');
    } else {
      if (!request.sender.name || request.sender.name.trim().length === 0) {
        errors.push('Sender name is required');
      }
      if (!request.sender.addressLine1 || request.sender.addressLine1.trim().length === 0) {
        errors.push('Sender address line 1 is required');
      }
      if (!request.sender.city || request.sender.city.trim().length === 0) {
        errors.push('Sender city is required');
      }
      if (!request.sender.country || request.sender.country.trim().length === 0) {
        errors.push('Sender country is required');
      }
      if (!request.sender.phone || request.sender.phone.trim().length === 0) {
        errors.push('Sender phone is required');
      }
    }

    // Validate recipient
    if (!request.recipient) {
      errors.push('Recipient information is required');
    } else {
      if (!request.recipient.name || request.recipient.name.trim().length === 0) {
        errors.push('Recipient name is required');
      }
      if (!request.recipient.addressLine1 || request.recipient.addressLine1.trim().length === 0) {
        errors.push('Recipient address line 1 is required');
      }
      if (!request.recipient.city || request.recipient.city.trim().length === 0) {
        errors.push('Recipient city is required');
      }
      if (!request.recipient.country || request.recipient.country.trim().length === 0) {
        errors.push('Recipient country is required');
      }
      if (!request.recipient.phone || request.recipient.phone.trim().length === 0) {
        errors.push('Recipient phone is required');
      }
    }

    // Validate package
    if (!request.package) {
      errors.push('Package information is required');
    } else {
      if (!request.package.weight || request.package.weight <= 0) {
        errors.push('Package weight must be greater than 0');
      } else if (request.package.weight > 50) {
        warnings.push('Package weight exceeds 50kg - may require special handling');
      }

      if (!request.package.description || request.package.description.trim().length === 0) {
        errors.push('Package description is required');
      }

      // Validate dimensions
      const { length, width, height } = request.package;
      if (length && (length <= 0 || length > 200)) {
        errors.push('Package length must be between 1 and 200 cm');
      }
      if (width && (width <= 0 || width > 200)) {
        errors.push('Package width must be between 1 and 200 cm');
      }
      if (height && (height <= 0 || height > 200)) {
        errors.push('Package height must be between 1 and 200 cm');
      }

      // Check total dimensions
      if (length && width && height) {
        const totalDimensions = length + width + height;
        if (totalDimensions > 300) {
          warnings.push('Total package dimensions exceed 300cm - may require special handling');
        }
      }
    }

    // Validate priority
    if (request.priority && !['STANDARD', 'EXPRESS', 'PRIORITY'].includes(request.priority)) {
      errors.push('Priority must be one of: STANDARD, EXPRESS, PRIORITY');
    }

    // Validate COD amount
    if (request.codAmount && request.codAmount < 0) {
      errors.push('COD amount cannot be negative');
    }

    // Validate insurance amount
    if (request.insuranceAmount && request.insuranceAmount < 0) {
      errors.push('Insurance amount cannot be negative');
    }

    // Validate email formats
    if (request.sender.email && !this.isValidEmail(request.sender.email)) {
      errors.push('Sender email format is invalid');
    }
    if (request.recipient.email && !this.isValidEmail(request.recipient.email)) {
      errors.push('Recipient email format is invalid');
    }

    // Throw validation error if there are any errors
    if (errors.length > 0) {
      throw new ShipmentValidationException(
        `Validation failed: ${errors.join('; ')}`,
        undefined,
        undefined,
        'Data validation',
        {
          errors,
          warnings,
          referenceNumber: request.referenceNumber,
          validationFields: {
            sender: request.sender,
            recipient: request.recipient,
            package: request.package,
          },
        }
      );
    }

    // Log warnings if any
    if (warnings.length > 0) {
      this.logger.warn(`Shipment validation warnings for reference '${request.referenceNumber}': ${warnings.join('; ')}`);
    }
  }

  /**
   * Validate email format
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Handle database errors with detailed context
   */
  private handleDatabaseError(error: QueryFailedError, referenceNumber: string): never {
    const errorMessage = error.message;
    
    // Handle unique constraint violations
    if (errorMessage.includes('duplicate key value violates unique constraint')) {
      const constraintMatch = errorMessage.match(/constraint "([^"]+)"/);
      const constraintName = constraintMatch ? constraintMatch[1] : 'unknown';
      
      if (constraintName.includes('reference') || constraintName.includes('waybill')) {
        throw new DatabaseConstraintException(
          constraintName,
          'shipments',
          referenceNumber,
          {
            referenceNumber,
            constraintType: 'unique',
            suggestion: 'Use a different reference number',
          }
        );
      }
    }

    // Handle foreign key constraint violations
    if (errorMessage.includes('violates foreign key constraint')) {
      const constraintMatch = errorMessage.match(/constraint "([^"]+)"/);
      const constraintName = constraintMatch ? constraintMatch[1] : 'unknown';
      
      throw new DatabaseConstraintException(
        constraintName,
        'shipments',
        referenceNumber,
        {
          referenceNumber,
          constraintType: 'foreign_key',
          suggestion: 'Ensure all referenced entities exist',
        }
      );
    }

    // Handle check constraint violations
    if (errorMessage.includes('violates check constraint')) {
      const constraintMatch = errorMessage.match(/constraint "([^"]+)"/);
      const constraintName = constraintMatch ? constraintMatch[1] : 'unknown';
      
      throw new DatabaseConstraintException(
        constraintName,
        'shipments',
        referenceNumber,
        {
          referenceNumber,
          constraintType: 'check',
          suggestion: 'Check data values against business rules',
        }
      );
    }

    // Handle not null constraint violations
    if (errorMessage.includes('violates not-null constraint')) {
      const columnMatch = errorMessage.match(/column "([^"]+)" of relation/);
      const columnName = columnMatch ? columnMatch[1] : 'unknown';
      
      throw new DatabaseConstraintException(
        'not_null',
        'shipments',
        referenceNumber,
        {
          referenceNumber,
          constraintType: 'not_null',
          columnName,
          suggestion: `Provide a value for the required field: ${columnName}`,
        }
      );
    }

    // Generic database error
    throw new CourierApiException(
      `Database error: ${errorMessage}`,
      'Database',
      'shipments table',
      undefined,
      { originalError: errorMessage },
      {
        referenceNumber,
        errorType: 'database_constraint',
        suggestion: 'Check data integrity and try again',
      }
    );
  }
}
