import { Injectable, Logger } from '@nestjs/common';
import { CourierConfig } from '../../common/interfaces/courier.interface';

/**
 * Mock Aramex SOAP service for testing without real API keys
 */
@Injectable()
export class AramexMockService {
  private readonly logger = new Logger(AramexMockService.name);
  private config: CourierConfig;

  async initialize(config: CourierConfig): Promise<void> {
    this.config = config;
    this.logger.log('Aramex Mock service initialized');
  }

  isInitialized(): boolean {
    return !!this.config;
  }

  private ensureInitialized(): void {
    if (!this.isInitialized()) {
      throw new Error('Aramex Mock service not initialized. Call initialize() first.');
    }
  }

  private getClientInfo() {
    return {
      UserName: this.config.apiKey || 'mock_user',
      Password: this.config.password || 'mock_pass',
      Version: '1.0',
      AccountEntity: this.config.accountEntity || 'AMM',
      AccountNumber: this.config.accountNumber || '20016',
      AccountPin: this.config.accountPin || '331421',
      AccountCountryCode: this.config.accountCountryCode || 'JO',
      Source: 24,
    };
  }

  async createShipments(request: any): Promise<any> {
    this.ensureInitialized();
    this.logger.debug(`Mock CreateShipments called with: ${JSON.stringify(request)}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 150));

    // Mock successful response
    const shipmentId = `ARAMEX${Date.now()}`;
    return [{
      CreateShipmentsResult: {
        HasErrors: false,
        ProcessedShipments: [
          {
            ID: shipmentId,
            ShipmentLabel: {
              LabelURL: `https://mock.aramex.com/labels/${shipmentId}.pdf`,
              LabelFileContents: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', // Base64 encoded 1x1 pixel PNG
            }
          }
        ],
        Notifications: []
      }
    }];
  }

  async printLabel(request: any): Promise<any> {
    this.ensureInitialized();
    this.logger.debug(`Mock PrintLabel called for: ${request.shipmentNumber}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));

    // Mock label response
    return [{
      PrintLabelResult: {
        HasErrors: false,
        ShipmentLabel: {
          LabelURL: `https://mock.aramex.com/labels/${request.shipmentNumber}.pdf`,
          LabelFileContents: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', // Base64 encoded 1x1 pixel PNG
        },
        Notifications: []
      }
    }];
  }

  async createPickup(request: any): Promise<any> {
    this.ensureInitialized();
    this.logger.debug(`Mock CreatePickup called with: ${JSON.stringify(request)}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 120));

    // Mock pickup response
    return [{
      CreatePickupResult: {
        HasErrors: false,
        PickupGUID: `PICKUP_${Date.now()}`,
        Notifications: []
      }
    }];
  }

  async cancelPickup(request: any): Promise<any> {
    this.ensureInitialized();
    this.logger.debug(`Mock CancelPickup called for: ${request.pickupGUID}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 80));

    // Mock cancellation response
    return [{
      CancelPickupResult: {
        HasErrors: false,
        Notifications: []
      }
    }];
  }

  async reserveShipmentNumberRange(request: any): Promise<any> {
    this.ensureInitialized();
    this.logger.debug(`Mock ReserveShipmentNumberRange called with: ${JSON.stringify(request)}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 90));

    // Mock reservation response
    return [{
      ReserveShipmentNumberRangeResult: {
        HasErrors: false,
        ReservedRange: {
          From: `ARAMEX${Date.now()}`,
          To: `ARAMEX${Date.now() + request.count}`
        },
        Notifications: []
      }
    }];
  }

  async getLastShipmentsNumbersRange(request: any): Promise<any> {
    this.ensureInitialized();
    this.logger.debug(`Mock GetLastShipmentsNumbersRange called with: ${JSON.stringify(request)}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 60));

    // Mock range response
    return [{
      GetLastShipmentsNumbersRangeResult: {
        HasErrors: false,
        LastRange: {
          From: `ARAMEX${Date.now() - 1000}`,
          To: `ARAMEX${Date.now()}`
        },
        Notifications: []
      }
    }];
  }

  async scheduleDelivery(request: any): Promise<any> {
    this.ensureInitialized();
    this.logger.debug(`Mock ScheduleDelivery called for: ${request.shipmentNumber}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 110));

    // Mock delivery scheduling response
    return [{
      ScheduleDeliveryResult: {
        HasErrors: false,
        DeliveryScheduled: true,
        ScheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        Notifications: []
      }
    }];
  }
}
