import { Controller, Get, Post, Body, Param, HttpStatus, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { CourierManagerService } from './services/courier-manager.service';
import { CourierConfig } from '../common/interfaces/courier.interface';
import { CourierProvider } from '../common/enums/courier-status.enum';
import { ApiDocumentationConfig } from '../config/api-documentation.config';
import { 
  GetCourierCapabilitiesDto, 
  GetCouriersByFeatureDto, 
  CourierSelectionCriteriaDto
} from '../common/dto/courier-request.dto';
import { 
  AvailableCouriersResponseDto, 
  CourierCapabilitiesResponseDto, 
  CouriersByFeatureResponseDto, 
  BestCourierResponseDto, 
  CourierHealthCheckResponseDto
} from '../common/dto/courier-response.dto';

/**
 * Couriers controller for managing courier integrations
 */
@ApiTags('Couriers')
@Controller('couriers')
export class CouriersController {
  constructor(private readonly courierManager: CourierManagerService) {}

  /**
   * Get all available courier providers
   */
  @Get()
  @ApiOperation({ summary: 'Get all available courier providers' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of available courier providers',
    type: AvailableCouriersResponseDto
  })
  async getAvailableCouriers(): Promise<AvailableCouriersResponseDto> {
    const providers = this.courierManager.getAvailableProviders();
    const couriers = providers.map(provider => 
      this.courierManager.getCourierCapabilities(provider)
    );
    
    return {
      success: true,
      data: couriers,
      count: couriers.length,
    };
  }

  /**
   * Get courier capabilities
   */
  @Get(':provider')
  @ApiOperation({ summary: 'Get courier capabilities' })
  @ApiParam({
    name: 'provider',
    description: 'Courier provider name',
    enum: CourierProvider,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Courier capabilities',
    type: CourierCapabilitiesResponseDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Courier not found',
  })
  async getCourierCapabilities(@Param() params: GetCourierCapabilitiesDto): Promise<CourierCapabilitiesResponseDto> {
    const capabilities = this.courierManager.getCourierCapabilities(params.provider);
    
    return {
      success: true,
      data: capabilities,
    };
  }

  /**
   * Get couriers by feature
   */
  @Get('feature/:feature')
  @ApiOperation({ summary: 'Get couriers that support a specific feature' })
  @ApiParam({
    name: 'feature',
    description: 'Feature name',
    example: 'cancellation',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of couriers supporting the feature',
    type: CouriersByFeatureResponseDto
  })
  async getCouriersByFeature(@Param() params: GetCouriersByFeatureDto): Promise<CouriersByFeatureResponseDto> {
    const providers = this.courierManager.getCouriersByFeature(params.feature);
    
    return {
      success: true,
      data: {
        feature: params.feature,
        providers,
        count: providers.length,
      },
    };
  }

  /**
   * Get best courier for shipment
   */
  @Post('best')
  @ApiOperation({ 
    summary: 'Get best courier for shipment criteria',
    description: ApiDocumentationConfig.DESCRIPTIONS.GET_BEST_COURIER
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Best courier selected successfully',
    type: BestCourierResponseDto
  })
  @ApiResponse(ApiDocumentationConfig.RESPONSES.BAD_REQUEST)
  async getBestCourier(@Body(ValidationPipe) criteria: CourierSelectionCriteriaDto): Promise<BestCourierResponseDto> {
    const bestCourier = this.courierManager.getBestCourier(criteria);
    
    return {
      success: true,
      data: {
        courier: bestCourier,
        criteria,
      },
    };
  }

  /**
   * Health check for all couriers
   */
  @Get('health/check')
  @ApiOperation({ summary: 'Health check for all couriers' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Health status of all couriers',
    type: CourierHealthCheckResponseDto
  })
  async healthCheck(): Promise<CourierHealthCheckResponseDto> {
    const healthStatus = await this.courierManager.healthCheck();
    
    return {
      success: true,
      data: healthStatus,
      timestamp: new Date().toISOString(),
    };
  }

}
