import { Injectable } from '@nestjs/common';
import { BaseCourier } from '../base/base-courier.abstract';
import { HttpClientService } from '../../http/services/http-client.service';
import { SmsaSoapService } from './smsa-soap.service';
import { SmsaMockService } from './smsa-mock.service';
import {
  CreateShipmentRequest,
  CreateShipmentResponse,
  TrackingResponse,
  PrintLabelResponse,
  CancelShipmentResponse,
  CourierConfig,
} from '../../common/interfaces/courier.interface';
import { CourierStatus, CourierProvider } from '../../common/enums/courier-status.enum';
import { CourierApiException } from '../../common/exceptions/courier.exceptions';

/**
 * SMSA Courier implementation
 * Real implementation using SMSA Express SOAP API
 */
@Injectable()
export class SmsaCourierService extends BaseCourier {
  private readonly smsaApiVersion = 'v1';

  constructor(
    httpClient: HttpClientService,
    private readonly smsaSoapService: SmsaSoapService,
    private readonly smsaMockService: SmsaMockService,
  ) {
    super(httpClient);
  }

  /**
   * Get courier provider name
   */
  getProviderName(): string {
    return CourierProvider.SMSA;
  }

  /**
   * Map SMSA status to unified status
   */
  mapStatus(courierStatus: string): CourierStatus {
    const statusMap: Record<string, CourierStatus> = {
      // SMSA specific statuses mapped to unified statuses
      'PENDING': CourierStatus.PENDING,
      'CREATED': CourierStatus.CREATED,
      'CONFIRMED': CourierStatus.CONFIRMED,
      'PICKED_UP': CourierStatus.PICKED_UP,
      'IN_TRANSIT': CourierStatus.IN_TRANSIT,
      'OUT_FOR_DELIVERY': CourierStatus.OUT_FOR_DELIVERY,
      'DELIVERED': CourierStatus.DELIVERED,
      'FAILED_DELIVERY': CourierStatus.FAILED_DELIVERY,
      'RETURNED': CourierStatus.RETURNED,
      'CANCELLED': CourierStatus.CANCELLED,
      'EXCEPTION': CourierStatus.EXCEPTION,
      'LOST': CourierStatus.LOST,
      'DAMAGED': CourierStatus.DAMAGED,
    };

    return statusMap[courierStatus.toUpperCase()] || CourierStatus.EXCEPTION;
  }

  /**
   * Get supported features
   */
  getSupportedFeatures(): string[] {
    return ['cancellation', 'cod', 'insurance', 'signature_required'];
  }

  /**
   * Initialize courier with configuration
   */
  async initialize(config: CourierConfig): Promise<void> {
    await super.initialize(config);
    
    // Use mock service if mock mode is enabled
    if (config.sandbox || config.additionalConfig?.mockMode) {
      await this.smsaMockService.initialize(config);
    } else {
      await this.smsaSoapService.initialize(config);
    }
  }

  /**
   * Internal shipment creation implementation
   */
  protected async createShipmentInternal(request: CreateShipmentRequest): Promise<CreateShipmentResponse> {
    try {
      const smsaRequest = this.transformToSmsaRequest(request);
      
      // Use appropriate service based on mock mode
      const response = this.config?.sandbox || this.config?.additionalConfig?.mockMode
        ? await this.smsaMockService.addShipPDF(smsaRequest)
        : await this.smsaSoapService.addShipPDF(smsaRequest);

      return this.transformFromSmsaResponse(response, request.referenceNumber);
    } catch (error) {
      throw new CourierApiException(
        `Failed to create SMSA shipment: ${error.message}`,
        'SMSA',
        'createShipment',
        undefined,
        { originalError: error.message },
        { referenceNumber: request.referenceNumber }
      );
    }
  }

  /**
   * Internal shipment tracking implementation
   */
  protected async trackShipmentInternal(waybillNumber: string): Promise<TrackingResponse> {
    try {
      // Use appropriate service based on mock mode
      const response = this.config?.sandbox || this.config?.additionalConfig?.mockMode
        ? await this.smsaMockService.getTracking(waybillNumber)
        : await this.smsaSoapService.getTracking(waybillNumber);

      return this.transformTrackingResponse(response, waybillNumber);
    } catch (error) {
      throw new CourierApiException(
        `Failed to track SMSA shipment: ${error.message}`,
        'SMSA',
        'trackShipment',
        undefined,
        { originalError: error.message },
        { waybillNumber }
      );
    }
  }

  /**
   * Internal label printing implementation
   */
  protected async printLabelInternal(waybillNumber: string): Promise<PrintLabelResponse> {
    try {
      // For SMSA, we need to recreate the shipment with PDF to get the label
      // This is a limitation of the SMSA API - labels are only available during creation
      throw new CourierApiException(
        'SMSA labels are only available during shipment creation. Use addShipPDF method.',
        'SMSA',
        'printLabel',
        undefined,
        undefined,
        { 
          waybillNumber,
          suggestion: 'Labels are generated during shipment creation and cannot be printed separately'
        }
      );
    } catch (error) {
      throw new CourierApiException(
        `Failed to print SMSA label: ${error.message}`,
        'SMSA',
        'printLabel',
        undefined,
        { originalError: error.message },
        { waybillNumber }
      );
    }
  }

