import { Injectable, Logger } from '@nestjs/common';
import * as soap from 'soap';
import { Client, IOptions } from 'soap';
import { CourierConfig } from '../../common/interfaces/courier.interface';
import { CourierConfigException, CourierApiException } from '../../common/exceptions/courier.exceptions';

@Injectable()
export class AramexSoapService {
  private readonly logger = new Logger(AramexSoapService.name);
  private client: Client;
  private config: CourierConfig;
  private readonly wsdlUrl = 'https://ws.dev.aramex.net/shippingapi.v2/shipping/service_1_0.svc?wsdl';

  async initialize(config: CourierConfig): Promise<void> {
    this.config = config;
    if (!this.config.apiKey) {
      throw new CourierConfigException('Aramex API key is required.');
    }

    try {
      this.logger.log('Initializing Aramex SOAP client...');
      this.client = await soap.createClientAsync(this.wsdlUrl);
      
      this.logger.log('Aramex SOAP client initialized successfully');
    } catch (error) {
      this.logger.error(`Failed to initialize Aramex SOAP client: ${error.message}`);
      throw error;
    }
  }

  isInitialized(): boolean {
    return !!this.client;
  }

  private ensureInitialized(): void {
    if (!this.isInitialized()) {
      throw new CourierConfigException('Aramex SOAP client not initialized. Call initialize() first.');
    }
  }

  /**
   * Create shipments using Aramex SOAP API
   */
  async createShipments(request: any): Promise<any> {
    this.ensureInitialized();
    try {
      const args = {
        ClientInfo: {
          UserName: this.config.apiKey,
          Password: this.config.password || 'test123',
          Version: '1.0',
          AccountNumber: this.config.accountNumber || '20016',
          AccountPin: this.config.accountPin || '331421',
          AccountEntity: this.config.accountEntity || 'AMM',
          AccountCountryCode: this.config.accountCountryCode || 'JO',
          Source: 24,
        },
        Transaction: {
          Reference1: request.referenceNumber || 'REF001',
          Reference2: '',
          Reference3: '',
          Reference4: '',
          Reference5: '',
        },
        Shipments: request.shipments || [],
        LabelInfo: request.labelInfo || {
          ReportID: 9201,
          ReportType: 'URL',
        },
      };

      this.logger.debug(`Calling createShipments with args: ${JSON.stringify(args)}`);
      const result = await this.client.CreateShipmentsAsync(args);
      this.logger.debug(`createShipments response: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`Error in createShipments: ${error.message}`);
      throw new CourierApiException(
        `Aramex createShipments failed: ${error.message}`,
        'ARAMEX',
        'createShipments',
        undefined,
        { originalError: error.message },
        { requestData: request }
      );
    }
  }

  /**
   * Print label using Aramex SOAP API
   */
  async printLabel(request: any): Promise<any> {
    this.ensureInitialized();
    try {
      const args = {
        ClientInfo: {
          UserName: this.config.apiKey,
          Password: this.config.password || 'test123',
          Version: '1.0',
          AccountNumber: this.config.accountNumber || '20016',
          AccountPin: this.config.accountPin || '331421',
          AccountEntity: this.config.accountEntity || 'AMM',
          AccountCountryCode: this.config.accountCountryCode || 'JO',
          Source: 24,
        },
        Transaction: {
          Reference1: request.referenceNumber || 'REF001',
          Reference2: '',
          Reference3: '',
          Reference4: '',
          Reference5: '',
        },
        ShipmentNumber: request.shipmentNumber,
        ProductGroup: request.productGroup || 'EXP',
        OriginEntity: request.originEntity || 'AMM',
        LabelInfo: request.labelInfo || {
          ReportID: 9201,
          ReportType: 'URL',
        },
      };

      this.logger.debug(`Calling printLabel with args: ${JSON.stringify(args)}`);
      const result = await this.client.PrintLabelAsync(args);
      this.logger.debug(`printLabel response: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`Error in printLabel: ${error.message}`);
      throw new CourierApiException(
        `Aramex printLabel failed: ${error.message}`,
        'ARAMEX',
        'printLabel',
        undefined,
        { originalError: error.message },
        { requestData: request }
      );
    }
  }

  /**
   * Create pickup using Aramex SOAP API
   */
  async createPickup(request: any): Promise<any> {
    this.ensureInitialized();
    try {
      const args = {
        ClientInfo: {
          UserName: this.config.apiKey,
          Password: this.config.password || 'test123',
          Version: '1.0',
          AccountNumber: this.config.accountNumber || '20016',
          AccountPin: this.config.accountPin || '331421',
          AccountEntity: this.config.accountEntity || 'AMM',
          AccountCountryCode: this.config.accountCountryCode || 'JO',
          Source: 24,
        },
        Transaction: {
          Reference1: request.referenceNumber || 'REF001',
          Reference2: '',
          Reference3: '',
          Reference4: '',
          Reference5: '',
        },
        Pickup: request.pickup,
      };

      this.logger.debug(`Calling createPickup with args: ${JSON.stringify(args)}`);
      const result = await this.client.CreatePickupAsync(args);
      this.logger.debug(`createPickup response: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`Error in createPickup: ${error.message}`);
      throw new CourierApiException(
        `Aramex createPickup failed: ${error.message}`,
        'ARAMEX',
        'createPickup',
        undefined,
        { originalError: error.message },
        { requestData: request }
      );
    }
  }

  /**
   * Cancel pickup using Aramex SOAP API
   */
  async cancelPickup(request: any): Promise<any> {
    this.ensureInitialized();
    try {
      const args = {
        ClientInfo: {
          UserName: this.config.apiKey,
          Password: this.config.password || 'test123',
          Version: '1.0',
          AccountNumber: this.config.accountNumber || '20016',
          AccountPin: this.config.accountPin || '331421',
          AccountEntity: this.config.accountEntity || 'AMM',
          AccountCountryCode: this.config.accountCountryCode || 'JO',
          Source: 24,
        },
        Transaction: {
          Reference1: request.referenceNumber || 'REF001',
          Reference2: '',
          Reference3: '',
          Reference4: '',
          Reference5: '',
        },
        PickupGUID: request.pickupGUID,
      };

      this.logger.debug(`Calling cancelPickup with args: ${JSON.stringify(args)}`);
      const result = await this.client.CancelPickupAsync(args);
      this.logger.debug(`cancelPickup response: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`Error in cancelPickup: ${error.message}`);
      throw new CourierApiException(
        `Aramex cancelPickup failed: ${error.message}`,
        'ARAMEX',
        'cancelPickup',
        undefined,
        { originalError: error.message },
        { requestData: request }
      );
    }
  }

