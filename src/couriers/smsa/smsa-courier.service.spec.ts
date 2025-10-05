import { Test, TestingModule } from '@nestjs/testing';
import { SmsaCourierService } from './smsa-courier.service';
import { SmsaSoapService } from './smsa-soap.service';
import { SmsaMockService } from './smsa-mock.service';
import { HttpClientService } from '../../http/services/http-client.service';
import { CourierConfig, CreateShipmentRequest } from '../../common/interfaces/courier.interface';
import { CourierStatus, CourierProvider, ShipmentPriority } from '../../common/enums/courier-status.enum';

describe('SmsaCourierService', () => {
  let service: SmsaCourierService;
  let httpClient: HttpClientService;
  let smsaSoapService: SmsaSoapService;
  let smsaMockService: SmsaMockService;

  const mockHttpClient = {
    initialize: jest.fn(),
    post: jest.fn(),
    get: jest.fn(),
  };

  const mockSmsaSoapService = {
    initialize: jest.fn(),
    addShip: jest.fn(),
    addShipPDF: jest.fn(),
    getStatus: jest.fn(),
    getTracking: jest.fn(),
    cancelShipment: jest.fn(),
    getShipCharges: jest.fn(),
    isInitialized: jest.fn(),
  };

  const mockSmsaMockService = {
    initialize: jest.fn(),
    addShipPDF: jest.fn(),
    getTracking: jest.fn(),
    cancelShipment: jest.fn(),
    isInitialized: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SmsaCourierService,
        {
          provide: HttpClientService,
          useValue: mockHttpClient,
        },
        {
          provide: SmsaSoapService,
          useValue: mockSmsaSoapService,
        },
        {
          provide: SmsaMockService,
          useValue: mockSmsaMockService,
        },
      ],
    }).compile();

    service = module.get<SmsaCourierService>(SmsaCourierService);
    httpClient = module.get<HttpClientService>(HttpClientService);
    smsaSoapService = module.get<SmsaSoapService>(SmsaSoapService);
    smsaMockService = module.get<SmsaMockService>(SmsaMockService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getProviderName', () => {
    it('should return SMSA provider name', () => {
      expect(service.getProviderName()).toBe(CourierProvider.SMSA);
    });
  });

  describe('mapStatus', () => {
    it('should map SMSA statuses to unified statuses', () => {
      expect(service.mapStatus('PENDING')).toBe(CourierStatus.PENDING);
      expect(service.mapStatus('CREATED')).toBe(CourierStatus.CREATED);
      expect(service.mapStatus('PICKED_UP')).toBe(CourierStatus.PICKED_UP);
      expect(service.mapStatus('IN_TRANSIT')).toBe(CourierStatus.IN_TRANSIT);
      expect(service.mapStatus('DELIVERED')).toBe(CourierStatus.DELIVERED);
      expect(service.mapStatus('CANCELLED')).toBe(CourierStatus.CANCELLED);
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
    });
  });

  describe('initialize', () => {
    it('should initialize courier with valid config', async () => {
      const config: CourierConfig = {
        apiKey: 'test-api-key',
        baseUrl: 'https://api.smsa.com',
        sandbox: true,
      };

      await service.initialize(config);

      expect(httpClient.initialize).toHaveBeenCalledWith({
        baseURL: 'https://api.smsa.com',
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
      expect(smsaMockService.initialize).toHaveBeenCalledWith(config);
    });

    it('should throw error for invalid config', async () => {
      const config: CourierConfig = {
        apiKey: '',
        baseUrl: 'https://api.smsa.com',
      };

      await expect(service.initialize(config)).rejects.toThrow('API key is required');
    });
  });

  describe('validateShipmentRequest', () => {
    const validRequest: CreateShipmentRequest = {
      referenceNumber: 'REF123',
      sender: {
        name: 'John Doe',
        addressLine1: '123 Main St',
        city: 'Riyadh',
        postalCode: '12345',
        country: 'SA',
        phone: '+966501234567',
      },
      recipient: {
        name: 'Jane Smith',
        addressLine1: '456 Oak Ave',
        city: 'Jeddah',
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
        baseUrl: 'https://api.smsa.com',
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
        package: { ...validRequest.package, weight: 35 },
      };

      const result = await service.validateShipmentRequest(request);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('SMSA maximum weight is 30kg');
    });

    it('should reject oversized package', async () => {
      const request = {
        ...validRequest,
        package: { ...validRequest.package, length: 130 },
      };

      const result = await service.validateShipmentRequest(request);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('SMSA maximum dimension is 120cm');
    });

    it('should reject high COD amount', async () => {
      const request = {
        ...validRequest,
        codAmount: 6000,
      };

      const result = await service.validateShipmentRequest(request);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('SMSA maximum COD amount is 5000 SAR');
    });

    it('should reject non-Saudi addresses', async () => {
      const request = {
        ...validRequest,
        sender: { ...validRequest.sender, country: 'US' },
        recipient: { ...validRequest.recipient, country: 'US' },
      };

      const result = await service.validateShipmentRequest(request);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('SMSA only supports shipments within Saudi Arabia');
    });
  });

  describe('createShipment', () => {
    const validRequest: CreateShipmentRequest = {
      referenceNumber: 'REF123',
      sender: {
        name: 'John Doe',
        addressLine1: '123 Main St',
        city: 'Riyadh',
        postalCode: '12345',
        country: 'SA',
        phone: '+966501234567',
      },
      recipient: {
        name: 'Jane Smith',
        addressLine1: '456 Oak Ave',
        city: 'Jeddah',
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
        baseUrl: 'https://api.smsa.com',
      });
    });

    it('should create shipment successfully', async () => {
      const mockResponse = [
        {
          addShipPDFResult: {
            success: true,
            awbNo: 'SMSA123456789',
            cost: 25.50,
            labelData: 'base64_pdf_data',
          },
        },
      ];

      mockSmsaSoapService.addShipPDF.mockResolvedValue(mockResponse);

      const result = await service.createShipment(validRequest);

      expect(result.success).toBe(true);
      expect(result.waybillNumber).toBe('SMSA123456789');
      expect(result.trackingNumber).toBe('SMSA123456789');
      expect(result.courierProvider).toBe(CourierProvider.SMSA);
      expect(mockSmsaSoapService.addShipPDF).toHaveBeenCalledWith(
        expect.objectContaining({
          referenceNumber: 'REF123',
          sender: expect.objectContaining({
            name: 'John Doe',
            country: 'SA',
          }),
          recipient: expect.objectContaining({
            name: 'Jane Smith',
            country: 'SA',
          }),
        })
      );
    });

    it('should handle API errors', async () => {
      mockSmsaSoapService.addShipPDF.mockRejectedValue(new Error('API Error'));

      await expect(service.createShipment(validRequest))
        .rejects.toThrow('Failed to create SMSA shipment: API Error');
    });
  });

  describe('trackShipment', () => {
    beforeEach(async () => {
      await service.initialize({
        apiKey: 'test-api-key',
        baseUrl: 'https://api.smsa.com',
      });
    });

    it('should track shipment successfully', async () => {
      const mockResponse = [
        {
          getTrackingResult: {
            success: true,
            awbNo: 'SMSA123456789',
            currentStatus: 'IN_TRANSIT',
            statusDescription: 'Package is in transit',
            lastUpdated: '2024-01-10T10:00:00Z',
            trackingEvents: [
              {
                date: '2024-01-10T09:00:00Z',
                status: 'CREATED',
                description: 'Shipment created',
              },
              {
                date: '2024-01-10T10:00:00Z',
                status: 'IN_TRANSIT',
                description: 'Package is in transit',
              },
            ],
          },
        },
      ];

      mockSmsaSoapService.getTracking.mockResolvedValue(mockResponse);

      const result = await service.trackShipment('SMSA123456789');

      expect(result.success).toBe(true);
      expect(result.waybillNumber).toBe('SMSA123456789');
      expect(result.status).toBe(CourierStatus.IN_TRANSIT);
      expect(result.events).toHaveLength(2);
      expect(mockSmsaSoapService.getTracking).toHaveBeenCalledWith('SMSA123456789');
    });
  });

  describe('printLabel', () => {
    beforeEach(async () => {
      await service.initialize({
        apiKey: 'test-api-key',
        baseUrl: 'https://api.smsa.com',
      });
    });

    it('should throw error for label printing', async () => {
      await expect(service.printLabel('SMSA123456789'))
        .rejects.toThrow('SMSA labels are only available during shipment creation. Use addShipPDF method.');
    });
  });

  describe('cancelShipment', () => {
    beforeEach(async () => {
      await service.initialize({
        apiKey: 'test-api-key',
        baseUrl: 'https://api.smsa.com',
      });
    });

    it('should cancel shipment successfully', async () => {
      const mockResponse = [
        {
          cancelShipmentResult: {
            success: true,
            cancellationId: 'CANCEL123',
            refundAmount: 25.50,
          },
        },
      ];

      mockSmsaSoapService.cancelShipment.mockResolvedValue(mockResponse);

      const result = await service.cancelShipment('SMSA123456789', 'Customer request');

      expect(result.success).toBe(true);
      expect(result.waybillNumber).toBe('SMSA123456789');
      expect(result.cancellationId).toBe('CANCEL123');
      expect(mockSmsaSoapService.cancelShipment).toHaveBeenCalledWith('SMSA123456789', 'Customer request');
    });
  });
});
