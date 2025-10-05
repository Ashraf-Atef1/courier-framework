export interface B2BTestConfig {
  baseUrl: string;
  timeout: number;
  retries: number;
  concurrency: number;
  testData: {
    smsa: SmsaTestData;
    aramex: AramexTestData;
    integration: IntegrationTestData;
  };
  monitoring: {
    enabled: boolean;
    reportPath: string;
    metrics: string[];
  };
  performance: {
    loadTestUsers: number;
    rampUpTime: number;
    testDuration: number;
  };
}

export interface SmsaTestData {
  validCredentials: {
    passKey: string;
    customerId: string;
  };
  testShipments: TestShipment[];
  invalidCredentials: {
    passKey: string;
    customerId: string;
  };
}

export interface AramexTestData {
  validCredentials: {
    username: string;
    password: string;
    accountNumber: string;
    accountPin: string;
    accountEntity: string;
    accountCountryCode: string;
  };
  testShipments: TestShipment[];
  invalidCredentials: {
    username: string;
    password: string;
    accountNumber: string;
  };
}

export interface IntegrationTestData {
  testScenarios: TestScenario[];
  businessRules: BusinessRule[];
  errorScenarios: ErrorScenario[];
}

export interface TestShipment {
  id: string;
  name: string;
  description: string;
  data: any;
  expectedResult: 'success' | 'failure' | 'warning';
  businessContext: string;
}

export interface TestScenario {
  id: string;
  name: string;
  description: string;
  steps: TestStep[];
  expectedOutcome: string;
  businessValue: string;
}

export interface TestStep {
  action: string;
  data: any;
  expectedResponse: any;
  validation: ValidationRule[];
}

export interface ValidationRule {
  field: string;
  operator: 'equals' | 'contains' | 'matches' | 'exists' | 'not_exists';
  value: any;
  message: string;
}

export interface BusinessRule {
  id: string;
  name: string;
  description: string;
  condition: string;
  action: string;
  priority: 'high' | 'medium' | 'low';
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

export const defaultB2BConfig: B2BTestConfig = {
  baseUrl: 'http://localhost:3000/api/v1',
  timeout: 30000,
  retries: 3,
  concurrency: 5,
  testData: {
    smsa: {
      validCredentials: {
        passKey: 'test-smsa-passkey',
        customerId: 'test-smsa-customer',
      },
      testShipments: [
        {
          id: 'SMSA-B2B-001',
          name: 'SMSA Domestic Express B2B Shipment',
          description: 'High-priority domestic express shipment for B2B client',
          data: {
            referenceNumber: 'SMSA-B2B-EXPRESS-001',
            sender: {
              name: 'Al-Rashid Trading Co.',
              addressLine1: 'King Fahd Road, Building 123',
              city: 'Riyadh',
              postalCode: '12345',
              country: 'SA',
              phone: '+966501234567',
              email: 'logistics@alrashid.com'
            },
            recipient: {
              name: 'Al-Mansouri Group',
              addressLine1: 'Prince Sultan Street, Office 456',
              city: 'Jeddah',
              postalCode: '21432',
              country: 'SA',
              phone: '+966502345678',
              email: 'receiving@almansouri.com'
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
            priority: 'EXPRESS'
          },
          expectedResult: 'success',
          businessContext: 'Urgent document delivery for corporate client'
        }
      ],
      invalidCredentials: {
        passKey: 'invalid-passkey',
        customerId: 'invalid-customer-id',
      },
    },
    aramex: {
      validCredentials: {
        username: 'test@aramex.com',
        password: 'test-password',
        accountNumber: '20016',
        accountPin: '331421',
        accountEntity: 'AMM',
        accountCountryCode: 'JO',
      },
      testShipments: [
        {
          id: 'ARAMEX-B2B-001',
          name: 'Aramex International B2B Shipment',
          description: 'International express shipment for B2B trade',
          data: {
            referenceNumber: 'ARAMEX-B2B-INTL-001',
            sender: {
              name: 'Dubai Trading LLC',
              addressLine1: 'Sheikh Zayed Road, Tower 1',
              city: 'Dubai',
              postalCode: '12345',
              country: 'AE',
              phone: '+971501234567',
              email: 'exports@dubaitrading.ae'
            },
            recipient: {
              name: 'Riyadh Enterprises',
              addressLine1: 'King Fahd Road, Building 456',
              city: 'Riyadh',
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
            priority: 'EXPRESS'
          },
          expectedResult: 'success',
          businessContext: 'Cross-border B2B trade between UAE and Saudi Arabia'
        }
      ],
      invalidCredentials: {
        username: 'invalid@aramex.com',
        password: 'invalid-password',
        accountNumber: '00000',
      },
    },
    integration: {
      testScenarios: [
        {
          id: 'INTEGRATION-SCENARIO-001',
          name: 'Complete B2B Workflow',
          description: 'End-to-end B2B shipment workflow',
          businessValue: 'Ensures complete B2B shipment processing from creation to delivery',
          steps: [
            {
              action: 'Create Shipment',
              data: { courier: 'auto' },
              expectedResponse: { success: true },
              validation: []
            }
          ],
          expectedOutcome: 'Complete B2B workflow success'
        }
      ],
      businessRules: [
        {
          id: 'RULE-001',
          name: 'Domestic Shipment Rule',
          description: 'Domestic shipments should use SMSA',
          condition: 'origin === destination && origin === "SA"',
          action: 'selectCourier("SMSA")',
          priority: 'high'
        }
      ],
      errorScenarios: [
        {
          id: 'ERROR-001',
          name: 'Invalid Data Error',
          description: 'Test error handling for invalid shipment data',
          errorType: 'ValidationError',
          testData: {
            referenceNumber: '',
            sender: { name: '', addressLine1: '', city: '', country: '', phone: '' },
            recipient: { name: '', addressLine1: '', city: '', country: '', phone: '' },
            package: { weight: 0, length: 0, width: 0, height: 0, description: '' }
          },
          expectedError: 'Validation failed',
          recoveryAction: 'Provide valid shipment data'
        }
      ],
    },
  },
  monitoring: {
    enabled: true,
    reportPath: './tests/b2b/reports',
    metrics: ['response_time', 'success_rate', 'error_rate', 'throughput'],
  },
  performance: {
    loadTestUsers: 10,
    rampUpTime: 30,
    testDuration: 300,
  },
};
