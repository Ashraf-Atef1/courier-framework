import { Test, TestingModule } from '@nestjs/testing';
import { AramexCourierService } from './aramex-courier.service';
import { AramexSoapService } from './aramex-soap.service';
import { AramexMockService } from './aramex-mock.service';
import { HttpClientService } from '../../http/services/http-client.service';
import { CourierConfig, CreateShipmentRequest } from '../../common/interfaces/courier.interface';
import { CourierStatus, CourierProvider, ShipmentPriority } from '../../common/enums/courier-status.enum';

describe('AramexCourierService', () => {
  let service: AramexCourierService;
  let httpClient: HttpClientService;
  let aramexSoapService: AramexSoapService;
  let aramexMockService: AramexMockService;

  const mockHttpClient = {
    initialize: jest.fn(),
    post: jest.fn(),
    get: jest.fn(),
  };

  const mockAramexSoapService = {
    initialize: jest.fn(),
    createShipments: jest.fn(),
    printLabel: jest.fn(),
    createPickup: jest.fn(),
    cancelPickup: jest.fn(),
    reserveShipmentNumberRange: jest.fn(),
    getLastShipmentsNumbersRange: jest.fn(),
    scheduleDelivery: jest.fn(),
    isInitialized: jest.fn(),
  };

  const mockAramexMockService = {
    initialize: jest.fn(),
    createShipments: jest.fn(),
    printLabel: jest.fn(),
    createPickup: jest.fn(),
    cancelPickup: jest.fn(),
    reserveShipmentNumberRange: jest.fn(),
    getLastShipmentsNumbersRange: jest.fn(),
    scheduleDelivery: jest.fn(),
    isInitialized: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AramexCourierService,
        {
          provide: HttpClientService,
          useValue: mockHttpClient,
        },
        {
          provide: AramexSoapService,
          useValue: mockAramexSoapService,
        },
        {
          provide: AramexMockService,
          useValue: mockAramexMockService,
        },
      ],
    }).compile();

    service = module.get<AramexCourierService>(AramexCourierService);
    httpClient = module.get<HttpClientService>(HttpClientService);
    aramexSoapService = module.get<AramexSoapService>(AramexSoapService);
    aramexMockService = module.get<AramexMockService>(AramexMockService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getProviderName', () => {
    it('should return ARAMEX provider name', () => {
      expect(service.getProviderName()).toBe(CourierProvider.ARAMEX);
    });
  });

  describe('mapStatus', () => {
    it('should map Aramex statuses to unified statuses', () => {
      expect(service.mapStatus('PENDING')).toBe(CourierStatus.PENDING);
      expect(service.mapStatus('CREATED')).toBe(CourierStatus.CREATED);
      expect(service.mapStatus('COLLECTED')).toBe(CourierStatus.PICKED_UP);
      expect(service.mapStatus('DISPATCHED')).toBe(CourierStatus.IN_TRANSIT);
      expect(service.mapStatus('DELIVERED')).toBe(CourierStatus.DELIVERED);
      expect(service.mapStatus('CANCELLED')).toBe(CourierStatus.CANCELLED);
      expect(service.mapStatus('CUSTOMS_CLEARANCE')).toBe(CourierStatus.IN_TRANSIT);
    });

    it('should return EXCEPTION for unknown status', () => {
      expect(service.mapStatus('UNKNOWN_STATUS')).toBe(CourierStatus.EXCEPTION);
    });
  });

  describe('getSupportedFeatures', () => {
    it('should return supported features', () => {
      const features = service.getSupportedFeatures();
      expect(features).toContain('cancellation');
      expect(features).toContain('cod');
      expect(features).toContain('insurance');
      expect(features).toContain('signature_required');
      expect(features).toContain('saturday_delivery');
      expect(features).toContain('express');
      expect(features).toContain('overnight');
    });
  });

  describe('initialize', () => {
  it('should initialize courier with valid config', async () => {
    const config: CourierConfig = {
      apiKey: 'test-api-key',
      baseUrl: 'https://api.aramex.com',
      sandbox: true,
    };

    await service.initialize(config);

    expect(httpClient.initialize).toHaveBeenCalledWith({
      baseURL: 'https://api.aramex.com',
      timeout: 30000,
      retry: {
        maxAttempts: 3,
        baseDelay: 1000,
        maxDelay: 10000,
        backoffMultiplier: 2,
      },
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'ZidShip-Courier-Framework/1.0.0',
      },
    });
    expect(aramexMockService.initialize).toHaveBeenCalledWith(config);
  });

    it('should throw error for invalid config', async () => {
      const config: CourierConfig = {
        apiKey: '',
        baseUrl: 'https://api.aramex.com',
      };

      await expect(service.initialize(config)).rejects.toThrow('API key is required');
    });
  });

  describe('validateShipmentRequest', () => {
    const validRequest: CreateShipmentRequest = {
      referenceNumber: 'REF123',
      sender: {
        name: 'John Doe',
        company: 'Test Company',
        addressLine1: '123 Main St',
        city: 'Dubai',
        postalCode: '12345',
        country: 'AE',
        phone: '+971501234567',
      },
      recipient: {
        name: 'Jane Smith',
        company: 'Test Company',
        addressLine1: '456 Oak Ave',
        city: 'Riyadh',
        postalCode: '54321',
        country: 'SA',
        phone: '+966509876543',
      },
      package: {
        weight: 2.5,
        length: 30,
        width: 20,
        height: 10,
      },
      priority: ShipmentPriority.STANDARD,
    };

    beforeEach(async () => {
      await service.initialize({
        apiKey: 'test-api-key',
        baseUrl: 'https://api.aramex.com',
      });
    });

    it('should validate valid request', async () => {
      const result = await service.validateShipmentRequest(validRequest);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject overweight package', async () => {
      const request = {
        ...validRequest,
        package: { ...validRequest.package, weight: 55 },
      };

      const result = await service.validateShipmentRequest(request);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Aramex maximum weight is 50kg');
    });

    it('should reject oversized package', async () => {
      const request = {
        ...validRequest,
        package: { ...validRequest.package, length: 160 },
      };

      const result = await service.validateShipmentRequest(request);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Aramex maximum dimension is 150cm');
    });

    it('should reject high COD amount', async () => {
      const request = {
        ...validRequest,
        codAmount: 15000,
      };

      const result = await service.validateShipmentRequest(request);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Aramex maximum COD amount is 10000 USD');
    });

    it('should reject non-MENA addresses', async () => {
      const request = {
        ...validRequest,
        sender: { ...validRequest.sender, country: 'US' },
        recipient: { ...validRequest.recipient, country: 'US' },
      };

      const result = await service.validateShipmentRequest(request);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Aramex only supports shipments within MENA region');
    });

    it('should require company name', async () => {
      const request = {
        ...validRequest,
        sender: { ...validRequest.sender, company: undefined },
        recipient: { ...validRequest.recipient, company: undefined },
      };

      const result = await service.validateShipmentRequest(request);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Aramex requires company name for either sender or recipient');
    });
  });

  describe('createShipment', () => {
    const validRequest: CreateShipmentRequest = {
      referenceNumber: 'REF123',
      sender: {
        name: 'John Doe',
        company: 'Test Company',
        addressLine1: '123 Main St',
        city: 'Dubai',
        postalCode: '12345',
        country: 'AE',
        phone: '+971501234567',
      },
      recipient: {
        name: 'Jane Smith',
        company: 'Test Company',
        addressLine1: '456 Oak Ave',
        city: 'Riyadh',
        postalCode: '54321',
        country: 'SA',
        phone: '+966509876543',
      },
      package: {
        weight: 2.5,
        length: 30,
        width: 20,
        height: 10,
      },
      priority: ShipmentPriority.STANDARD,
    };

    beforeEach(async () => {
      await service.initialize({
        apiKey: 'test-api-key',
        baseUrl: 'https://api.aramex.com',
      });
    });

    it('should create shipment successfully', async () => {
      const mockResponse = [
        {
          CreateShipmentsResult: {
            HasErrors: false,
            ProcessedShipments: [
              {
                ID: 'ARAMEX123456789',
                ShipmentLabel: {
                  LabelURL: 'https://api.aramex.com/labels/ARAMEX123456789.pdf',
                  LabelFileContents: 'base64_pdf_data',
                },
              },
            ],
          },
        },
      ];

      mockAramexSoapService.createShipments.mockResolvedValue(mockResponse);

      const result = await service.createShipment(validRequest);

      expect(result.success).toBe(true);
      expect(result.waybillNumber).toBe('ARAMEX123456789');
      expect(result.trackingNumber).toBe('ARAMEX123456789');
      expect(result.courierProvider).toBe(CourierProvider.ARAMEX);
      expect(mockAramexSoapService.createShipments).toHaveBeenCalledWith(
        expect.objectContaining({
          referenceNumber: 'REF123',
          shipments: expect.arrayContaining([
            expect.objectContaining({
              Shipper: expect.objectContaining({
                Contact: expect.objectContaining({
                  PersonName: 'John Doe',
                }),
              }),
              Consignee: expect.objectContaining({
                Contact: expect.objectContaining({
                  PersonName: 'Jane Smith',
                }),
              }),
            }),
          ]),
        })
      );
    });

    it('should handle API errors', async () => {
      mockAramexSoapService.createShipments.mockRejectedValue(new Error('API Error'));

      await expect(service.createShipment(validRequest))
        .rejects.toThrow('Failed to create Aramex shipment: API Error');
    });
  });
});
