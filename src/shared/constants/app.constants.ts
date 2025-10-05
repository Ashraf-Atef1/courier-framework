/**
 * Application-wide constants
 */
export const APP_CONSTANTS = {
  // API Configuration
  API_VERSION: 'v1',
  API_PREFIX: 'api/v1',
  
  // Pagination
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  
  // Timeouts
  DEFAULT_TIMEOUT: 30000, // 30 seconds
  HTTP_TIMEOUT: 10000, // 10 seconds
  RETRY_TIMEOUT: 5000, // 5 seconds
  
  // Retry Configuration
  MAX_RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
  RETRY_MULTIPLIER: 2,
  
  // Cache Configuration
  CACHE_TTL: 300, // 5 minutes
  CACHE_MAX_ITEMS: 1000,
  
  // Courier Configuration
  SUPPORTED_COURIERS: ['SMSA', 'ARAMEX'],
  DEFAULT_COURIER: 'SMSA',
  
  // Status Codes
  SUCCESS_STATUS: 'success',
  ERROR_STATUS: 'error',
  PENDING_STATUS: 'pending',
  
  // File Upload
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_FILE_TYPES: ['image/jpeg', 'image/png', 'application/pdf'],
  
  // Validation
  MIN_REFERENCE_LENGTH: 3,
  MAX_REFERENCE_LENGTH: 50,
  MIN_WEIGHT: 0.1,
  MAX_WEIGHT: 1000,
  
  // Database
  DEFAULT_DB_PORT: 5432,
  DEFAULT_REDIS_PORT: 6379,
  DEFAULT_RABBITMQ_PORT: 5672,
} as const;

/**
 * Error messages
 */
export const ERROR_MESSAGES = {
  // General
  INTERNAL_SERVER_ERROR: 'Internal server error',
  VALIDATION_FAILED: 'Validation failed',
  RESOURCE_NOT_FOUND: 'Resource not found',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Forbidden access',
  
  // Courier specific
  COURIER_NOT_FOUND: 'Courier not found',
  COURIER_NOT_INITIALIZED: 'Courier not initialized',
  COURIER_API_ERROR: 'Courier API error',
  NO_SUITABLE_COURIER: 'No suitable courier found',
  
  // Shipment specific
  SHIPMENT_NOT_FOUND: 'Shipment not found',
  INVALID_SHIPMENT_DATA: 'Invalid shipment data',
  DUPLICATE_REFERENCE: 'Reference number already exists',
  
  // Database specific
  DATABASE_CONNECTION_ERROR: 'Database connection error',
  DATABASE_QUERY_ERROR: 'Database query error',
  CONSTRAINT_VIOLATION: 'Database constraint violation',
} as const;

/**
 * Success messages
 */
export const SUCCESS_MESSAGES = {
  SHIPMENT_CREATED: 'Shipment created successfully',
  SHIPMENT_UPDATED: 'Shipment updated successfully',
  SHIPMENT_DELETED: 'Shipment deleted successfully',
  LABEL_PRINTED: 'Label printed successfully',
  SHIPMENT_CANCELLED: 'Shipment cancelled successfully',
  COURIER_SELECTED: 'Courier selected successfully',
} as const;

/**
 * HTTP Status Codes
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const;

/**
 * Courier Features
 */
export const COURIER_FEATURES = {
  CANCELLATION: 'cancellation',
  COD: 'cod',
  INSURANCE: 'insurance',
  SIGNATURE_REQUIRED: 'signature_required',
  SATURDAY_DELIVERY: 'saturday_delivery',
  EXPRESS: 'express',
  OVERNIGHT: 'overnight',
  INTERNATIONAL: 'international',
  DOMESTIC: 'domestic',
} as const;

/**
 * Environment Types
 */
export const ENVIRONMENT = {
  DEVELOPMENT: 'development',
  STAGING: 'staging',
  PRODUCTION: 'production',
  TEST: 'test',
} as const;
