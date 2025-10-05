import { B2BTestBase, B2BTestResult } from '../b2b-test.base';
import { B2BTestConfig, TestShipment, ValidationRule } from '../b2b-test.config';

export class AramexB2BTests extends B2BTestBase {
  private testShipments: TestShipment[] = [
    {
      id: 'ARAMEX-INTL-001',
      name: 'Aramex International Express Shipment',
      description: 'Test international express shipment from UAE to Saudi Arabia',
      data: {
        referenceNumber: `ARAMEX-B2B-INTL-001-${Date.now()}`,
        sender: {
          name: 'Dubai Trading LLC',
          company: 'Dubai Trading LLC',
          addressLine1: 'Sheikh Zayed Road, Tower 1',
          addressLine2: 'Suite 200',
          city: 'Dubai',
          state: 'Dubai',
          postalCode: '12345',
          country: 'AE',
          phone: '+971501234567',
          email: 'exports@dubaitrading.ae'
        },
        recipient: {
          name: 'Riyadh Enterprises',
          company: 'Riyadh Enterprises',
          addressLine1: 'King Fahd Road, Building 456',
          addressLine2: 'Office 789',
          city: 'Riyadh',
          state: 'Riyadh Province',
          postalCode: '54321',
          country: 'SA',
          phone: '+966509876543',
          email: 'imports@riyadhenterprises.sa'
        },
        package: {
          weight: 3.2,
          length: 40,
          width: 30,
          height: 20,
          description: 'Electronics and accessories',
          value: 2500,
          currency: 'USD'
        },
        priority: 'EXPRESS',
        specialInstructions: 'Express delivery - Saturday delivery required',
        codAmount: 1200,
        codCurrency: 'USD',
        metadata: {
          orderId: 'ORD-2024-004',
          customerId: 'CUST-22222',
          businessType: 'B2B',
          tradeType: 'EXPORT'
        }
      },
      expectedResult: 'success',
      businessContext: 'B2B international express delivery for electronics trade'
    },
    {
      id: 'ARAMEX-MENA-001',
      name: 'Aramex MENA Region Shipment',
      description: 'Test MENA region shipment with special handling',
      data: {
        referenceNumber: `ARAMEX-B2B-MENA-001-${Date.now()}`,
        sender: {
          name: 'Cairo Logistics Co.',
          company: 'Cairo Logistics Co.',
          addressLine1: 'Nile Corniche, Building 100',
          city: 'Cairo',
          state: 'Cairo',
          postalCode: '11511',
          country: 'EG',
          phone: '+201234567890',
          email: 'logistics@cairologistics.eg'
        },
        recipient: {
          name: 'Kuwait Business Center',
          company: 'Kuwait Business Center',
          addressLine1: 'Salem Al-Mubarak Street',
          city: 'Kuwait City',
          state: 'Kuwait',
          postalCode: '13001',
          country: 'KW',
          phone: '+96512345678',
          email: 'receiving@kuwaitbusiness.kw'
        },
        package: {
          weight: 8.5,
          length: 60,
          width: 40,
          height: 30,
          description: 'Business documents and samples',
          value: 1500,
          currency: 'USD'
        },
        priority: 'EXPRESS',
        specialInstructions: 'Urgent business documents - handle with priority',
        metadata: {
          orderId: 'ORD-2024-005',
          customerId: 'CUST-33333',
          businessType: 'B2B',
          region: 'MENA',
          documentType: 'COMMERCIAL'
        }
      },
      expectedResult: 'success',
      businessContext: 'B2B MENA region shipment for business documents'
    },
    {
      id: 'ARAMEX-HEAVY-INTL-001',
      name: 'Aramex Heavy International Shipment',
      description: 'Test heavy international shipment requiring special handling',
      data: {
        referenceNumber: `ARAMEX-B2B-HEAVY-INTL-001-${Date.now()}`,
        sender: {
          name: 'Industrial Exports Ltd.',
          company: 'Industrial Exports Ltd.',
          addressLine1: 'Jebel Ali Free Zone',
          city: 'Dubai',
          state: 'Dubai',
          postalCode: '12345',
          country: 'AE',
          phone: '+971501111111',
          email: 'heavycargo@industrialexports.ae'
        },
        recipient: {
          name: 'Saudi Industrial Complex',
          company: 'Saudi Industrial Complex',
          addressLine1: 'Industrial Area, Phase 2',
          city: 'Dammam',
          state: 'Eastern Province',
          postalCode: '31421',
          country: 'SA',
          phone: '+966503333333',
          email: 'heavyreceiving@saudindustrial.sa'
        },
        package: {
          weight: 50.0,
          length: 120,
          width: 80,
          height: 60,
          description: 'Heavy machinery and industrial equipment',
          value: 50000,
          currency: 'USD'
        },
        priority: 'STANDARD',
        specialInstructions: 'Heavy machinery - requires crane for loading/unloading',
        metadata: {
          orderId: 'ORD-2024-006',
          customerId: 'CUST-44444',
          businessType: 'B2B',
          cargoType: 'HEAVY_MACHINERY',
          customsRequired: true
        }
      },
      expectedResult: 'success',
      businessContext: 'B2B heavy international shipment for industrial machinery'
    }
  ];