  /**
   * Internal shipment cancellation implementation
   */
  protected async cancelShipmentInternal(waybillNumber: string, reason?: string): Promise<CancelShipmentResponse> {
    try {
      // Use appropriate service based on mock mode
      const response = this.config?.sandbox || this.config?.additionalConfig?.mockMode
        ? await this.smsaMockService.cancelShipment(waybillNumber, reason)
        : await this.smsaSoapService.cancelShipment(waybillNumber, reason);

      return {
        success: response[0]?.cancelShipmentResult?.success || false,
        waybillNumber,
        cancellationId: response[0]?.cancelShipmentResult?.cancellationId,
        refundAmount: response[0]?.cancelShipmentResult?.refundAmount,
        currency: 'SAR',
        errors: response[0]?.cancelShipmentResult?.errors,
      };
    } catch (error) {
      throw new CourierApiException(
        `Failed to cancel SMSA shipment: ${error.message}`,
        'SMSA',
        'cancelShipment',
        undefined,
        { originalError: error.message },
        { waybillNumber }
      );
    }
  }

  /**
   * Internal shipment request validation
   */
  protected async validateShipmentRequestInternal(request: CreateShipmentRequest): Promise<string[]> {
    const errors: string[] = [];

    // SMSA specific validations
    if (request.package.weight > 30) {
      errors.push('SMSA maximum weight is 30kg');
    }

    if (request.package.length > 120 || request.package.width > 120 || request.package.height > 120) {
      errors.push('SMSA maximum dimension is 120cm');
    }

    if (request.codAmount && request.codAmount > 5000) {
      errors.push('SMSA maximum COD amount is 5000 SAR');
    }

    // Validate Saudi Arabia addresses
    if (request.sender.country !== 'SA' && request.recipient.country !== 'SA') {
      errors.push('SMSA only supports shipments within Saudi Arabia');
    }

    return errors;
  }

  /**
   * Transform unified request to SMSA SOAP format
   */
  private transformToSmsaRequest(request: CreateShipmentRequest): any {
    return {
      referenceNumber: request.referenceNumber,
      sentDate: new Date().toISOString().split('T')[0],
      sender: {
        idNo: request.sender.idNo || '',
        name: request.sender.name,
        country: request.sender.country,
        city: request.sender.city,
        postalCode: request.sender.postalCode,
        poBox: request.sender.poBox || '',
        phone: request.sender.phone,
        phone2: request.sender.phone2 || '',
        addressLine1: request.sender.addressLine1,
        addressLine2: request.sender.addressLine2 || '',
      },
      recipient: {
        name: request.recipient.name,
        contactName: request.recipient.name,
        country: request.recipient.country,
        city: request.recipient.city,
        postalCode: request.recipient.postalCode,
        phone: request.recipient.phone,
        phone2: request.recipient.phone2 || '',
        addressLine1: request.recipient.addressLine1,
        addressLine2: request.recipient.addressLine2 || '',
      },
      package: {
        weight: request.package.weight,
        pieces: 1,
        description: request.package.description || '',
        value: request.package.value || 0,
      },
      shipType: 'DLV', // Delivery
      preferredDeliveryDate: request.preferredDeliveryDate || '',
      insuranceAmount: request.insuranceAmount || 0,
      codAmount: request.codAmount || 0,
      homeDelivery: request.homeDelivery || 0,
      specialInstructions: request.specialInstructions || '',
      returnRequired: request.returnRequired || 0,
      returnTracking: request.returnTracking || '',
    };
  }

  /**
   * Transform SMSA SOAP response to unified format
   */
  private transformFromSmsaResponse(smsaResponse: any, referenceNumber: string): CreateShipmentResponse {
    const result = smsaResponse[0]?.addShipPDFResult || smsaResponse[0]?.addShipResult;
    
    return {
      success: result?.success || false,
      waybillNumber: result?.awbNo || result?.trackingNumber,
      trackingNumber: result?.awbNo || result?.trackingNumber,
      referenceNumber,
      courierProvider: this.getProviderName(),
      serviceType: 'DOMESTIC_EXPRESS',
      estimatedDeliveryDate: result?.estimatedDeliveryDate ? 
        new Date(result.estimatedDeliveryDate) : undefined,
      cost: result?.cost || 0,
      currency: 'SAR',
      labelUrl: result?.labelUrl || result?.pdfUrl,
      labelData: result?.labelData || result?.pdfData,
      errors: result?.errors || [],
      warnings: result?.warnings || [],
    };
  }

  /**
   * Transform SMSA SOAP tracking response to unified format
   */
  private transformTrackingResponse(smsaResponse: any, waybillNumber: string): TrackingResponse {
    const result = smsaResponse[0]?.getTrackingResult || smsaResponse[0]?.getStatusResult;
    
    // Parse tracking events from SMSA response
    const events = [];
    if (result?.trackingEvents) {
      for (const event of result.trackingEvents) {
        events.push({
          timestamp: new Date(event.date || event.timestamp),
          status: this.mapStatus(event.status || event.state),
          description: event.description || event.remarks,
          location: event.location || event.city,
          details: event.details || event.notes,
        });
      }
    }

    return {
      success: result?.success || false,
      waybillNumber,
      trackingNumber: result?.awbNo || waybillNumber,
      status: this.mapStatus(result?.currentStatus || result?.status),
      statusDescription: result?.statusDescription || result?.currentStatus || result?.status,
      lastUpdated: new Date(result?.lastUpdated || new Date()),
      estimatedDeliveryDate: result?.estimatedDeliveryDate ? 
        new Date(result.estimatedDeliveryDate) : undefined,
      location: result?.currentLocation || result?.location,
      events,
      errors: result?.errors || [],
    };
  }
}
