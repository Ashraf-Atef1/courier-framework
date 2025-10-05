import { B2BTestBase, B2BTestResult } from '../b2b-test.base';
import { B2BTestConfig, TestShipment, ValidationRule } from '../b2b-test.config';

export class SmsaB2BTests extends B2BTestBase {
  private testShipments: TestShipment[] = [
    {
      id: 'SMSA-DOMESTIC-001',
      name: 'SMSA Domestic Express Shipment',
      description: 'Test domestic express shipment within Saudi Arabia',
      data: {
        referenceNumber: `SMSA-B2B-DOM-001-${Date.now()}`,
        sender: {
          name: 'Al-Rashid Trading Co.',
          addressLine1: 'King Fahd Road, Building 123',
          city: 'Riyadh',
          postalCode: '12345',
          country: 'SA',
          phone: '+966501234567',
          email: 'info@alrashid.com',
          idNo: '1234567890',
          poBox: '12345'
        },
        recipient: {
          name: 'Al-Mansouri Group',
          addressLine1: 'Prince Sultan Street, Office 456',
          city: 'Jeddah',
          postalCode: '21432',
          country: 'SA',
          phone: '+966502345678',
          email: 'info@almansouri.com',
          idNo: '0987654321',
          poBox: '54321'
        },
        package: {
          weight: 2.5,
          length: 30,
          width: 25,
          height: 15,
          description: 'Electronics and documents',
          value: 1500,
          currency: 'SAR'
        },
        priority: 'EXPRESS',
        specialInstructions: 'Handle with care - fragile items',
        codAmount: 500,
        codCurrency: 'SAR',
        preferredDeliveryDate: '2024-01-15',
        insuranceAmount: 1500,
        homeDelivery: 1,
        returnRequired: 0,
        metadata: {
          orderId: 'ORD-2024-001',
          customerId: 'CUST-12345',
          businessType: 'B2B'
        }
      },
      expectedResult: 'success',
      businessContext: 'B2B domestic express delivery for electronics retailer'
    },
    {
      id: 'SMSA-COD-001',
      name: 'SMSA COD Shipment',
      description: 'Test COD (Cash on Delivery) shipment',
      data: {
        referenceNumber: `SMSA-B2B-COD-001-${Date.now()}`,
        sender: {
          name: 'Tech Solutions Ltd.',
          addressLine1: 'Prince Mohammed bin Abdulaziz Street',
          city: 'Riyadh',
          postalCode: '11564',
          country: 'SA',
          phone: '+966501111111',
          email: 'sales@techsolutions.sa'
        },
        recipient: {
          name: 'Corporate Client',
          addressLine1: 'Business District, Tower 1',
          city: 'Jeddah',
          postalCode: '23456',
          country: 'SA',
          phone: '+966502222222',
          email: 'procurement@corpclient.com'
        },
        package: {
          weight: 5.0,
          length: 40,
          width: 30,
          height: 20,
          description: 'IT Equipment',
          value: 5000,
          currency: 'SAR'
        },
        priority: 'STANDARD',
        codAmount: 5000,
        codCurrency: 'SAR',
        homeDelivery: 1,
        metadata: {
          orderId: 'ORD-2024-002',
          customerId: 'CUST-67890',
          businessType: 'B2B',
          paymentMethod: 'COD'
        }
      },
      expectedResult: 'success',
      businessContext: 'B2B COD shipment for IT equipment'
    },
    {
      id: 'SMSA-HEAVY-001',
      name: 'SMSA Heavy Package Shipment',
      description: 'Test heavy package shipment requiring special handling',
      data: {
        referenceNumber: `SMSA-B2B-HEAVY-001-${Date.now()}`,
        sender: {
          name: 'Industrial Supplies Co.',
          addressLine1: 'Industrial Area, Block 5',
          city: 'Dammam',
          postalCode: '31421',
          country: 'SA',
          phone: '+966503333333',
          email: 'logistics@industrialsupplies.sa'
        },
        recipient: {
          name: 'Manufacturing Plant',
          addressLine1: 'Factory Complex, Building A',
          city: 'Riyadh',
          postalCode: '12611',
          country: 'SA',
          phone: '+966504444444',
          email: 'receiving@manufacturing.sa'
        },
        package: {
          weight: 25.0,
          length: 80,
          width: 60,
          height: 40,
          description: 'Industrial machinery parts',
          value: 15000,
          currency: 'SAR'
        },
        priority: 'STANDARD',
        specialInstructions: 'Heavy package - use forklift for loading/unloading',
        metadata: {
          orderId: 'ORD-2024-003',
          customerId: 'CUST-11111',
          businessType: 'B2B',
          packageType: 'HEAVY'
        }
      },
      expectedResult: 'success',
      businessContext: 'B2B heavy package shipment for industrial equipment'
    }
  ];

