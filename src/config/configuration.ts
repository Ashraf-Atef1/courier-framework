import { registerAs } from '@nestjs/config';

/**
 * Application configuration
 */
export const config = registerAs('app', () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  environment: process.env.NODE_ENV || 'development',
  apiPrefix: process.env.API_PREFIX || 'api/v1',
  
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    name: process.env.DB_NAME || 'zidship_courier',
    synchronize: process.env.DB_SYNCHRONIZE === 'true' || false,
    dropSchema: process.env.DB_DROP_SCHEMA === 'true' || false,
    logging: process.env.DB_LOGGING === 'true' || false,
    ssl: process.env.DB_SSL === 'true' || false,
  },
  
  rabbitmq: {
    host: process.env.RABBITMQ_HOST || 'localhost',
    port: parseInt(process.env.RABBITMQ_PORT, 10) || 5672,
    username: process.env.RABBITMQ_USERNAME || 'guest',
    password: process.env.RABBITMQ_PASSWORD || 'guest',
    vhost: process.env.RABBITMQ_VHOST || '/',
    connectionTimeout: parseInt(process.env.RABBITMQ_CONNECTION_TIMEOUT, 10) || 30000,
    heartbeat: parseInt(process.env.RABBITMQ_HEARTBEAT, 10) || 60,
  },
  
  couriers: {
    smsa: {
      apiKey: process.env.SMSA_API_KEY || '',
      apiSecret: process.env.SMSA_API_SECRET || '',
      baseUrl: process.env.SMSA_BASE_URL || 'https://api.smsa.com',
      sandbox: process.env.SMSA_SANDBOX === 'true' || true,
      additionalConfig: {
        mockMode: process.env.SMSA_MOCK_MODE === 'true' || process.env.MOCK_MODE === 'true' || true,
      },
    },
    aramex: {
      apiKey: process.env.ARAMEX_API_KEY || '',
      apiSecret: process.env.ARAMEX_API_SECRET || '',
      baseUrl: process.env.ARAMEX_BASE_URL || 'https://api.aramex.com',
      sandbox: process.env.ARAMEX_SANDBOX === 'true' || true,
      additionalConfig: {
        mockMode: process.env.ARAMEX_MOCK_MODE === 'true' || process.env.MOCK_MODE === 'true' || true,
      },
    },
  },
  
  http: {
    timeout: parseInt(process.env.HTTP_TIMEOUT, 10) || 30000,
    retryAttempts: parseInt(process.env.HTTP_RETRY_ATTEMPTS, 10) || 3,
    retryDelay: parseInt(process.env.HTTP_RETRY_DELAY, 10) || 1000,
  },
  
  cache: {
    ttl: parseInt(process.env.CACHE_TTL, 10) || 300, // 5 minutes
    max: parseInt(process.env.CACHE_MAX, 10) || 100,
  },
  
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD || '',
    db: parseInt(process.env.REDIS_DB, 10) || 0,
    ttl: parseInt(process.env.REDIS_TTL, 10) || 3600, // 1 hour
    maxRetriesPerRequest: 3,
    retryDelayOnFailover: 100,
    enableReadyCheck: true,
    lazyConnect: true,
  },
  
  queue: {
    tracking: {
      exchange: 'shipment.tracking',
      queue: 'shipment.tracking.queue',
      routingKey: 'tracking',
      concurrency: parseInt(process.env.TRACKING_QUEUE_CONCURRENCY, 10) || 5,
    },
    label: {
      exchange: 'shipment.label',
      queue: 'shipment.label.queue',
      routingKey: 'label',
      concurrency: parseInt(process.env.LABEL_QUEUE_CONCURRENCY, 10) || 3,
    },
    notification: {
      exchange: 'shipment.notification',
      queue: 'shipment.notification.queue',
      routingKey: 'notification',
      concurrency: parseInt(process.env.NOTIFICATION_QUEUE_CONCURRENCY, 10) || 10,
    },
  },
}));

export { config as default };