import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { APP_CONSTANTS } from '../constants/app.constants';
import { RedisService } from '../services/redis.service';

export interface HealthCheckResult {
  service: string;
  status: 'healthy' | 'unhealthy' | 'degraded';
  message: string;
  timestamp: string;
  responseTime?: number;
  details?: any;
}

export interface OverallHealthStatus {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  uptime: number;
  version: string;
  environment: string;
  services: HealthCheckResult[];
}

/**
 * Health check service for monitoring system status
 */
@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);
  private readonly startTime = Date.now();

  constructor(
    private readonly dataSource: DataSource,
    private readonly redisService: RedisService,
  ) {}

  /**
   * Get overall health status
   */
  async getHealthStatus(): Promise<OverallHealthStatus> {
    const services = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
    ]);

    const unhealthyServices = services.filter(service => service.status === 'unhealthy');
    const degradedServices = services.filter(service => service.status === 'degraded');

    let overallStatus: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';
    if (unhealthyServices.length > 0) {
      overallStatus = 'unhealthy';
    } else if (degradedServices.length > 0) {
      overallStatus = 'degraded';
    }

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: Date.now() - this.startTime,
      version: APP_CONSTANTS.API_VERSION,
      environment: process.env.NODE_ENV || 'development',
      services,
    };
  }

  /**
   * Check database health
   */
  private async checkDatabase(): Promise<HealthCheckResult> {
    const startTime = Date.now();
    
    try {
      await this.dataSource.query('SELECT 1');
      const responseTime = Date.now() - startTime;
      
      return {
        service: 'database',
        status: 'healthy',
        message: 'Database connection successful',
        timestamp: new Date().toISOString(),
        responseTime,
        details: {
          type: 'postgresql',
          host: (this.dataSource.options as any).host,
          port: (this.dataSource.options as any).port,
          database: (this.dataSource.options as any).database,
        },
      };
    } catch (error) {
      this.logger.error('Database health check failed', error.stack);
      
      return {
        service: 'database',
        status: 'unhealthy',
        message: `Database connection failed: ${error.message}`,
        timestamp: new Date().toISOString(),
        details: { error: error.message },
      };
    }
  }

  /**
   * Check Redis health
   */
  private async checkRedis(): Promise<HealthCheckResult> {
    const startTime = Date.now();
    
    try {
      const isHealthy = await this.redisService.isHealthy();
      const responseTime = Date.now() - startTime;
      
      if (isHealthy) {
        return {
          service: 'redis',
          status: 'healthy',
          message: 'Redis connection successful',
          timestamp: new Date().toISOString(),
          responseTime,
          details: {
            type: 'redis',
            connected: true,
          },
        };
      } else {
        return {
          service: 'redis',
          status: 'unhealthy',
          message: 'Redis connection failed',
          timestamp: new Date().toISOString(),
          responseTime,
          details: {
            type: 'redis',
            connected: false,
          },
        };
      }
    } catch (error) {
      this.logger.error('Redis health check failed', error.stack);
      
      return {
        service: 'redis',
        status: 'unhealthy',
        message: `Redis connection failed: ${error.message}`,
        timestamp: new Date().toISOString(),
        details: { error: error.message },
      };
    }
  }

  /**
   * Get detailed health information
   */
  async getDetailedHealth(): Promise<any> {
    const healthStatus = await this.getHealthStatus();
    
    return {
      ...healthStatus,
      system: {
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch,
        memory: process.memoryUsage(),
        cpuUsage: process.cpuUsage(),
      },
      configuration: {
        environment: process.env.NODE_ENV,
        port: process.env.PORT,
        database: {
          host: (this.dataSource.options as any).host,
          port: (this.dataSource.options as any).port,
          database: (this.dataSource.options as any).database,
        },
      },
    };
  }
}
