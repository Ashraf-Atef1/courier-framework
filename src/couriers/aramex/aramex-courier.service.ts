import { Injectable } from '@nestjs/common';
import { BaseCourier } from '../base/base-courier.abstract';
import { HttpClientService } from '../../http/services/http-client.service';
import { AramexSoapService } from './aramex-soap.service';
import { AramexMockService } from './aramex-mock.service';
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
 * Aramex Courier implementation
 * Supports Middle East and North Africa region
 */
@Injectable()
export class AramexCourierService extends BaseCourier {
  private readonly aramexApiVersion = 'v1';

  constructor(
    httpClient: HttpClientService,
    private readonly aramexSoapService: AramexSoapService,
    private readonly aramexMockService: AramexMockService,
  ) {
    super(httpClient);
  }

  /**
   * Initialize courier with configuration
   */
  async initialize(config: CourierConfig): Promise<void> {
    await super.initialize(config);
    
    // Use mock service if mock mode is enabled
    if (config.sandbox || config.additionalConfig?.mockMode) {
      await this.aramexMockService.initialize(config);
    } else {
      await this.aramexSoapService.initialize(config);
    }
  }

  /**
   * Get courier provider name
   */
  getProviderName(): string {
    return CourierProvider.ARAMEX;
  }

  /**
   * Map Aramex status to unified status
   */
  mapStatus(courierStatus: string): CourierStatus {
    const statusMap: Record<string, CourierStatus> = {
      // Aramex specific statuses mapped to unified statuses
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
      // Aramex specific statuses
      'COLLECTED': CourierStatus.PICKED_UP,
      'DISPATCHED': CourierStatus.IN_TRANSIT,
      'DELIVERED_TO_SENDER': CourierStatus.RETURNED,
      'ON_HOLD': CourierStatus.EXCEPTION,
      'CUSTOMS_CLEARANCE': CourierStatus.IN_TRANSIT,
    };

    return statusMap[courierStatus.toUpperCase()] || CourierStatus.EXCEPTION;
  }

  /**
   * Get supported features
   */
  getSupportedFeatures(): string[] {
    return ['cancellation', 'cod', 'insurance', 'signature_required', 'saturday_delivery', 'express', 'overnight'];
  }