  /**
   * Reserve shipment number range using Aramex SOAP API
   */
  async reserveShipmentNumberRange(request: any): Promise<any> {
    this.ensureInitialized();
    try {
      const args = {
        ClientInfo: {
          UserName: this.config.apiKey,
          Password: this.config.password || 'test123',
          Version: '1.0',
          AccountNumber: this.config.accountNumber || '20016',
          AccountPin: this.config.accountPin || '331421',
          AccountEntity: this.config.accountEntity || 'AMM',
          AccountCountryCode: this.config.accountCountryCode || 'JO',
          Source: 24,
        },
        Transaction: {
          Reference1: request.referenceNumber || 'REF001',
          Reference2: '',
          Reference3: '',
          Reference4: '',
          Reference5: '',
        },
        ProductGroup: request.productGroup || 'EXP',
        Entity: request.entity || 'AMM',
        Count: request.count || 100,
      };

      this.logger.debug(`Calling reserveShipmentNumberRange with args: ${JSON.stringify(args)}`);
      const result = await this.client.ReserveShipmentNumberRangeAsync(args);
      this.logger.debug(`reserveShipmentNumberRange response: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`Error in reserveShipmentNumberRange: ${error.message}`);
      throw new CourierApiException(
        `Aramex reserveShipmentNumberRange failed: ${error.message}`,
        'ARAMEX',
        'reserveShipmentNumberRange',
        undefined,
        { originalError: error.message },
        { requestData: request }
      );
    }
  }

  /**
   * Get last shipments numbers range using Aramex SOAP API
   */
  async getLastShipmentsNumbersRange(request: any): Promise<any> {
    this.ensureInitialized();
    try {
      const args = {
        ClientInfo: {
          UserName: this.config.apiKey,
          Password: this.config.password || 'test123',
          Version: '1.0',
          AccountNumber: this.config.accountNumber || '20016',
          AccountPin: this.config.accountPin || '331421',
          AccountEntity: this.config.accountEntity || 'AMM',
          AccountCountryCode: this.config.accountCountryCode || 'JO',
          Source: 24,
        },
        Transaction: {
          Reference1: request.referenceNumber || 'REF001',
          Reference2: '',
          Reference3: '',
          Reference4: '',
          Reference5: '',
        },
        ProductGroup: request.productGroup || 'EXP',
        Entity: request.entity || 'AMM',
      };

      this.logger.debug(`Calling getLastShipmentsNumbersRange with args: ${JSON.stringify(args)}`);
      const result = await this.client.GetLastShipmentsNumbersRangeAsync(args);
      this.logger.debug(`getLastShipmentsNumbersRange response: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`Error in getLastShipmentsNumbersRange: ${error.message}`);
      throw new CourierApiException(
        `Aramex getLastShipmentsNumbersRange failed: ${error.message}`,
        'ARAMEX',
        'getLastShipmentsNumbersRange',
        undefined,
        { originalError: error.message },
        { requestData: request }
      );
    }
  }

  /**
   * Schedule delivery using Aramex SOAP API
   */
  async scheduleDelivery(request: any): Promise<any> {
    this.ensureInitialized();
    try {
      const args = {
        ClientInfo: {
          UserName: this.config.apiKey,
          Password: this.config.password || 'test123',
          Version: '1.0',
          AccountNumber: this.config.accountNumber || '20016',
          AccountPin: this.config.accountPin || '331421',
          AccountEntity: this.config.accountEntity || 'AMM',
          AccountCountryCode: this.config.accountCountryCode || 'JO',
          Source: 24,
        },
        Transaction: {
          Reference1: request.referenceNumber || 'REF001',
          Reference2: '',
          Reference3: '',
          Reference4: '',
          Reference5: '',
        },
        ShipmentNumber: request.shipmentNumber,
        ProductGroup: request.productGroup || 'EXP',
        Entity: request.entity || 'AMM',
        ConsigneePhone: request.consigneePhone,
        ShipperNumber: request.shipperNumber,
        ShipperReference: request.shipperReference,
        Reference1: request.reference1,
        Reference2: request.reference2,
        Reference3: request.reference3,
        Address: request.address,
        ScheduleDelivery: request.scheduleDelivery,
      };

      this.logger.debug(`Calling scheduleDelivery with args: ${JSON.stringify(args)}`);
      const result = await this.client.ScheduleDeliveryAsync(args);
      this.logger.debug(`scheduleDelivery response: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`Error in scheduleDelivery: ${error.message}`);
      throw new CourierApiException(
        `Aramex scheduleDelivery failed: ${error.message}`,
        'ARAMEX',
        'scheduleDelivery',
        undefined,
        { originalError: error.message },
        { requestData: request }
      );
    }
  }
}
