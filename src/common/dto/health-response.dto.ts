import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for individual service health status
 */
export class ServiceHealthDto {
  @ApiProperty({
    description: 'Service name',
    example: 'database'
  })
  service: string;

  @ApiProperty({
    description: 'Service health status',
    example: 'healthy',
    enum: ['healthy', 'degraded', 'unhealthy']
  })
  status: string;

  @ApiProperty({
    description: 'Health status message',
    example: 'Database connection successful'
  })
  message: string;

  @ApiProperty({
    description: 'Last health check timestamp',
    example: '2024-01-15T10:30:00.000Z'
  })
  timestamp: string;

  @ApiPropertyOptional({
    description: 'Service response time in milliseconds',
    example: 15
  })
  responseTime?: number;

  @ApiPropertyOptional({
    description: 'Additional service details',
    type: 'object'
  })
  details?: any;
}

/**
 * DTO for overall health status response
 */
export class OverallHealthStatusDto {
  @ApiProperty({
    description: 'Overall health status',
    example: 'healthy',
    enum: ['healthy', 'degraded', 'unhealthy']
  })
  status: string;

  @ApiProperty({
    description: 'Health check timestamp',
    example: '2024-01-15T10:30:00.000Z'
  })
  timestamp: string;

  @ApiProperty({
    description: 'Application uptime in milliseconds',
    example: 3600000
  })
  uptime: number;

  @ApiProperty({
    description: 'Application version',
    example: 'v1'
  })
  version: string;

  @ApiProperty({
    description: 'Application environment',
    example: 'development'
  })
  environment: string;

  @ApiProperty({
    description: 'Individual service health statuses',
    type: [ServiceHealthDto]
  })
  services: ServiceHealthDto[];
}

/**
 * DTO for detailed health status response
 */
export class DetailedHealthStatusDto extends OverallHealthStatusDto {
  @ApiProperty({
    description: 'System memory usage information',
    type: 'object',
    properties: {
      used: { type: 'number', example: 52428800 },
      total: { type: 'number', example: 1073741824 },
      percentage: { type: 'number', example: 4.88 }
    }
  })
  memory: {
    used: number;
    total: number;
    percentage: number;
  };

  @ApiProperty({
    description: 'CPU usage information',
    type: 'object',
    properties: {
      usage: { type: 'number', example: 15.5 },
      loadAverage: { type: 'array', items: { type: 'number' }, example: [0.5, 0.3, 0.2] }
    }
  })
  cpu: {
    usage: number;
    loadAverage: number[];
  };

  @ApiProperty({
    description: 'Database connection details',
    type: 'object',
    properties: {
      host: { type: 'string', example: 'localhost' },
      port: { type: 'number', example: 5432 },
      database: { type: 'string', example: 'zidship_courier' },
      status: { type: 'string', example: 'connected' }
    }
  })
  database: {
    host: string;
    port: number;
    database: string;
    status: string;
  };
}

/**
 * DTO for readiness probe response
 */
export class ReadinessProbeDto {
  @ApiProperty({
    description: 'Readiness status',
    example: 'ready',
    enum: ['ready', 'not_ready']
  })
  status: string;

  @ApiProperty({
    description: 'Readiness check timestamp',
    example: '2024-01-15T10:30:00.000Z'
  })
  timestamp: string;

  @ApiProperty({
    description: 'Services that are ready',
    type: [String],
    example: ['database', 'rabbitmq']
  })
  readyServices: string[];

  @ApiPropertyOptional({
    description: 'Services that are not ready',
    type: [String],
    example: []
  })
  notReadyServices?: string[];
}

/**
 * DTO for liveness probe response
 */
export class LivenessProbeDto {
  @ApiProperty({
    description: 'Liveness status',
    example: 'alive',
    enum: ['alive', 'dead']
  })
  status: string;

  @ApiProperty({
    description: 'Liveness check timestamp',
    example: '2024-01-15T10:30:00.000Z'
  })
  timestamp: string;

  @ApiProperty({
    description: 'Application uptime in milliseconds',
    example: 3600000
  })
  uptime: number;
}