  constructor(config: B2BTestConfig) {
    super(config);
  }

  public async runTests(): Promise<B2BTestResult[]> {
    console.log('🚀 Starting Aramex B2B Tests...\n');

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
        testId: 'ARAMEX-001',
        testName: 'Aramex Health Check',
        testFunction: () => this.testAramexHealthCheck(),
        businessContext: 'Verify Aramex courier service is operational',
        validations: [
          { field: 'success', operator: 'equals' as const, value: true, message: 'Service should be operational' },
          { field: 'data.provider', operator: 'equals' as const, value: 'ARAMEX', message: 'Should return ARAMEX courier' }
        ]
      },
      {
        testId: 'ARAMEX-002',
        testName: 'Aramex Courier Capabilities',
        testFunction: () => this.testAramexCapabilities(),
        businessContext: 'Verify Aramex supports required B2B features',
        validations: [
          { field: 'data.supportedFeatures', operator: 'contains' as const, value: 'cod', message: 'Should support COD' },
          { field: 'data.supportedFeatures', operator: 'contains' as const, value: 'insurance', message: 'Should support insurance' },
          { field: 'data.supportedFeatures', operator: 'contains' as const, value: 'signature_required', message: 'Should support signature required' },
          { field: 'data.supportedFeatures', operator: 'contains' as const, value: 'express', message: 'Should support express delivery' }
        ]
      }
    ];
  }

  private getBusinessScenarioTests() {
    return this.testShipments.map(shipment => ({
      testId: shipment.id,
      testName: shipment.name,
      testFunction: () => this.testAramexShipmentCreation(shipment),
      businessContext: shipment.businessContext,
      validations: [
        { field: 'success', operator: 'equals' as const, value: true, message: 'Shipment creation should succeed' },
        { field: 'waybillNumber', operator: 'exists' as const, value: null, message: 'Should return waybill number' },
        { field: 'trackingNumber', operator: 'exists' as const, value: null, message: 'Should return tracking number' },
        { field: 'courierProvider', operator: 'equals' as const, value: 'ARAMEX', message: 'Should use ARAMEX courier' },
        { field: 'serviceType', operator: 'contains' as const, value: 'EXPRESS', message: 'Should be express service' },
        { field: 'labelUrl', operator: 'exists' as const, value: null, message: 'Should provide label URL' }
      ]
    }));
  }

  private getErrorHandlingTests() {
    return [
      {
        testId: 'ARAMEX-ERROR-001',
        testName: 'Aramex Invalid Data Handling',
        testFunction: () => this.testAramexInvalidData(),
        businessContext: 'Verify proper error handling for invalid shipment data',
        validations: [
          { field: 'statusCode', operator: 'equals' as const, value: 500, message: 'Should return 500 for invalid data' },
          { field: 'details.originalError', operator: 'contains' as const, value: 'Validation failed:', message: 'Should return validation error' }
        ]
      },
      {
        testId: 'ARAMEX-ERROR-002',
        testName: 'Aramex Duplicate Reference Handling',
        testFunction: () => this.testAramexDuplicateReference(),
        businessContext: 'Verify proper handling of duplicate reference numbers',
        validations: [
          { field: 'statusCode', operator: 'equals' as const, value: 502, message: 'Should return 502 for duplicate reference' },
          { field: 'message', operator: 'contains' as const, value: 'duplicate', message: 'Should indicate duplicate reference error' }
        ]
      },
      {
        testId: 'ARAMEX-ERROR-003',
        testName: 'Aramex Unsupported Country Handling',
        testFunction: () => this.testAramexUnsupportedCountry(),
        businessContext: 'Verify proper handling of unsupported destination countries',
        validations: [
          { field: 'statusCode', operator: 'equals' as const, value: 502, message: 'Should return 502 for unsupported country' },
          { field: 'message', operator: 'contains' as const, value: 'Courier API error', message: 'Should indicate courier API error' }
        ]
      }
    ];
  }

  private getPerformanceTests() {
    return [
      {
        testId: 'ARAMEX-PERF-001',
        testName: 'Aramex Response Time Test',
        testFunction: () => this.testAramexResponseTime(),
        businessContext: 'Verify Aramex API responds within acceptable time limits',
        validations: [
          { field: 'responseTime', operator: 'equals' as const, value: 'less_than_5000', message: 'Response time should be less than 5 seconds' }
        ]
      },
      {
        testId: 'ARAMEX-PERF-002',
        testName: 'Aramex Concurrent Requests Test',
        testFunction: () => this.testAramexConcurrentRequests(),
        businessContext: 'Verify Aramex handles concurrent B2B requests properly',
        validations: [
          { field: 'successRate', operator: 'equals' as const, value: 'greater_than_0.95', message: 'Success rate should be greater than 95%' }
        ]
      },
      {
        testId: 'ARAMEX-PERF-003',
        testName: 'Aramex Heavy Package Performance',
        testFunction: () => this.testAramexHeavyPackagePerformance(),
        businessContext: 'Verify Aramex handles heavy packages efficiently',
        validations: [
          { field: 'responseTime', operator: 'equals' as const, value: 'less_than_10000', message: 'Heavy package response time should be less than 10 seconds' }
        ]
      }
    ];
  }

  private async testAramexHealthCheck() {
    const response = await this.makeRequest('GET', '/couriers/ARAMEX');
    return response.data;
  }

  private async testAramexCapabilities() {
    const response = await this.makeRequest('GET', '/couriers/ARAMEX');
    return response.data;
  }

  private async testAramexShipmentCreation(shipment: TestShipment) {
    const response = await this.makeRequest('POST', '/shipments?courier=ARAMEX', shipment.data);
    return response.data;
  }

  private async testAramexInvalidData() {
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

      await this.makeRequest('POST', '/shipments?courier=ARAMEX', invalidData);
      throw new Error('Expected validation error but request succeeded');
    } catch (error: any) {
      return {
        statusCode: error.response?.status || 500,
        message: error.response?.data?.message || error.message,
        details: error.response?.data?.details || {}
      };
    }
  }

  private async testAramexDuplicateReference() {
    try {
      // First, create a shipment
      const shipmentData = this.testShipments[0].data;
      await this.makeRequest('POST', '/shipments?courier=ARAMEX', shipmentData);
      
      // Then try to create another with the same reference
      await this.makeRequest('POST', '/shipments?courier=ARAMEX', shipmentData);
      throw new Error('Expected duplicate reference error but request succeeded');
    } catch (error: any) {
      return {
        statusCode: error.response?.status || 500,
        message: error.response?.data?.message || error.message
      };
    }
  }

  private async testAramexUnsupportedCountry() {
    try {
      const unsupportedData = {
        referenceNumber: `ARAMEX-UNSUPPORTED-${Date.now()}`,
        sender: {
          name: 'Test Sender',
          company: 'Test Sender Company',
          addressLine1: 'Test Address',
          city: 'Test City',
          postalCode: '12345',
          country: 'AE',
          phone: '+971501234567'
        },
        recipient: {
          name: 'Test Recipient',
          company: 'Test Recipient Company',
          addressLine1: 'Test Address',
          city: 'Test City',
          postalCode: '54321',
          country: 'XX', // Unsupported country code
          phone: '+1234567890'
        },
        package: {
          weight: 1.0,
          length: 30,
          width: 20,
          height: 10,
          description: 'Test package'
        },
        priority: 'STANDARD'
      };

      await this.makeRequest('POST', '/shipments?courier=ARAMEX', unsupportedData);
      throw new Error('Expected unsupported country error but request succeeded');
    } catch (error: any) {
      return {
        statusCode: error.response?.status || 500,
        message: error.response?.data?.message || error.message,
        details: error.response?.data?.details || {}
      };
    }
  }

  private async testAramexResponseTime() {
    const startTime = Date.now();
    await this.makeRequest('GET', '/couriers/ARAMEX');
    const responseTime = Date.now() - startTime;
    
    return {
      responseTime,
      acceptable: responseTime < 5000
    };
  }

  private async testAramexConcurrentRequests() {
    const concurrentRequests = 5;
    const promises = Array(concurrentRequests).fill(null).map(async (_, index) => {
      try {
        const shipmentData = {
          ...this.testShipments[0].data,
          referenceNumber: `ARAMEX-CONCURRENT-${index}-${Date.now()}`
        };
        const response = await this.makeRequest('POST', '/shipments?courier=ARAMEX', shipmentData);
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

  private async testAramexHeavyPackagePerformance() {
    const startTime = Date.now();
    
    try {
      const heavyShipmentData = this.testShipments[2].data; // Heavy package test
      const response = await this.makeRequest('POST', '/shipments?courier=ARAMEX', heavyShipmentData);
      const responseTime = Date.now() - startTime;
      
      return {
        responseTime,
        acceptable: responseTime < 10000,
        success: true,
        waybillNumber: response.data.waybillNumber
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        responseTime,
        acceptable: responseTime < 10000,
        success: false,
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }
}