  constructor(config: B2BTestConfig) {
    super(config);
  }

  public async runTests(): Promise<B2BTestResult[]> {
    console.log('🚀 Starting SMSA B2B Tests...\n');

    const tests = [
      // Basic functionality tests
      ...this.getBasicFunctionalityTests(),
      
      // Business scenario tests
      ...this.getBusinessScenarioTests(),
      
      // Error handling tests
      ...this.getErrorHandlingTests(),
      
      // Performance tests
      ...this.getPerformanceTests(),
    ];

    return this.executeTestsSequentially(tests);
  }

  private getBasicFunctionalityTests() {
    return [
      {
        testId: 'SMSA-001',
        testName: 'SMSA Health Check',
        testFunction: () => this.testSmsaHealthCheck(),
        businessContext: 'Verify SMSA courier service is operational',
        validations: [
          { field: 'success', operator: 'equals' as const, value: true, message: 'Service should be operational' },
          { field: 'data.provider', operator: 'equals' as const, value: 'SMSA', message: 'Should return SMSA courier' }
        ]
      },
      {
        testId: 'SMSA-002',
        testName: 'SMSA Courier Capabilities',
        testFunction: () => this.testSmsaCapabilities(),
        businessContext: 'Verify SMSA supports required B2B features',
        validations: [
          { field: 'data.supportedFeatures', operator: 'contains' as const, value: 'cod', message: 'Should support COD' },
          { field: 'data.supportedFeatures', operator: 'contains' as const, value: 'insurance', message: 'Should support insurance' },
          { field: 'data.supportedFeatures', operator: 'contains' as const, value: 'signature_required', message: 'Should support signature required' }
        ]
      }
    ];
  }

  private getBusinessScenarioTests() {
    return this.testShipments.map(shipment => ({
      testId: shipment.id,
      testName: shipment.name,
      testFunction: () => this.testSmsaShipmentCreation(shipment),
      businessContext: shipment.businessContext,
      validations: [
        { field: 'success', operator: 'equals' as const, value: true, message: 'Shipment creation should succeed' },
        { field: 'waybillNumber', operator: 'exists' as const, value: null, message: 'Should return waybill number' },
        { field: 'trackingNumber', operator: 'exists' as const, value: null, message: 'Should return tracking number' },
        { field: 'courierProvider', operator: 'equals' as const, value: 'SMSA', message: 'Should use SMSA courier' },
        { field: 'serviceType', operator: 'equals' as const, value: 'DOMESTIC_EXPRESS', message: 'Should be domestic express service' },
        { field: 'labelUrl', operator: 'exists' as const, value: null, message: 'Should provide label URL' },
        { field: 'cost', operator: 'exists' as const, value: null, message: 'Should provide cost information' }
      ]
    }));
  }

  private getErrorHandlingTests() {
    return [
      {
        testId: 'SMSA-ERROR-001',
        testName: 'SMSA Invalid Data Handling',
        testFunction: () => this.testSmsaInvalidData(),
        businessContext: 'Verify proper error handling for invalid shipment data',
        validations: [
          { field: 'statusCode', operator: 'equals' as const, value: 500, message: 'Should return 500 for invalid data' },
          { field: 'details.originalError', operator: 'contains' as const, value: 'Validation failed:', message: 'Should return validation error' }
        ]
      },
      {
        testId: 'SMSA-ERROR-002',
        testName: 'SMSA Duplicate Reference Handling',
        testFunction: () => this.testSmsaDuplicateReference(),
        businessContext: 'Verify proper handling of duplicate reference numbers',
        validations: [
          { field: 'statusCode', operator: 'equals' as const, value: 502, message: 'Should return 502 for duplicate reference' },
          { field: 'message', operator: 'contains' as const, value: 'duplicate', message: 'Should indicate duplicate reference error' }
        ]
      }
    ];
  }

