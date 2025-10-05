import { Controller, Get, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthService, OverallHealthStatus } from './health.service';
import { ApiDocumentationConfig } from '../../config/api-documentation.config';
import { 
  OverallHealthStatusDto, 
  DetailedHealthStatusDto, 
  ReadinessProbeDto, 
  LivenessProbeDto 
} from '../../common/dto/health-response.dto';

/**
 * Health check controller
 */
@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  /**
   * Basic health check
   */
  @Get()
  @ApiOperation({ 
    summary: 'Basic health check',
    description: 'Returns basic health status of the application'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Health status retrieved successfully',
    type: OverallHealthStatusDto
  })
  async getHealth(): Promise<OverallHealthStatusDto> {
    return this.healthService.getHealthStatus();
  }

  /**
   * Detailed health check
   */
  @Get('detailed')
  @ApiOperation({ 
    summary: 'Detailed health check',
    description: 'Returns detailed health information including system metrics'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Detailed health status retrieved successfully',
    type: DetailedHealthStatusDto
  })
  async getDetailedHealth(): Promise<DetailedHealthStatusDto> {
    return this.healthService.getDetailedHealth();
  }

  /**
   * Readiness probe
   */
  @Get('ready')
  @ApiOperation({ 
    summary: 'Readiness probe',
    description: 'Kubernetes readiness probe endpoint'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Application is ready to serve traffic',
    type: ReadinessProbeDto
  })
  @ApiResponse({
    status: HttpStatus.SERVICE_UNAVAILABLE,
    description: 'Application is not ready to serve traffic'
  })
  async getReadiness(): Promise<ReadinessProbeDto> {
    const health = await this.healthService.getHealthStatus();
    
    if (health.status === 'healthy') {
      return {
        status: 'ready',
        timestamp: new Date().toISOString(),
        readyServices: health.services.map(s => s.service),
        notReadyServices: [],
      };
    }
    
    throw new Error('Application not ready');
  }

  /**
   * Liveness probe
   */
  @Get('live')
  @ApiOperation({ 
    summary: 'Liveness probe',
    description: 'Kubernetes liveness probe endpoint'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Application is alive',
    type: LivenessProbeDto
  })
  async getLiveness(): Promise<LivenessProbeDto> {
    const health = await this.healthService.getHealthStatus();
    
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
      uptime: health.uptime,
    };
  }
}
