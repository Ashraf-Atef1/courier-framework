import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShipmentsService } from './shipments.service';
import { CourierManagerService } from '../couriers/services/courier-manager.service';
import { ShipmentEntity } from '../database/entities/shipment.entity';
import { TrackingEventEntity } from '../database/entities/tracking-event.entity';
import { CreateShipmentRequest, CreateShipmentResponse, TrackingResponse } from '../common/interfaces/courier.interface';
import { CourierStatus, CourierProvider, ShipmentPriority } from '../common/enums/courier-status.enum';

describe('ShipmentsService', () => {
  let service: ShipmentsService;
  let shipmentRepository: Repository<ShipmentEntity>;
  let trackingEventRepository: Repository<TrackingEventEntity>;
  let courierManager: CourierManagerService;

  const mockShipmentRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  const mockTrackingEventRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
  };

  const mockCourierManager = {
    getBestCourier: jest.fn(),
    executeCourierOperation: jest.fn(),
    supportsFeature: jest.fn(),
    getAvailableProviders: jest.fn().mockReturnValue(['SMSA', 'ARAMEX']),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShipmentsService,
        {
          provide: getRepositoryToken(ShipmentEntity),
          useValue: mockShipmentRepository,
        },
        {
          provide: getRepositoryToken(TrackingEventEntity),
          useValue: mockTrackingEventRepository,
        },
        {
          provide: CourierManagerService,
          useValue: mockCourierManager,
        },
      ],
    }).compile();

    service = module.get<ShipmentsService>(ShipmentsService);
    shipmentRepository = module.get<Repository<ShipmentEntity>>(getRepositoryToken(ShipmentEntity));
    trackingEventRepository = module.get<Repository<TrackingEventEntity>>(getRepositoryToken(TrackingEventEntity));
    courierManager = module.get<CourierManagerService>(CourierManagerService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createShipment', () => {
    const mockCreateShipmentRequest: CreateShipmentRequest = {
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
        description: 'Test package',
      },
      priority: ShipmentPriority.STANDARD,
    };

    const mockCreateShipmentResponse: CreateShipmentResponse = {
      success: true,
      waybillNumber: 'SMSA123456789',
      trackingNumber: 'SMSA123456789',
      referenceNumber: 'REF123',
      courierProvider: CourierProvider.SMSA,
      serviceType: 'DOMESTIC_EXPRESS',
      estimatedDeliveryDate: new Date('2024-01-15'),
      cost: 25.50,
      currency: 'SAR',
    };

    it('should create a shipment successfully', async () => {
      // Arrange
      mockCourierManager.getBestCourier.mockReturnValue(CourierProvider.SMSA);
      mockCourierManager.executeCourierOperation.mockResolvedValue(mockCreateShipmentResponse);
      mockShipmentRepository.create.mockReturnValue({ 
        id: 'shipment-id',
        waybillNumber: 'SMSA123456789',
        trackingNumber: 'SMSA123456789'
      });
      mockShipmentRepository.save.mockResolvedValue({ 
        id: 'shipment-id',
        waybillNumber: 'SMSA123456789',
        trackingNumber: 'SMSA123456789'
      });
      mockTrackingEventRepository.create.mockReturnValue({ id: 'event-id' });
      mockTrackingEventRepository.save.mockResolvedValue({ id: 'event-id' });

      // Act
      const result = await service.createShipment(mockCreateShipmentRequest);

      // Assert
      expect(result).toEqual({
        ...mockCreateShipmentResponse,
        waybillNumber: 'SMSA123456789',
        trackingNumber: 'SMSA123456789',
      });
      expect(mockCourierManager.getBestCourier).toHaveBeenCalledWith({
        origin: 'SA',
        destination: 'SA',
        weight: 2.5,
        priority: ShipmentPriority.STANDARD,
      });
      expect(mockCourierManager.executeCourierOperation).toHaveBeenCalled();
      expect(mockShipmentRepository.create).toHaveBeenCalled();
      expect(mockShipmentRepository.save).toHaveBeenCalled();
    });

    it('should throw error when no suitable courier found', async () => {
      // Arrange
      mockCourierManager.getBestCourier.mockReturnValue(null);

      // Act & Assert
      await expect(service.createShipment(mockCreateShipmentRequest))
        .rejects.toThrow('No suitable courier found for shipment criteria');
    });
  });

  describe('trackShipment', () => {
    const mockTrackingResponse: TrackingResponse = {
      success: true,
      waybillNumber: 'SMSA123456789',
      trackingNumber: 'SMSA123456789',
      status: CourierStatus.IN_TRANSIT,
      statusDescription: 'Package is in transit',
      lastUpdated: new Date(),
      events: [
        {
          timestamp: new Date(),
          status: CourierStatus.CREATED,
          description: 'Shipment created',
        },
        {
          timestamp: new Date(),
          status: CourierStatus.IN_TRANSIT,
          description: 'Package is in transit',
        },
      ],
    };

    it('should track a shipment successfully', async () => {
      // Arrange
      const mockShipment = {
        id: 'shipment-id',
        waybillNumber: 'SMSA123456789',
        courierProvider: CourierProvider.SMSA,
      };
      mockShipmentRepository.findOne.mockResolvedValue(mockShipment);
      mockCourierManager.executeCourierOperation.mockResolvedValue(mockTrackingResponse);
      mockShipmentRepository.update.mockResolvedValue({ affected: 1 });
      mockTrackingEventRepository.create.mockReturnValue({ id: 'event-id' });
      mockTrackingEventRepository.save.mockResolvedValue({ id: 'event-id' });

      // Act
      const result = await service.trackShipment('SMSA123456789');

      // Assert
      expect(result).toEqual(mockTrackingResponse);
      expect(mockShipmentRepository.findOne).toHaveBeenCalledWith({
        where: { waybillNumber: 'SMSA123456789' },
      });
      expect(mockCourierManager.executeCourierOperation).toHaveBeenCalled();
    });

    it('should throw error when shipment not found', async () => {
      // Arrange
      mockShipmentRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.trackShipment('INVALID123'))
        .rejects.toThrow('Shipment not found: INVALID123');
    });
  });

  describe('printLabel', () => {
    it('should print label successfully', async () => {
      // Arrange
      const mockShipment = {
        id: 'shipment-id',
        waybillNumber: 'SMSA123456789',
        courierProvider: CourierProvider.SMSA,
      };
      const mockLabelResponse = {
        success: true,
        waybillNumber: 'SMSA123456789',
        labelUrl: 'https://example.com/label.pdf',
      };
      
      mockShipmentRepository.findOne.mockResolvedValue(mockShipment);
      mockCourierManager.executeCourierOperation.mockResolvedValue(mockLabelResponse);
      mockShipmentRepository.update.mockResolvedValue({ affected: 1 });

      // Act
      const result = await service.printLabel('SMSA123456789');

      // Assert
      expect(result).toEqual(mockLabelResponse);
      expect(mockShipmentRepository.findOne).toHaveBeenCalledWith({
        where: { waybillNumber: 'SMSA123456789' },
      });
      expect(mockCourierManager.executeCourierOperation).toHaveBeenCalled();
    });
  });

  describe('cancelShipment', () => {
    it('should cancel shipment successfully', async () => {
      // Arrange
      const mockShipment = {
        id: 'shipment-id',
        waybillNumber: 'SMSA123456789',
        courierProvider: CourierProvider.SMSA,
      };
      const mockCancelResponse = {
        success: true,
        waybillNumber: 'SMSA123456789',
        cancellationId: 'CANCEL123',
      };
      
      mockShipmentRepository.findOne.mockResolvedValue(mockShipment);
      mockCourierManager.supportsFeature.mockReturnValue(true);
      mockCourierManager.executeCourierOperation.mockResolvedValue(mockCancelResponse);
      mockShipmentRepository.update.mockResolvedValue({ affected: 1 });

      // Act
      const result = await service.cancelShipment('SMSA123456789', 'Customer request');

      // Assert
      expect(result).toEqual(mockCancelResponse);
      expect(mockCourierManager.supportsFeature).toHaveBeenCalledWith(CourierProvider.SMSA, 'cancellation');
    });

    it('should throw error when cancellation not supported', async () => {
      // Arrange
      const mockShipment = {
        id: 'shipment-id',
        waybillNumber: 'SMSA123456789',
        courierProvider: CourierProvider.SMSA,
      };
      
      mockShipmentRepository.findOne.mockResolvedValue(mockShipment);
      mockCourierManager.supportsFeature.mockReturnValue(false);

      // Act & Assert
      await expect(service.cancelShipment('SMSA123456789'))
        .rejects.toThrow('Cancellation not supported by SMSA');
    });
  });
});