  /**
   * Internal shipment creation implementation
   */
  protected async createShipmentInternal(request: CreateShipmentRequest): Promise<CreateShipmentResponse> {
    try {
      const aramexRequest = this.transformToAramexRequest(request);
      
      // Use appropriate service based on mock mode
      const response = this.config?.sandbox || this.config?.additionalConfig?.mockMode
        ? await this.aramexMockService.createShipments(aramexRequest)
        : await this.aramexSoapService.createShipments(aramexRequest);

      return this.transformFromAramexResponse(response, request.referenceNumber);
    } catch (error) {
      throw new CourierApiException(
        `Failed to create Aramex shipment: ${error.message}`,
        'ARAMEX',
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
      // Note: Aramex SOAP API doesn't have a direct tracking method
      // This would typically use a separate tracking API or webhook system
      // For now, we'll return a mock response
      return {
        success: true,
        waybillNumber,
        trackingNumber: waybillNumber,
        status: CourierStatus.IN_TRANSIT,
        statusDescription: 'Shipment is in transit',
        lastUpdated: new Date(),
        events: [
          {
            timestamp: new Date(),
            status: CourierStatus.CREATED,
            description: 'Shipment created',
            location: 'Origin',
          },
        ],
        errors: [],
      };
    } catch (error) {
      throw new CourierApiException(
        `Failed to track Aramex shipment: ${error.message}`,
        'ARAMEX',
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
      const request = {
        shipmentNumber: waybillNumber,
        productGroup: 'EXP',
        originEntity: 'AMM',
        labelInfo: {
          ReportID: 9201,
          ReportType: 'URL',
        },
      };

      // Use appropriate service based on mock mode
      const response = this.config?.sandbox || this.config?.additionalConfig?.mockMode
        ? await this.aramexMockService.printLabel(request)
        : await this.aramexSoapService.printLabel(request);

      return this.transformPrintLabelResponse(response, waybillNumber);
    } catch (error) {
      throw new CourierApiException(
        `Failed to print Aramex label: ${error.message}`,
        'ARAMEX',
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
      // Note: Aramex SOAP API doesn't have a direct shipment cancellation method
      // This would typically require contacting Aramex support or using a different API
      // For now, we'll return a mock response
      return {
        success: false,
        waybillNumber,
        cancellationId: null,
        refundAmount: 0,
        currency: 'USD',
        errors: ['Aramex shipment cancellation requires manual intervention. Please contact Aramex support.'],
      };
    } catch (error) {
      throw new CourierApiException(
        `Failed to cancel Aramex shipment: ${error.message}`,
        'ARAMEX',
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

    // Aramex specific validations
    if (request.package.weight > 50) {
      errors.push('Aramex maximum weight is 50kg');
    }

    if (request.package.length > 150 || request.package.width > 150 || request.package.height > 150) {
      errors.push('Aramex maximum dimension is 150cm');
    }

    if (request.codAmount && request.codAmount > 10000) {
      errors.push('Aramex maximum COD amount is 10000 USD');
    }

    // Validate supported countries
    const supportedCountries = ['SA', 'AE', 'EG', 'JO', 'LB', 'KW', 'QA', 'BH', 'OM', 'IQ', 'SY', 'YE'];
    if (!supportedCountries.includes(request.sender.country) || !supportedCountries.includes(request.recipient.country)) {
      errors.push('Aramex only supports shipments within MENA region');
    }

    // Validate required fields for Aramex
    if (!request.sender.company && !request.recipient.company) {
      errors.push('Aramex requires company name for either sender or recipient');
    }

    return errors;
  }

  /**
   * Transform unified request to Aramex format according to official API documentation
   */
  private transformToAramexRequest(request: CreateShipmentRequest): any {
    return {
      referenceNumber: request.referenceNumber,
      shipments: [
        {
          Reference1: request.referenceNumber,
          Reference2: '',
          Reference3: '',
          ForeignHAWB: request.metadata?.foreignHAWB || '',
          TransportType: 0, // 0 = Express, 1 = Ground
          Shipper: {
            Reference1: request.sender.company || '',
            Reference2: '',
            AccountNumber: this.config.accountNumber || '20016',
            PartyAddress: {
              Line1: request.sender.addressLine1,
              Line2: request.sender.addressLine2 || '',
              Line3: '',
              City: request.sender.city,
              StateOrProvinceCode: request.sender.state || '',
              PostCode: request.sender.postalCode,
              CountryCode: request.sender.country,
            },
            Contact: {
              Department: '',
              PersonName: request.sender.name,
              Title: '',
              CompanyName: request.sender.company || 'N/A',
              PhoneNumber1: request.sender.phone,
              PhoneNumber1Ext: '',
              PhoneNumber2: '',
              PhoneNumber2Ext: '',
              FaxNumber: '',
              CellPhone: request.sender.phone,
              EmailAddress: request.sender.email || '',
              Type: '',
            },
          },
          Consignee: {
            Reference1: request.recipient.company || '',
            Reference2: '',
            AccountNumber: '',
            PartyAddress: {
              Line1: request.recipient.addressLine1,
              Line2: request.recipient.addressLine2 || '',
              Line3: '',
              City: request.recipient.city,
              StateOrProvinceCode: request.recipient.state || '',
              PostCode: request.recipient.postalCode,
              CountryCode: request.recipient.country,
            },
            Contact: {
              Department: '',
              PersonName: request.recipient.name,
              Title: '',
              CompanyName: request.recipient.company || 'N/A',
              PhoneNumber1: request.recipient.phone,
              PhoneNumber1Ext: '',
              PhoneNumber2: '',
              PhoneNumber2Ext: '',
              FaxNumber: '',
              CellPhone: request.recipient.phone,
              EmailAddress: request.recipient.email || '',
              Type: '',
            },
          },
          ThirdParty: request.returnAddress ? {
            Reference1: request.returnAddress.company || '',
            Reference2: '',
            AccountNumber: '',
            PartyAddress: {
              Line1: request.returnAddress.addressLine1,
              Line2: request.returnAddress.addressLine2 || '',
              Line3: '',
              City: request.returnAddress.city,
              StateOrProvinceCode: request.returnAddress.state || '',
              PostCode: request.returnAddress.postalCode,
              CountryCode: request.returnAddress.country,
            },
            Contact: {
              Department: '',
              PersonName: request.returnAddress.name,
              Title: '',
              CompanyName: request.returnAddress.company || 'N/A',
              PhoneNumber1: request.returnAddress.phone,
              PhoneNumber1Ext: '',
              PhoneNumber2: '',
              PhoneNumber2Ext: '',
              FaxNumber: '',
              CellPhone: request.returnAddress.phone,
              EmailAddress: request.returnAddress.email || '',
              Type: '',
            },
          } : undefined,
          ShippingDateTime: new Date().toISOString(),
          DueDate: request.metadata?.dueDate ? new Date(request.metadata.dueDate).toISOString() : undefined,
          Comments: request.specialInstructions || '',
          PickupLocation: '',
          OperationsInstructions: request.specialInstructions || '',
          AccountingInstructions: '',
          Details: {
            Dimensions: {
              Length: request.package.length || 0,
              Width: request.package.width || 0,
              Height: request.package.height || 0,
              Unit: 'CM',
            },
            ActualWeight: {
              Value: request.package.weight,
              Unit: 'KG',
            },
            ProductGroup: 'EXP', // EXP = Express, DOM = Domestic
            ProductType: 'OND', // OND = Overnight Document
            PaymentType: request.codAmount ? 'P' : '3', // P = Prepaid, C = Collect, 3 = Third Party
            PaymentOptions: request.codAmount ? 'CASH' : '',
            Services: request.metadata?.services || '',
            NumberOfPieces: 1,
            DescriptionOfGoods: request.package.description || 'General Merchandise',
            GoodsOriginCountry: request.sender.country,
            Items: [
              {
                PackageType: 'Box',
                Quantity: 1,
                Weight: {
                  Value: request.package.weight,
                  Unit: 'KG',
                },
                Comments: request.package.description || '',
              },
            ],
            CustomsValueAmount: {
              CurrencyCode: request.package.currency || 'USD',
              Value: request.package.value || 0,
            },
            CashOnDeliveryAmount: request.codAmount ? {
              CurrencyCode: request.codCurrency || 'USD',
              Value: request.codAmount,
            } : undefined,
            InsuranceAmount: request.metadata?.insuranceAmount ? {
              CurrencyCode: request.package.currency || 'USD',
              Value: request.metadata.insuranceAmount,
            } : undefined,
            CashAdditionalAmount: undefined,
            CashAdditionalAmountDescription: '',
            CollectAmount: undefined,
          },
          Attachments: [],
          PickupGUID: '',
          Number: '',
        },
      ],
      labelInfo: {
        ReportID: 9201,
        ReportType: 'URL',
      },
    };
  }

  /**
   * Transform Aramex response to unified format
   */
  private transformFromAramexResponse(aramexResponse: any, referenceNumber: string): CreateShipmentResponse {
    const result = aramexResponse[0]?.CreateShipmentsResult;
    const processedShipment = result?.ProcessedShipments?.[0];
    
    return {
      success: !result?.HasErrors,
      waybillNumber: processedShipment?.ID || '',
      trackingNumber: processedShipment?.ID || '',
      referenceNumber,
      courierProvider: this.getProviderName(),
      serviceType: 'INTERNATIONAL_EXPRESS',
      estimatedDeliveryDate: undefined, // Not provided in Aramex response
      cost: undefined, // Not provided in Aramex response
      currency: 'USD',
      labelUrl: processedShipment?.ShipmentLabel?.LabelURL || '',
      labelData: processedShipment?.ShipmentLabel?.LabelFileContents || '',
      errors: result?.Notifications?.map((n: any) => n.Message) || [],
      warnings: [],
    };
  }

  /**
   * Transform Aramex tracking response to unified format
   */
  private transformTrackingResponse(aramexResponse: any, waybillNumber: string): TrackingResponse {
    const events = (aramexResponse.events || []).map((event: any) => ({
      timestamp: new Date(event.timestamp),
      status: this.mapStatus(event.status),
      description: event.description,
      location: event.location,
      details: event.details,
    }));

    return {
      success: aramexResponse.success || false,
      waybillNumber,
      trackingNumber: aramexResponse.tracking_number || waybillNumber,
      status: this.mapStatus(aramexResponse.current_status),
      statusDescription: aramexResponse.status_description || aramexResponse.current_status,
      lastUpdated: new Date(aramexResponse.last_updated || new Date()),
      estimatedDeliveryDate: aramexResponse.estimated_delivery_date ? 
        new Date(aramexResponse.estimated_delivery_date) : undefined,
      location: aramexResponse.current_location,
      events,
      errors: aramexResponse.errors,
    };
  }

  /**
   * Transform Aramex print label response to unified format
   */
  private transformPrintLabelResponse(aramexResponse: any, waybillNumber: string): PrintLabelResponse {
    const result = aramexResponse[0]?.PrintLabelResult;
    const shipmentLabel = result?.ShipmentLabel;
    
    return {
      success: !result?.HasErrors,
      waybillNumber,
      labelUrl: shipmentLabel?.LabelURL || '',
      labelData: shipmentLabel?.LabelFileContents || '',
      errors: result?.Notifications?.map((n: any) => n.Message) || [],
    };
  }
}
