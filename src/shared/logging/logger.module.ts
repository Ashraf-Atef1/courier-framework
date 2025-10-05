import { Global, Module } from '@nestjs/common';
import { LoggerService } from './logger.service';

/**
 * Global logging module
 */
@Global()
@Module({
  providers: [LoggerService],
  exports: [LoggerService],
})
export class LoggerModule {}
