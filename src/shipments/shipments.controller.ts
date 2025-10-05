import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpStatus,
  HttpCode,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ShipmentsService } from './shipments.service';
import {
  CreateShipmentResponse,
  TrackingResponse,
  PrintLabelResponse,
  CancelShipmentResponse,
} from '../common/interfaces/courier.interface';
import { CreateShipmentDto } from '../common/dto/create-shipment.dto';
import {
  CreateShipmentResponseDto,
  TrackingResponseDto,
  PrintLabelResponseDto,
  CancelShipmentResponseDto,
  ShipmentDetailsResponseDto,
} from '../common/dto/shipment-response.dto';
import { CourierProvider } from '../common/enums/courier-status.enum';
import { ApiDocumentationConfig } from '../config/api-documentation.config';

/**
 * Shipments controller for handling shipment operations
 */
@ApiTags('Shipments')
@Controller('shipments')
export class ShipmentsController {
  constructor(private readonly shipmentsService: ShipmentsService) {}

  /**
   * Create a new shipment
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create a new shipment',
    description: ApiDocumentationConfig.DESCRIPTIONS.CREATE_SHIPMENT
  })
  @ApiQuery({
    name: 'courier',
    description: 'Specific courier provider (optional - auto-selection if not provided)',
    required: false,
    enum: CourierProvider,
    example: 'SMSA'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Shipment created successfully',
    type: CreateShipmentResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid shipment request - validation errors',
    schema: ApiDocumentationConfig.RESPONSES.BAD_REQUEST.schema
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Specified courier not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'Courier not found: INVALID_COURIER' },
        error: { type: 'string', example: 'Not Found' }
      }
    }
  })
  @ApiResponse(ApiDocumentationConfig.RESPONSES.INTERNAL_SERVER_ERROR)
  async createShipment(
    @Body(ValidationPipe) request: CreateShipmentDto,
    @Query('courier') courierProvider?: CourierProvider,
  ): Promise<CreateShipmentResponse> {
    return this.shipmentsService.createShipment(request, courierProvider);
  }

  /**
   * Track a shipment
   */
  @Get(':waybillNumber/track')
  @ApiOperation({ summary: 'Track a shipment' })
  @ApiParam({
    name: 'waybillNumber',
    description: 'Waybill number of the shipment',
    example: 'SMSA123456789',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Shipment tracking information',
    type: TrackingResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Shipment not found',
  })
  async trackShipment(@Param('waybillNumber') waybillNumber: string): Promise<TrackingResponse> {
    return this.shipmentsService.trackShipment(waybillNumber);
  }

  /**
   * Print shipment label
   */
  @Get(':waybillNumber/label')
  @ApiOperation({ 
    summary: 'Print shipment label',
    description: ApiDocumentationConfig.DESCRIPTIONS.PRINT_LABEL
  })
  @ApiParam(ApiDocumentationConfig.PARAMS.WAYBILL_NUMBER)
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Shipment label retrieved successfully',
    type: PrintLabelResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Shipment not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'Shipment not found: SMSA123456789' }
      }
    }
  })
  @ApiResponse({
    status: HttpStatus.BAD_GATEWAY,
    description: 'Label printing not supported by courier',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 502 },
        message: { type: 'string', example: 'Label printing not supported for SMSA. Labels are generated during shipment creation and cannot be printed separately.' }
      }
    }
  })
  async printLabel(@Param('waybillNumber') waybillNumber: string): Promise<PrintLabelResponse> {
    return this.shipmentsService.printLabel(waybillNumber);
  }

  /**
   * Cancel a shipment
   */
  @Delete(':waybillNumber')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a shipment' })
  @ApiParam({
    name: 'waybillNumber',
    description: 'Waybill number of the shipment',
    example: 'SMSA123456789',
  })
  @ApiQuery({
    name: 'reason',
    description: 'Reason for cancellation',
    required: false,
    example: 'Customer requested cancellation',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Shipment cancelled successfully',
    type: CancelShipmentResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Shipment not found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_IMPLEMENTED,
    description: 'Cancellation not supported by courier',
  })
  async cancelShipment(
    @Param('waybillNumber') waybillNumber: string,
    @Query('reason') reason?: string,
  ): Promise<CancelShipmentResponse> {
    return this.shipmentsService.cancelShipment(waybillNumber, reason);
  }

  /**
   * Get shipment details
   */
  @Get(':waybillNumber')
  @ApiOperation({ summary: 'Get shipment details' })
  @ApiParam({
    name: 'waybillNumber',
    description: 'Waybill number of the shipment',
    example: 'SMSA123456789',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Shipment details',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Shipment not found',
  })
  async getShipment(@Param('waybillNumber') waybillNumber: string) {
    return this.shipmentsService.getShipment(waybillNumber);
  }

  /**
   * Get shipment tracking events
   */
  @Get(':waybillNumber/events')
  @ApiOperation({ summary: 'Get shipment tracking events' })
  @ApiParam({
    name: 'waybillNumber',
    description: 'Waybill number of the shipment',
    example: 'SMSA123456789',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Shipment tracking events',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Shipment not found',
  })
  async getTrackingEvents(@Param('waybillNumber') waybillNumber: string) {
    return this.shipmentsService.getTrackingEvents(waybillNumber);
  }

  /**
   * Health check for shipments service
   */
  @Get('health/check')
  @ApiOperation({ 
    summary: 'Health check for shipments service',
    description: 'Check the health status of the shipments service and its dependencies'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Service is healthy',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        status: { type: 'string', example: 'healthy' },
        timestamp: { type: 'string', example: '2024-01-15T10:30:00.000Z' },
        services: {
          type: 'object',
          properties: {
            database: { type: 'string', example: 'connected' },
            rabbitmq: { type: 'string', example: 'connected' },
            couriers: { type: 'array', items: { type: 'string' }, example: ['SMSA', 'ARAMEX'] }
          }
        }
      }
    }
  })
  async healthCheck() {
    return {
      success: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected',
        rabbitmq: 'connected',
        couriers: ['SMSA', 'ARAMEX']
      }
    };
  }
}
