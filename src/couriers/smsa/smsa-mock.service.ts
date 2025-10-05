import { Injectable, Logger } from '@nestjs/common';
import { CourierConfig } from '../../common/interfaces/courier.interface';

/**
 * Mock SMSA SOAP service for testing without real API keys
 */
@Injectable()
export class SmsaMockService {
  private readonly logger = new Logger(SmsaMockService.name);
  private config: CourierConfig;

  async initialize(config: CourierConfig): Promise<void> {
    this.config = config;
    this.logger.log('SMSA Mock service initialized');
  }

  isInitialized(): boolean {
    return !!this.config;
  }

  private ensureInitialized(): void {
    if (!this.isInitialized()) {
      throw new Error('SMSA Mock service not initialized. Call initialize() first.');
    }
  }

  async addShipPDF(request: any): Promise<any> {
    this.ensureInitialized();
    this.logger.debug(`Mock addShipPDF called with: ${JSON.stringify(request)}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));

    // Mock successful response
    return [{
      addShipPDFResult: {
        success: true,
        awbNo: `SMSA${Date.now()}`,
        trackingNumber: `SMSA${Date.now()}`,
        estimatedDeliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
        cost: 25.50,
        labelUrl: `https://mock.smsa.com/labels/SMSA${Date.now()}.pdf`,
        labelData: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', // Base64 encoded 1x1 pixel PNG
        errors: [],
        warnings: []
      }
    }];
  }

  async getTracking(waybillNumber: string): Promise<any> {
    this.ensureInitialized();
    this.logger.debug(`Mock getTracking called for: ${waybillNumber}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 50));

    // Mock tracking response with realistic events
    const events = [
      {
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'PICKED_UP',
        description: 'Package picked up from sender',
        location: 'Riyadh',
        details: 'Package collected from sender location'
      },
      {
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'IN_TRANSIT',
        description: 'Package in transit to destination',
        location: 'Jeddah Hub',
        details: 'Package processed at sorting facility'
      },
      {
        date: new Date().toISOString(),
        status: 'OUT_FOR_DELIVERY',
        description: 'Package out for delivery',
        location: 'Dammam',
        details: 'Package loaded on delivery vehicle'
      }
    ];

    return [{
      getTrackingResult: {
        success: true,
        awbNo: waybillNumber,
        currentStatus: 'OUT_FOR_DELIVERY',
        statusDescription: 'Package out for delivery',
        lastUpdated: new Date().toISOString(),
        estimatedDeliveryDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        currentLocation: 'Dammam',
        trackingEvents: events,
        errors: []
      }
    }];
  }

  async cancelShipment(waybillNumber: string, reason?: string): Promise<any> {
    this.ensureInitialized();
    this.logger.debug(`Mock cancelShipment called for: ${waybillNumber}, reason: ${reason}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 75));

    // Mock cancellation response
    return [{
      cancelShipmentResult: {
        success: true,
        cancellationId: `CANCEL_${Date.now()}`,
        refundAmount: 20.00,
        errors: []
      }
    }];
  }
}
