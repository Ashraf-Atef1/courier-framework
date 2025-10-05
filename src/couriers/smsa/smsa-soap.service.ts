import { Injectable, Logger } from '@nestjs/common';
import * as soap from 'soap';
import { CourierConfig } from '../../common/interfaces/courier.interface';

/**
 * SMSA SOAP Service
 * Handles SOAP communication with SMSA Express API
 */
@Injectable()
export class SmsaSoapService {
  private readonly logger = new Logger(SmsaSoapService.name);
  private client: any = null;
  private config: CourierConfig | null = null;
  private readonly wsdlUrl = 'https://track.smsaexpress.com/SECOM/SMSAwebService.asmx?WSDL';

  /**
   * Initialize SOAP client
   */
  async initialize(config: CourierConfig): Promise<void> {
    this.config = config;
    
    try {
      this.logger.log('Initializing SMSA SOAP client...');
      this.client = await soap.createClientAsync(this.wsdlUrl);
      
      this.logger.log('SMSA SOAP client initialized successfully');
    } catch (error) {
      this.logger.error(`Failed to initialize SMSA SOAP client: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create a shipment using addShip method
   */
  async addShip(shipmentData: any): Promise<any> {
    if (!this.client) {
      throw new Error('SMSA SOAP client not initialized');
    }

    try {
      this.logger.log('Creating SMSA shipment via addShip...');
      
      const result = await this.client.addShipAsync({
        passKey: this.config?.apiKey,
        refNo: shipmentData.referenceNumber,
        sentDate: shipmentData.sentDate || new Date().toISOString().split('T')[0],
        idNo: shipmentData.sender.idNo || '',
        cName: shipmentData.sender.name,
        cntry: shipmentData.sender.country,
        cCity: shipmentData.sender.city,
        cZip: shipmentData.sender.postalCode,
        cPOBox: shipmentData.sender.poBox || '',
        cMobile: shipmentData.sender.phone,
        cTel1: shipmentData.sender.phone,
        cTel2: shipmentData.sender.phone2 || '',
        cAddr1: shipmentData.sender.addressLine1,
        cAddr2: shipmentData.sender.addressLine2 || '',
        shipType: shipmentData.shipType || 'DLV',
        PC: shipmentData.recipient.postalCode,
        PMobile: shipmentData.recipient.phone,
        PTel1: shipmentData.recipient.phone,
        PTel2: shipmentData.recipient.phone2 || '',
        PName: shipmentData.recipient.name,
        PCity: shipmentData.recipient.city,
        PAddr1: shipmentData.recipient.addressLine1,
        PAddr2: shipmentData.recipient.addressLine2 || '',
        Pcntry: shipmentData.recipient.country,
        PZip: shipmentData.recipient.postalCode,
        DContact: shipmentData.recipient.contactName || shipmentData.recipient.name,
        DAddr1: shipmentData.recipient.addressLine1,
        DAddr2: shipmentData.recipient.addressLine2 || '',
        DCity: shipmentData.recipient.city,
        DZIP: shipmentData.recipient.postalCode,
        DCountry: shipmentData.recipient.country,
        DTel1: shipmentData.recipient.phone,
        DTel2: shipmentData.recipient.phone2 || '',
        DMobile: shipmentData.recipient.phone,
        Weight: shipmentData.package.weight,
        Pieces: shipmentData.package.pieces || 1,
        Cstms: shipmentData.package.description || '',
        CstmsVl: shipmentData.package.value || 0,
        PrefDelvDate: shipmentData.preferredDeliveryDate || '',
        InsrAmt: shipmentData.insuranceAmount || 0,
        COD: shipmentData.codAmount || 0,
        CODAmt: shipmentData.codAmount || 0,
        HomeDelv: shipmentData.homeDelivery || 0,
        Remarks: shipmentData.specialInstructions || '',
        SmsaRtrn: shipmentData.returnRequired || 0,
        SmsaRtrnTrc: shipmentData.returnTracking || '',
        SmsaRtrnTrc2: shipmentData.returnTracking2 || '',
        SmsaRtrnTrc3: shipmentData.returnTracking3 || '',
        SmsaRtrnTrc4: shipmentData.returnTracking4 || '',
        SmsaRtrnTrc5: shipmentData.returnTracking5 || '',
        SmsaRtrnTrc6: shipmentData.returnTracking6 || '',
        SmsaRtrnTrc7: shipmentData.returnTracking7 || '',
        SmsaRtrnTrc8: shipmentData.returnTracking8 || '',
        SmsaRtrnTrc9: shipmentData.returnTracking9 || '',
        SmsaRtrnTrc10: shipmentData.returnTracking10 || '',
        SmsaRtrnTrc11: shipmentData.returnTracking11 || '',
        SmsaRtrnTrc12: shipmentData.returnTracking12 || '',
        SmsaRtrnTrc13: shipmentData.returnTracking13 || '',
        SmsaRtrnTrc14: shipmentData.returnTracking14 || '',
        SmsaRtrnTrc15: shipmentData.returnTracking15 || '',
        SmsaRtrnTrc16: shipmentData.returnTracking16 || '',
        SmsaRtrnTrc17: shipmentData.returnTracking17 || '',
        SmsaRtrnTrc18: shipmentData.returnTracking18 || '',
        SmsaRtrnTrc19: shipmentData.returnTracking19 || '',
        SmsaRtrnTrc20: shipmentData.returnTracking20 || '',
        SmsaRtrnTrc21: shipmentData.returnTracking21 || '',
        SmsaRtrnTrc22: shipmentData.returnTracking22 || '',
        SmsaRtrnTrc23: shipmentData.returnTracking23 || '',
        SmsaRtrnTrc24: shipmentData.returnTracking24 || '',
        SmsaRtrnTrc25: shipmentData.returnTracking25 || '',
        SmsaRtrnTrc26: shipmentData.returnTracking26 || '',
        SmsaRtrnTrc27: shipmentData.returnTracking27 || '',
        SmsaRtrnTrc28: shipmentData.returnTracking28 || '',
        SmsaRtrnTrc29: shipmentData.returnTracking29 || '',
        SmsaRtrnTrc30: shipmentData.returnTracking30 || '',
        SmsaRtrnTrc31: shipmentData.returnTracking31 || '',
        SmsaRtrnTrc32: shipmentData.returnTracking32 || '',
        SmsaRtrnTrc33: shipmentData.returnTracking33 || '',
        SmsaRtrnTrc34: shipmentData.returnTracking34 || '',
        SmsaRtrnTrc35: shipmentData.returnTracking35 || '',
        SmsaRtrnTrc36: shipmentData.returnTracking36 || '',
        SmsaRtrnTrc37: shipmentData.returnTracking37 || '',
        SmsaRtrnTrc38: shipmentData.returnTracking38 || '',
        SmsaRtrnTrc39: shipmentData.returnTracking39 || '',
        SmsaRtrnTrc40: shipmentData.returnTracking40 || '',
        SmsaRtrnTrc41: shipmentData.returnTracking41 || '',
        SmsaRtrnTrc42: shipmentData.returnTracking42 || '',
        SmsaRtrnTrc43: shipmentData.returnTracking43 || '',
        SmsaRtrnTrc44: shipmentData.returnTracking44 || '',
        SmsaRtrnTrc45: shipmentData.returnTracking45 || '',
        SmsaRtrnTrc46: shipmentData.returnTracking46 || '',
        SmsaRtrnTrc47: shipmentData.returnTracking47 || '',
        SmsaRtrnTrc48: shipmentData.returnTracking48 || '',
        SmsaRtrnTrc49: shipmentData.returnTracking49 || '',
        SmsaRtrnTrc50: shipmentData.returnTracking50 || '',
      });

      this.logger.log('SMSA shipment created successfully');
      return result;
    } catch (error) {
      this.logger.error(`Failed to create SMSA shipment: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create a shipment with PDF label using addShipPDF method
   */
  async addShipPDF(shipmentData: any): Promise<any> {
    if (!this.client) {
      throw new Error('SMSA SOAP client not initialized');
    }

    try {
      this.logger.log('Creating SMSA shipment with PDF via addShipPDF...');
      
      const result = await this.client.addShipPDFAsync({
        passKey: this.config?.apiKey,
        refNo: shipmentData.referenceNumber,
        sentDate: shipmentData.sentDate || new Date().toISOString().split('T')[0],
        idNo: shipmentData.sender.idNo || '',
        cName: shipmentData.sender.name,
        cntry: shipmentData.sender.country,
        cCity: shipmentData.sender.city,
        cZip: shipmentData.sender.postalCode,
        cPOBox: shipmentData.sender.poBox || '',
        cMobile: shipmentData.sender.phone,
        cTel1: shipmentData.sender.phone,
        cTel2: shipmentData.sender.phone2 || '',
        cAddr1: shipmentData.sender.addressLine1,
        cAddr2: shipmentData.sender.addressLine2 || '',
        shipType: shipmentData.shipType || 'DLV',
        PC: shipmentData.recipient.postalCode,
        PMobile: shipmentData.recipient.phone,
        PTel1: shipmentData.recipient.phone,
        PTel2: shipmentData.recipient.phone2 || '',
        PName: shipmentData.recipient.name,
        PCity: shipmentData.recipient.city,
        PAddr1: shipmentData.recipient.addressLine1,
        PAddr2: shipmentData.recipient.addressLine2 || '',
        Pcntry: shipmentData.recipient.country,
        PZip: shipmentData.recipient.postalCode,
        DContact: shipmentData.recipient.contactName || shipmentData.recipient.name,
        DAddr1: shipmentData.recipient.addressLine1,
        DAddr2: shipmentData.recipient.addressLine2 || '',
        DCity: shipmentData.recipient.city,
        DZIP: shipmentData.recipient.postalCode,
        DCountry: shipmentData.recipient.country,
        DTel1: shipmentData.recipient.phone,
        DTel2: shipmentData.recipient.phone2 || '',
        DMobile: shipmentData.recipient.phone,
        Weight: shipmentData.package.weight,
        Pieces: shipmentData.package.pieces || 1,
        Cstms: shipmentData.package.description || '',
        CstmsVl: shipmentData.package.value || 0,
        PrefDelvDate: shipmentData.preferredDeliveryDate || '',
        InsrAmt: shipmentData.insuranceAmount || 0,
        COD: shipmentData.codAmount || 0,
        CODAmt: shipmentData.codAmount || 0,
        HomeDelv: shipmentData.homeDelivery || 0,
        Remarks: shipmentData.specialInstructions || '',
        SmsaRtrn: shipmentData.returnRequired || 0,
        SmsaRtrnTrc: shipmentData.returnTracking || '',
        SmsaRtrnTrc2: shipmentData.returnTracking2 || '',
        SmsaRtrnTrc3: shipmentData.returnTracking3 || '',
        SmsaRtrnTrc4: shipmentData.returnTracking4 || '',
        SmsaRtrnTrc5: shipmentData.returnTracking5 || '',
        SmsaRtrnTrc6: shipmentData.returnTracking6 || '',
        SmsaRtrnTrc7: shipmentData.returnTracking7 || '',
        SmsaRtrnTrc8: shipmentData.returnTracking8 || '',
        SmsaRtrnTrc9: shipmentData.returnTracking9 || '',
        SmsaRtrnTrc10: shipmentData.returnTracking10 || '',
        SmsaRtrnTrc11: shipmentData.returnTracking11 || '',
        SmsaRtrnTrc12: shipmentData.returnTracking12 || '',
        SmsaRtrnTrc13: shipmentData.returnTracking13 || '',
        SmsaRtrnTrc14: shipmentData.returnTracking14 || '',
        SmsaRtrnTrc15: shipmentData.returnTracking15 || '',
        SmsaRtrnTrc16: shipmentData.returnTracking16 || '',
        SmsaRtrnTrc17: shipmentData.returnTracking17 || '',
        SmsaRtrnTrc18: shipmentData.returnTracking18 || '',
        SmsaRtrnTrc19: shipmentData.returnTracking19 || '',
        SmsaRtrnTrc20: shipmentData.returnTracking20 || '',
        SmsaRtrnTrc21: shipmentData.returnTracking21 || '',
        SmsaRtrnTrc22: shipmentData.returnTracking22 || '',
        SmsaRtrnTrc23: shipmentData.returnTracking23 || '',
        SmsaRtrnTrc24: shipmentData.returnTracking24 || '',
        SmsaRtrnTrc25: shipmentData.returnTracking25 || '',
        SmsaRtrnTrc26: shipmentData.returnTracking26 || '',
        SmsaRtrnTrc27: shipmentData.returnTracking27 || '',
        SmsaRtrnTrc28: shipmentData.returnTracking28 || '',
        SmsaRtrnTrc29: shipmentData.returnTracking29 || '',
        SmsaRtrnTrc30: shipmentData.returnTracking30 || '',
        SmsaRtrnTrc31: shipmentData.returnTracking31 || '',
        SmsaRtrnTrc32: shipmentData.returnTracking32 || '',
        SmsaRtrnTrc33: shipmentData.returnTracking33 || '',
        SmsaRtrnTrc34: shipmentData.returnTracking34 || '',
        SmsaRtrnTrc35: shipmentData.returnTracking35 || '',
        SmsaRtrnTrc36: shipmentData.returnTracking36 || '',
        SmsaRtrnTrc37: shipmentData.returnTracking37 || '',
        SmsaRtrnTrc38: shipmentData.returnTracking38 || '',
        SmsaRtrnTrc39: shipmentData.returnTracking39 || '',
        SmsaRtrnTrc40: shipmentData.returnTracking40 || '',
        SmsaRtrnTrc41: shipmentData.returnTracking41 || '',
        SmsaRtrnTrc42: shipmentData.returnTracking42 || '',
        SmsaRtrnTrc43: shipmentData.returnTracking43 || '',
        SmsaRtrnTrc44: shipmentData.returnTracking44 || '',
        SmsaRtrnTrc45: shipmentData.returnTracking45 || '',
        SmsaRtrnTrc46: shipmentData.returnTracking46 || '',
        SmsaRtrnTrc47: shipmentData.returnTracking47 || '',
        SmsaRtrnTrc48: shipmentData.returnTracking48 || '',
        SmsaRtrnTrc49: shipmentData.returnTracking49 || '',
        SmsaRtrnTrc50: shipmentData.returnTracking50 || '',
      });

      this.logger.log('SMSA shipment with PDF created successfully');
      return result;
    } catch (error) {
      this.logger.error(`Failed to create SMSA shipment with PDF: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get shipment status using getStatus method
   */
  async getStatus(awbNumber: string): Promise<any> {
    if (!this.client) {
      throw new Error('SMSA SOAP client not initialized');
    }

    try {
      this.logger.log(`Getting SMSA shipment status for AWB: ${awbNumber}`);
      
      const result = await this.client.getStatusAsync({
        passKey: this.config?.apiKey,
        awbNo: awbNumber,
      });

      this.logger.log('SMSA shipment status retrieved successfully');
      return result;
    } catch (error) {
      this.logger.error(`Failed to get SMSA shipment status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get tracking information using getTracking method
   */
  async getTracking(awbNumber: string): Promise<any> {
    if (!this.client) {
      throw new Error('SMSA SOAP client not initialized');
    }

    try {
      this.logger.log(`Getting SMSA tracking info for AWB: ${awbNumber}`);
      
      const result = await this.client.getTrackingAsync({
        passKey: this.config?.apiKey,
        awbNo: awbNumber,
      });

      this.logger.log('SMSA tracking info retrieved successfully');
      return result;
    } catch (error) {
      this.logger.error(`Failed to get SMSA tracking info: ${error.message}`);
      throw error;
    }
  }

  /**
   * Cancel shipment using cancelShipment method
   */
  async cancelShipment(awbNumber: string, reason?: string): Promise<any> {
    if (!this.client) {
      throw new Error('SMSA SOAP client not initialized');
    }

    try {
      this.logger.log(`Canceling SMSA shipment AWB: ${awbNumber}`);
      
      const result = await this.client.cancelShipmentAsync({
        passKey: this.config?.apiKey,
        awbNo: awbNumber,
        reason: reason || 'Customer request',
      });

      this.logger.log('SMSA shipment canceled successfully');
      return result;
    } catch (error) {
      this.logger.error(`Failed to cancel SMSA shipment: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get shipment charges using getShipCharges method
   */
  async getShipCharges(shipmentData: any): Promise<any> {
    if (!this.client) {
      throw new Error('SMSA SOAP client not initialized');
    }

    try {
      this.logger.log('Getting SMSA shipment charges...');
      
      const result = await this.client.getShipChargesAsync({
        passKey: this.config?.apiKey,
        refNo: shipmentData.referenceNumber,
        sentDate: shipmentData.sentDate || new Date().toISOString().split('T')[0],
        idNo: shipmentData.sender.idNo || '',
        cName: shipmentData.sender.name,
        cntry: shipmentData.sender.country,
        cCity: shipmentData.sender.city,
        cZip: shipmentData.sender.postalCode,
        cPOBox: shipmentData.sender.poBox || '',
        cMobile: shipmentData.sender.phone,
        cTel1: shipmentData.sender.phone,
        cTel2: shipmentData.sender.phone2 || '',
        cAddr1: shipmentData.sender.addressLine1,
        cAddr2: shipmentData.sender.addressLine2 || '',
        shipType: shipmentData.shipType || 'DLV',
        PC: shipmentData.recipient.postalCode,
        PMobile: shipmentData.recipient.phone,
        PTel1: shipmentData.recipient.phone,
        PTel2: shipmentData.recipient.phone2 || '',
        PName: shipmentData.recipient.name,
        PCity: shipmentData.recipient.city,
        PAddr1: shipmentData.recipient.addressLine1,
        PAddr2: shipmentData.recipient.addressLine2 || '',
        Pcntry: shipmentData.recipient.country,
        PZip: shipmentData.recipient.postalCode,
        DContact: shipmentData.recipient.contactName || shipmentData.recipient.name,
        DAddr1: shipmentData.recipient.addressLine1,
        DAddr2: shipmentData.recipient.addressLine2 || '',
        DCity: shipmentData.recipient.city,
        DZIP: shipmentData.recipient.postalCode,
        DCountry: shipmentData.recipient.country,
        DTel1: shipmentData.recipient.phone,
        DTel2: shipmentData.recipient.phone2 || '',
        DMobile: shipmentData.recipient.phone,
        Weight: shipmentData.package.weight,
        Pieces: shipmentData.package.pieces || 1,
        Cstms: shipmentData.package.description || '',
        CstmsVl: shipmentData.package.value || 0,
        PrefDelvDate: shipmentData.preferredDeliveryDate || '',
        InsrAmt: shipmentData.insuranceAmount || 0,
        COD: shipmentData.codAmount || 0,
        CODAmt: shipmentData.codAmount || 0,
        HomeDelv: shipmentData.homeDelivery || 0,
        Remarks: shipmentData.specialInstructions || '',
      });

      this.logger.log('SMSA shipment charges retrieved successfully');
      return result;
    } catch (error) {
      this.logger.error(`Failed to get SMSA shipment charges: ${error.message}`);
      throw error;
    }
  }

  /**
   * Check if client is initialized
   */
  isInitialized(): boolean {
    return this.client !== null;
  }
}
