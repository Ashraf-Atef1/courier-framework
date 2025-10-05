import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShipmentsController } from './shipments.controller';
import { ShipmentsService } from './shipments.service';
import { ShipmentEntity } from '../database/entities/shipment.entity';
import { TrackingEventEntity } from '../database/entities/tracking-event.entity';
import { CourierManagerService } from '../couriers/services/courier-manager.service';
import { SmsaCourierService } from '../couriers/smsa/smsa-courier.service';
import { SmsaSoapService } from '../couriers/smsa/smsa-soap.service';
import { SmsaMockService } from '../couriers/smsa/smsa-mock.service';
import { AramexCourierService } from '../couriers/aramex/aramex-courier.service';
import { AramexSoapService } from '../couriers/aramex/aramex-soap.service';
import { AramexMockService } from '../couriers/aramex/aramex-mock.service';
import { HttpModule } from '../http/http.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ShipmentEntity, TrackingEventEntity]),
    HttpModule,
  ],
  controllers: [ShipmentsController],
  providers: [ShipmentsService, CourierManagerService, SmsaCourierService, SmsaSoapService, SmsaMockService, AramexCourierService, AramexSoapService, AramexMockService],
  exports: [ShipmentsService],
})
export class ShipmentsModule {}
