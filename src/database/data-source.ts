import { DataSource } from 'typeorm';
import { config } from '../config/configuration';
import { ShipmentEntity } from './entities/shipment.entity';
import { TrackingEventEntity } from './entities/tracking-event.entity';
import { CourierConfigEntity } from './entities/courier-config.entity';

/**
 * TypeORM data source configuration
 */
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config().database.host,
  port: config().database.port,
  username: config().database.username,
  password: config().database.password,
  database: config().database.name,
  entities: [ShipmentEntity, TrackingEventEntity, CourierConfigEntity],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: config().database.synchronize,
  dropSchema: config().database.dropSchema,
  logging: config().database.logging,
  ssl: config().database.ssl ? { rejectUnauthorized: false } : false,
});