  private getPerformanceTests() {
    return [
      {
        testId: 'SMSA-PERF-001',
        testName: 'SMSA Response Time Test',
        testFunction: () => this.testSmsaResponseTime(),
        businessContext: 'Verify SMSA API responds within acceptable time limits',
        validations: [
          { field: 'responseTime', operator: 'equals' as const, value: 'less_than_5000', message: 'Response time should be less than 5 seconds' }
        ]
      },
      {
        testId: 'SMSA-PERF-002',
        testName: 'SMSA Concurrent Requests Test',
        testFunction: () => this.testSmsaConcurrentRequests(),
        businessContext: 'Verify SMSA handles concurrent B2B requests properly',
        validations: [
          { field: 'successRate', operator: 'equals' as const, value: 'greater_than_0.95', message: 'Success rate should be greater than 95%' }
        ]
      }
    ];
  }

  private async testSmsaHealthCheck() {
    const response = await this.makeRequest('GET', '/couriers/SMSA');
    return response.data;
  }

  private async testSmsaCapabilities() {
    const response = await this.makeRequest('GET', '/couriers/SMSA');
    return response.data;
  }

  private async testSmsaShipmentCreation(shipment: TestShipment) {
    const response = await this.makeRequest('POST', '/shipments?courier=SMSA', shipment.data);
    return response.data;
  }

  private async testSmsaInvalidData() {
    try {
      const invalidData = {
        referenceNumber: '', // Invalid: empty reference
        sender: {
          name: '', // Invalid: empty name
          addressLine1: '',
          city: '',
          country: '',
          phone: ''
        },
        recipient: {
          name: '',
          addressLine1: '',
          city: '',
          country: '',
          phone: ''
        },
        package: {
          weight: 0, // Invalid: zero weight
          description: ''
        }
      };

      await this.makeRequest('POST', '/shipments?courier=SMSA', invalidData);
      throw new Error('Expected validation error but request succeeded');
    } catch (error: any) {
      return {
        statusCode: error.response?.status || 500,
        message: error.response?.data?.message || error.message,
        details: error.response?.data?.details || {}
      };
    }
  }

  private async testSmsaDuplicateReference() {
    try {
      // First, create a shipment
      const shipmentData = this.testShipments[0].data;
      await this.makeRequest('POST', '/shipments?courier=SMSA', shipmentData);
      
      // Then try to create another with the same reference
      await this.makeRequest('POST', '/shipments?courier=SMSA', shipmentData);
      throw new Error('Expected duplicate reference error but request succeeded');
    } catch (error: any) {
      return {
        statusCode: error.response?.status || 500,
        message: error.response?.data?.message || error.message
      };
    }
  }

  private async testSmsaResponseTime() {
    const startTime = Date.now();
    await this.makeRequest('GET', '/couriers/SMSA');
    const responseTime = Date.now() - startTime;
    
    return {
      responseTime,
      acceptable: responseTime < 5000
    };
  }

  private async testSmsaConcurrentRequests() {
    const concurrentRequests = 5;
    const promises = Array(concurrentRequests).fill(null).map(async (_, index) => {
      try {
        const shipmentData = {
          ...this.testShipments[0].data,
          referenceNumber: `SMSA-CONCURRENT-${index}-${Date.now()}`
        };
        const response = await this.makeRequest('POST', '/shipments?courier=SMSA', shipmentData);
        return { success: true, response: response.data };
      } catch (error) {
        return { success: false, error: error instanceof Error ? error.message : String(error) };
      }
    });

    const results = await Promise.all(promises);
    const successCount = results.filter(r => r.success).length;
    const successRate = successCount / concurrentRequests;

    return {
      totalRequests: concurrentRequests,
      successfulRequests: successCount,
      failedRequests: concurrentRequests - successCount,
      successRate
    };
  }
}
