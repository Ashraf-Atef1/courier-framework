import { Global, Module } from '@nestjs/common';
import { LoggerModule } from './logging/logger.module';
import { HealthModule } from './health/health.module';
import { UtilsModule } from './utils/utils.module';
import { RedisModule } from './modules/redis.module';

/**
 * Shared module that provides common utilities and services
 * This module is global and available throughout the application
 */
@Global()
@Module({
  imports: [
    LoggerModule,
    HealthModule,
    UtilsModule,
    RedisModule,
  ],
  exports: [
    LoggerModule,
    HealthModule,
    UtilsModule,
    RedisModule,
  ],
})
export class SharedModule {}
