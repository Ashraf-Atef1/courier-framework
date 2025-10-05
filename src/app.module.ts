import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { config } from './config/configuration';
import { AppDataSource } from './database/data-source';
import { ShipmentsModule } from './shipments/shipments.module';
import { CouriersModule } from './couriers/couriers.module';
import { HttpModule } from './http/http.module';
import { QueueModule } from './queue/queue.module';
import { DatabaseInitService } from './database/database-init.service';
import { SharedModule } from './shared/shared.module';
import { GlobalExceptionFilter } from './shared/filters/global-exception.filter';
import { CacheInterceptor } from './shared/interceptors/cache.interceptor';
import { CacheEvictInterceptor } from './shared/interceptors/cache-evict.interceptor';
import { CachePutInterceptor } from './shared/interceptors/cache-put.interceptor';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [config],
      envFilePath: ['.env.local', '.env'],
    }),
    
    // Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('app.database.host'),
        port: configService.get('app.database.port'),
        username: configService.get('app.database.username'),
        password: configService.get('app.database.password'),
        database: configService.get('app.database.name'),
        entities: AppDataSource.options.entities,
        synchronize: configService.get('app.database.synchronize'),
        logging: configService.get('app.database.logging'),
        ssl: configService.get('app.database.ssl') ? { rejectUnauthorized: false } : false,
        dropSchema: configService.get('app.database.dropSchema')
      }),
      inject: [ConfigService],
    }),
    
    // Cache (using in-memory cache with Redis service for manual operations)
    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        ttl: configService.get('app.cache.ttl'),
        max: configService.get('app.cache.max'),
      }),
      inject: [ConfigService],
    }),
    
    // Shared modules
    SharedModule,
    
    // Feature modules
    ShipmentsModule,
    CouriersModule,
    HttpModule,
    QueueModule,
  ],
  providers: [
    DatabaseInitService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: CacheInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: CacheEvictInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: CachePutInterceptor,
    },
  ],
})
export class AppModule {}
