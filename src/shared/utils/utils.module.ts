import { Global, Module } from '@nestjs/common';
import { UtilsService } from './utils.service';
import { ValidationService } from './validation.service';
import { FormatService } from './format.service';

/**
 * Global utilities module
 */
@Global()
@Module({
  providers: [UtilsService, ValidationService, FormatService],
  exports: [UtilsService, ValidationService, FormatService],
})
export class UtilsModule {}
