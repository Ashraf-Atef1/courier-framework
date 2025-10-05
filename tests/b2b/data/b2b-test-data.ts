export interface B2BTestData {
  smsa: {
    validCredentials: SmsaCredentials;
    invalidCredentials: SmsaCredentials;
    testShipments: SmsaTestShipment[];
    businessScenarios: BusinessScenario[];
  };
  aramex: {
    validCredentials: AramexCredentials;
    invalidCredentials: AramexCredentials;
    testShipments: AramexTestShipment[];
    businessScenarios: BusinessScenario[];
  };
  integration: {
    crossCourierScenarios: CrossCourierScenario[];
    businessWorkflows: BusinessWorkflow[];
    errorScenarios: ErrorScenario[];
  };
  performance: {
    loadTestScenarios: LoadTestScenario[];
    stressTestScenarios: StressTestScenario[];
    volumeTestScenarios: VolumeTestScenario[];
  };
}

export interface SmsaCredentials {
  passKey: string;
  customerId: string;
}

export interface AramexCredentials {
  username: string;
  password: string;
  accountNumber: string;
  accountPin: string;
  accountEntity: string;
  accountCountryCode: string;
}

export interface SmsaTestShipment {
  id: string;
  name: string;
  description: string;
  businessContext: string;
  data: any;
  expectedResult: 'success' | 'failure' | 'warning';
  validations: ValidationRule[];
}

export interface AramexTestShipment {
  id: string;
  name: string;
  description: string;
  businessContext: string;
  data: any;
  expectedResult: 'success' | 'failure' | 'warning';
  validations: ValidationRule[];
}

export interface BusinessScenario {
  id: string;
  name: string;
  description: string;
  businessValue: string;
  steps: ScenarioStep[];
  expectedOutcome: string;
}

export interface ScenarioStep {
  action: string;
  data: any;
  expectedResponse: any;
  validation: ValidationRule[];
}

export interface ValidationRule {
  field: string;
  operator: 'equals' | 'contains' | 'matches' | 'exists' | 'not_exists' | 'greater_than' | 'less_than';
  value: any;
  message: string;
}

export interface CrossCourierScenario {
  id: string;
  name: string;
  description: string;
  shipments: {
    smsa: any;
    aramex: any;
  };
  expectedResults: {
    smsa: any;
    aramex: any;
  };
}

export interface BusinessWorkflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  expectedOutcome: string;
}

export interface WorkflowStep {
  action: string;
  service: string;
  data: any;
  expectedResponse: any;
}

export interface ErrorScenario {
  id: string;
  name: string;
  description: string;
  errorType: string;
  testData: any;
  expectedError: string;
  recoveryAction: string;
}

export interface LoadTestScenario {
  id: string;
  name: string;
  concurrentUsers: number;
  requestsPerUser: number;
  duration: number;
  expectedThroughput: number;
  expectedResponseTime: number;
}

export interface StressTestScenario {
  id: string;
  name: string;
  maxConcurrentUsers: number;
  rampUpTime: number;
  holdTime: number;
  rampDownTime: number;
  expectedBehavior: string;
}

export interface VolumeTestScenario {
  id: string;
  name: string;
  dataSize: 'small' | 'medium' | 'large' | 'xlarge';
  numberOfRequests: number;
  expectedPerformance: string;
}

