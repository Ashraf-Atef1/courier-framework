import { Module } from '@nestjs/common';
import { CouriersController } from './couriers.controller';
import { CourierManagerService } from './services/courier-manager.service';
import { SmsaCourierService } from './smsa/smsa-courier.service';
import { SmsaSoapService } from './smsa/smsa-soap.service';
import { SmsaMockService } from './smsa/smsa-mock.service';
import { AramexCourierService } from './aramex/aramex-courier.service';
import { AramexSoapService } from './aramex/aramex-soap.service';
import { AramexMockService } from './aramex/aramex-mock.service';
import { HttpModule } from '../http/http.module';

@Module({
  imports: [HttpModule],
  controllers: [CouriersController],
  providers: [CourierManagerService, SmsaCourierService, SmsaSoapService, SmsaMockService, AramexCourierService, AramexSoapService, AramexMockService],
  exports: [CourierManagerService],
})
export class CouriersModule {}