export const b2bTestData: B2BTestData = {
  smsa: {
    validCredentials: {
      passKey: 'test-smsa-passkey',
      customerId: 'test-smsa-customer'
    },
    invalidCredentials: {
      passKey: 'invalid-passkey',
      customerId: 'invalid-customer'
    },
    testShipments: [
      {
        id: 'SMSA-B2B-001',
        name: 'SMSA Domestic Express B2B Shipment',
        description: 'High-priority domestic express shipment for B2B client',
        businessContext: 'Urgent document delivery for corporate client',
        data: {
          referenceNumber: 'SMSA-B2B-EXPRESS-001',
          sender: {
            name: 'Al-Rashid Trading Co.',
            company: 'Al-Rashid Trading Co.',
            addressLine1: 'King Fahd Road, Building 123',
            addressLine2: 'Office 456',
            city: 'Riyadh',
            state: 'Riyadh Province',
            postalCode: '12345',
            country: 'SA',
            phone: '+966501234567',
            email: 'logistics@alrashid.com',
            idNo: '1234567890',
            poBox: '12345',
            phone2: '+966501234568'
          },
          recipient: {
            name: 'Al-Mansouri Group',
            company: 'Al-Mansouri Group',
            addressLine1: 'Prince Sultan Street, Office 456',
            addressLine2: 'Tower 789, Floor 10',
            city: 'Jeddah',
            state: 'Makkah Province',
            postalCode: '21432',
            country: 'SA',
            phone: '+966502345678',
            email: 'receiving@almansouri.com',
            idNo: '0987654321',
            poBox: '54321',
            phone2: '+966502345679'
          },
          package: {
            weight: 2.5,
            length: 30,
            width: 25,
            height: 15,
            description: 'Important business documents and contracts',
            value: 5000,
            currency: 'SAR'
          },
          priority: 'EXPRESS',
          specialInstructions: 'Handle with extreme care - confidential documents',
          codAmount: 0,
          codCurrency: 'SAR',
          preferredDeliveryDate: '2024-01-15',
          insuranceAmount: 5000,
          homeDelivery: 1,
          returnRequired: 0,
          metadata: {
            orderId: 'ORD-2024-001',
            customerId: 'CUST-12345',
            businessType: 'B2B',
            priority: 'HIGH',
            documentType: 'CONFIDENTIAL'
          }
        },
        expectedResult: 'success',
        validations: [
          { field: 'success', operator: 'equals' as const, value: true, message: 'Shipment creation should succeed' },
          { field: 'waybillNumber', operator: 'exists' as const, value: null, message: 'Should return waybill number' },
          { field: 'courierProvider', operator: 'equals' as const, value: 'SMSA', message: 'Should use SMSA courier' },
          { field: 'serviceType', operator: 'equals' as const, value: 'DOMESTIC_EXPRESS', message: 'Should be domestic express service' }
        ]
      },
      {
        id: 'SMSA-B2B-002',
        name: 'SMSA COD B2B Shipment',
        description: 'Cash on Delivery shipment for B2B client',
        businessContext: 'B2B COD shipment for electronics retailer',
        data: {
          referenceNumber: 'SMSA-B2B-COD-001',
          sender: {
            name: 'Tech Solutions Ltd.',
            company: 'Tech Solutions Ltd.',
            addressLine1: 'Prince Mohammed bin Abdulaziz Street',
            city: 'Riyadh',
            postalCode: '11564',
            country: 'SA',
            phone: '+966501111111',
            email: 'sales@techsolutions.sa'
          },
          recipient: {
            name: 'Corporate Client',
            company: 'Corporate Client',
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
            description: 'IT Equipment and accessories',
            value: 15000,
            currency: 'SAR'
          },
          priority: 'STANDARD',
          codAmount: 15000,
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
        validations: [
          { field: 'success', operator: 'equals' as const, value: true, message: 'COD shipment should succeed' },
          { field: 'waybillNumber', operator: 'exists' as const, value: null, message: 'Should return waybill number' },
          { field: 'courierProvider', operator: 'equals' as const, value: 'SMSA', message: 'Should use SMSA courier' }
        ]
      }
    ],
    businessScenarios: [
      {
        id: 'SMSA-SCENARIO-001',
        name: 'SMSA Express Document Delivery',
        description: 'Express delivery of important business documents',
        businessValue: 'Ensures timely delivery of critical business documents',
        steps: [
          {
            action: 'Create Express Shipment',
            data: { priority: 'EXPRESS', serviceType: 'DOCUMENT' },
            expectedResponse: { success: true },
            validation: [
              { field: 'success', operator: 'equals' as const, value: true, message: 'Express shipment should be created' }
            ]
          },
          {
            action: 'Track Shipment',
            data: { waybillNumber: '{{waybillNumber}}' },
            expectedResponse: { success: true },
            validation: [
              { field: 'status', operator: 'exists' as const, value: null, message: 'Tracking status should be available' }
            ]
          }
        ],
        expectedOutcome: 'Document delivered within express timeframe'
      }
    ]
  },
  aramex: {
    validCredentials: {
      username: 'test@aramex.com',
      password: 'test-password',
      accountNumber: '20016',
      accountPin: '331421',
      accountEntity: 'AMM',
      accountCountryCode: 'JO'
    },
    invalidCredentials: {
      username: 'invalid@aramex.com',
      password: 'invalid-password',
      accountNumber: '00000',
      accountPin: '000000',
      accountEntity: 'XXX',
      accountCountryCode: 'XX'
    },
    testShipments: [
      {
        id: 'ARAMEX-B2B-001',
        name: 'Aramex International B2B Shipment',
        description: 'International express shipment for B2B trade',
        businessContext: 'Cross-border B2B trade between UAE and Saudi Arabia',
        data: {
          referenceNumber: 'ARAMEX-B2B-INTL-001',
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
            description: 'Electronics and accessories for B2B trade',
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
            tradeType: 'EXPORT',
            customsRequired: true
          }
        },
        expectedResult: 'success',
        validations: [
          { field: 'success', operator: 'equals' as const, value: true, message: 'International shipment should succeed' },
          { field: 'waybillNumber', operator: 'exists' as const, value: null, message: 'Should return waybill number' },
          { field: 'courierProvider', operator: 'equals' as const, value: 'ARAMEX', message: 'Should use ARAMEX courier' },
          { field: 'serviceType', operator: 'contains' as const, value: 'EXPRESS', message: 'Should be express service' }
        ]
      }
    ],
    businessScenarios: [
      {
        id: 'ARAMEX-SCENARIO-001',
        name: 'Aramex International Trade',
        description: 'International B2B trade shipment',
        businessValue: 'Enables cross-border B2B trade',
        steps: [
          {
            action: 'Create International Shipment',
            data: { origin: 'AE', destination: 'SA', serviceType: 'INTERNATIONAL' },
            expectedResponse: { success: true },
            validation: [
              { field: 'success', operator: 'equals' as const, value: true, message: 'International shipment should be created' }
            ]
          },
          {
            action: 'Generate Shipping Label',
            data: { waybillNumber: '{{waybillNumber}}' },
            expectedResponse: { success: true },
            validation: [
              { field: 'labelUrl', operator: 'exists' as const, value: null, message: 'Shipping label should be generated' }
            ]
          }
        ],
        expectedOutcome: 'International shipment processed successfully'
      }
    ]
  },
  integration: {
    crossCourierScenarios: [
      {
        id: 'CROSS-COURIER-001',
        name: 'Multi-Courier B2B Workflow',
        description: 'B2B workflow using multiple couriers based on shipment requirements',
        shipments: {
          smsa: {
            referenceNumber: 'CROSS-SMSA-001',
            sender: { name: 'Multi-Courier Sender', addressLine1: 'Riyadh Street', city: 'Riyadh', postalCode: '12345', country: 'SA', phone: '+966501111111' },
            recipient: { name: 'Multi-Courier Recipient', addressLine1: 'Jeddah Street', city: 'Jeddah', postalCode: '21432', country: 'SA', phone: '+966502222222' },
            package: { weight: 1.0, length: 30, width: 20, height: 10, description: 'Domestic Package' },
            priority: 'STANDARD'
          },
          aramex: {
            referenceNumber: 'CROSS-ARAMEX-001',
            sender: { name: 'Multi-Courier Sender', addressLine1: 'Dubai Street', city: 'Dubai', postalCode: '12345', country: 'AE', phone: '+971501111111' },
            recipient: { name: 'Multi-Courier Recipient', addressLine1: 'Riyadh Street', city: 'Riyadh', postalCode: '54321', country: 'SA', phone: '+966503333333' },
            package: { weight: 2.0, length: 40, width: 30, height: 15, description: 'International Package' },
            priority: 'EXPRESS'
          }
        },
        expectedResults: {
          smsa: { courierProvider: 'SMSA', serviceType: 'DOMESTIC_EXPRESS' },
          aramex: { courierProvider: 'ARAMEX', serviceType: 'INTERNATIONAL_EXPRESS' }
        }
      }
    ],
    businessWorkflows: [
      {
        id: 'WORKFLOW-001',
        name: 'Complete B2B Order Processing',
        description: 'End-to-end B2B order processing workflow',
        steps: [
          {
            action: 'Create Order',
            service: 'OrderService',
            data: { orderId: 'B2B-ORDER-001', customerId: 'B2B-CUSTOMER-001' },
            expectedResponse: { success: true }
          },
          {
            action: 'Generate Shipment',
            service: 'ShipmentService',
            data: { orderId: 'B2B-ORDER-001' },
            expectedResponse: { success: true }
          },
          {
            action: 'Print Label',
            service: 'LabelService',
            data: { waybillNumber: '{{waybillNumber}}' },
            expectedResponse: { success: true }
          },
          {
            action: 'Activate Tracking',
            service: 'TrackingService',
            data: { waybillNumber: '{{waybillNumber}}' },
            expectedResponse: { success: true }
          }
        ],
        expectedOutcome: 'Complete B2B order processed successfully'
      }
    ],
    errorScenarios: [
      {
        id: 'ERROR-001',
        name: 'Invalid Shipment Data',
        description: 'Test error handling for invalid shipment data',
        errorType: 'ValidationError',
        testData: {
          referenceNumber: '',
          sender: { name: '', addressLine1: '', city: '', country: '', phone: '' },
          recipient: { name: '', addressLine1: '', city: '', country: '', phone: '' },
          package: { weight: 0, length: 0, width: 0, height: 0, description: '' },
          priority: 'STANDARD'
        },
        expectedError: 'Validation failed',
        recoveryAction: 'Provide valid shipment data'
      },
      {
        id: 'ERROR-002',
        name: 'Duplicate Reference Number',
        description: 'Test error handling for duplicate reference numbers',
        errorType: 'DuplicateError',
        testData: {
          referenceNumber: 'DUPLICATE-REF-001',
          sender: { name: 'Test Sender', addressLine1: 'Test Address', city: 'Riyadh', postalCode: '12345', country: 'SA', phone: '+966501234567' },
          recipient: { name: 'Test Recipient', addressLine1: 'Test Address', city: 'Jeddah', postalCode: '21432', country: 'SA', phone: '+966502345678' },
          package: { weight: 1.0, length: 30, width: 20, height: 10, description: 'Test Package' },
          priority: 'STANDARD'
        },
        expectedError: 'Duplicate reference number',
        recoveryAction: 'Use unique reference number'
      }
    ]
  },
  performance: {
    loadTestScenarios: [
      {
        id: 'LOAD-001',
        name: 'Normal Load Test',
        concurrentUsers: 10,
        requestsPerUser: 5,
        duration: 300000, // 5 minutes
        expectedThroughput: 20,
        expectedResponseTime: 2000
      },
      {
        id: 'LOAD-002',
        name: 'Peak Load Test',
        concurrentUsers: 50,
        requestsPerUser: 10,
        duration: 600000, // 10 minutes
        expectedThroughput: 100,
        expectedResponseTime: 5000
      }
    ],
    stressTestScenarios: [
      {
        id: 'STRESS-001',
        name: 'High Concurrency Stress Test',
        maxConcurrentUsers: 100,
        rampUpTime: 60000, // 1 minute
        holdTime: 300000, // 5 minutes
        rampDownTime: 60000, // 1 minute
        expectedBehavior: 'System should remain stable and recover gracefully'
      }
    ],
    volumeTestScenarios: [
      {
        id: 'VOLUME-001',
        name: 'Large Data Volume Test',
        dataSize: 'large',
        numberOfRequests: 1000,
        expectedPerformance: 'System should handle large data volumes efficiently'
      }
    ]
  }
};
