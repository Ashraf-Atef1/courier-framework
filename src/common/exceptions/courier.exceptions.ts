import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Error codes for better error categorization
 */
export enum ErrorCode {
  // Configuration Errors
  COURIER_NOT_INITIALIZED = 'COURIER_NOT_INITIALIZED',
  INVALID_COURIER_CONFIG = 'INVALID_COURIER_CONFIG',
  MISSING_API_CREDENTIALS = 'MISSING_API_CREDENTIALS',
  INVALID_API_ENDPOINT = 'INVALID_API_ENDPOINT',
  
  // API Errors
  COURIER_API_UNAVAILABLE = 'COURIER_API_UNAVAILABLE',
  COURIER_API_TIMEOUT = 'COURIER_API_TIMEOUT',
  COURIER_API_AUTH_FAILED = 'COURIER_API_AUTH_FAILED',
  COURIER_API_RATE_LIMITED = 'COURIER_API_RATE_LIMITED',
  COURIER_API_INVALID_RESPONSE = 'COURIER_API_INVALID_RESPONSE',
  
  // Validation Errors
  INVALID_SHIPMENT_DATA = 'INVALID_SHIPMENT_DATA',
  MISSING_REQUIRED_FIELDS = 'MISSING_REQUIRED_FIELDS',
  INVALID_ADDRESS_FORMAT = 'INVALID_ADDRESS_FORMAT',
  INVALID_PACKAGE_DIMENSIONS = 'INVALID_PACKAGE_DIMENSIONS',
  INVALID_WEIGHT_LIMITS = 'INVALID_WEIGHT_LIMITS',
  
  // Database Errors
  DUPLICATE_REFERENCE_NUMBER = 'DUPLICATE_REFERENCE_NUMBER',
  SHIPMENT_NOT_FOUND = 'SHIPMENT_NOT_FOUND',
  DATABASE_CONNECTION_FAILED = 'DATABASE_CONNECTION_FAILED',
  DATABASE_QUERY_ERROR = 'DATABASE_QUERY_ERROR',
  VALIDATION_FAILED = 'VALIDATION_FAILED',
  CONSTRAINT_VIOLATION = 'CONSTRAINT_VIOLATION',
  
  // Business Logic Errors
  NO_SUITABLE_COURIER = 'NO_SUITABLE_COURIER',
  FEATURE_NOT_SUPPORTED = 'FEATURE_NOT_SUPPORTED',
  COURIER_NOT_FOUND = 'COURIER_NOT_FOUND',
  OPERATION_NOT_ALLOWED = 'OPERATION_NOT_ALLOWED',
  
  // Network Errors
  NETWORK_CONNECTION_FAILED = 'NETWORK_CONNECTION_FAILED',
  DNS_RESOLUTION_FAILED = 'DNS_RESOLUTION_FAILED',
  SSL_CERTIFICATE_ERROR = 'SSL_CERTIFICATE_ERROR',
  
  // Queue Errors
  QUEUE_CONNECTION_FAILED = 'QUEUE_CONNECTION_FAILED',
  MESSAGE_PUBLISH_FAILED = 'MESSAGE_PUBLISH_FAILED',
  MESSAGE_CONSUME_FAILED = 'MESSAGE_CONSUME_FAILED',
}

/**
 * Enhanced base courier exception with error codes and context
 */
export class CourierException extends HttpException {
  public readonly errorCode: ErrorCode;
  public readonly context?: Record<string, any>;
  public readonly timestamp: Date;

  constructor(
    message: string, 
    errorCode: ErrorCode, 
    status: HttpStatus = HttpStatus.BAD_REQUEST,
    context?: Record<string, any>
  ) {
    super(message, status);
    this.errorCode = errorCode;
    this.context = context;
    this.timestamp = new Date();
  }

  /**
   * Get detailed error information
   */
  getErrorDetails() {
    return {
      errorCode: this.errorCode,
      message: this.message,
      status: this.getStatus(),
      context: this.context,
      timestamp: this.timestamp,
    };
  }
}

/**
 * Courier configuration exception with detailed context
 */
export class CourierConfigException extends CourierException {
  constructor(
    message: string, 
    courierName?: string, 
    configField?: string,
    context?: Record<string, any>
  ) {
    const fullMessage = `Courier configuration error${courierName ? ` for '${courierName}'` : ''}${configField ? ` in field '${configField}'` : ''}: ${message}`;
    super(fullMessage, ErrorCode.INVALID_COURIER_CONFIG, HttpStatus.BAD_REQUEST, {
      courierName,
      configField,
      ...context,
    });
  }
}

/**
 * Courier API exception with detailed API context
 */
export class CourierApiException extends CourierException {
  public readonly statusCode?: number;

  constructor(
    message: string, 
    courierName: string,
    apiEndpoint?: string,
    statusCode?: number,
    responseData?: any,
    context?: Record<string, any>
  ) {
    const fullMessage = `Courier API error for '${courierName}'${apiEndpoint ? ` at ${apiEndpoint}` : ''}: ${message}`;
    super(fullMessage, ErrorCode.COURIER_API_UNAVAILABLE, statusCode || HttpStatus.BAD_GATEWAY, {
      courierName,
      apiEndpoint,
      statusCode,
      responseData,
      ...context,
    });
    this.statusCode = statusCode;
  }
}

/**
 * Shipment validation exception with field-specific details
 */
export class ShipmentValidationException extends CourierException {
  constructor(
    message: string, 
    field?: string, 
    value?: any,
    validationRule?: string,
    context?: Record<string, any>
  ) {
    const fullMessage = `Shipment validation error${field ? ` in field '${field}'` : ''}${validationRule ? ` (${validationRule})` : ''}: ${message}`;
    super(fullMessage, ErrorCode.INVALID_SHIPMENT_DATA, HttpStatus.BAD_REQUEST, {
      field,
      value,
      validationRule,
      ...context,
    });
  }
}

/**
 * Courier not found exception with available couriers
 */
export class CourierNotFoundException extends CourierException {
  constructor(
    courierName: string, 
    availableCouriers?: string[],
    context?: Record<string, any>
  ) {
    const fullMessage = `Courier '${courierName}' not found${availableCouriers ? `. Available couriers: ${availableCouriers.join(', ')}` : ''}`;
    super(fullMessage, ErrorCode.COURIER_NOT_FOUND, HttpStatus.NOT_FOUND, {
      courierName,
      availableCouriers,
      ...context,
    });
  }
}

/**
 * Feature not supported exception with alternative suggestions
 */
export class FeatureNotSupportedException extends CourierException {
  constructor(
    feature: string, 
    courierName: string, 
    supportedFeatures?: string[],
    context?: Record<string, any>
  ) {
    const fullMessage = `Feature '${feature}' is not supported by courier '${courierName}'${supportedFeatures ? `. Supported features: ${supportedFeatures.join(', ')}` : ''}`;
    super(fullMessage, ErrorCode.FEATURE_NOT_SUPPORTED, HttpStatus.NOT_IMPLEMENTED, {
      feature,
      courierName,
      supportedFeatures,
      ...context,
    });
  }
}

/**
 * Rate limit exception with retry information
 */
export class RateLimitException extends CourierException {
  constructor(
    courierName: string, 
    retryAfter?: number,
    limitType?: string,
    context?: Record<string, any>
  ) {
    const fullMessage = `Rate limit exceeded for courier '${courierName}'${limitType ? ` (${limitType})` : ''}${retryAfter ? `. Retry after ${retryAfter} seconds` : ''}`;
    super(fullMessage, ErrorCode.COURIER_API_RATE_LIMITED, HttpStatus.TOO_MANY_REQUESTS, {
      courierName,
      retryAfter,
      limitType,
      ...context,
    });
  }
}

/**
 * Database constraint violation exception
 */
export class DatabaseConstraintException extends CourierException {
  constructor(
    constraintName: string,
    tableName: string,
    conflictingValue?: any,
    context?: Record<string, any>
  ) {
    const fullMessage = `Database constraint violation: '${constraintName}' on table '${tableName}'${conflictingValue ? ` with value '${conflictingValue}'` : ''}`;
    super(fullMessage, ErrorCode.CONSTRAINT_VIOLATION, HttpStatus.CONFLICT, {
      constraintName,
      tableName,
      conflictingValue,
      ...context,
    });
  }
}

/**
 * Network connection exception
 */
export class NetworkConnectionException extends CourierException {
  constructor(
    endpoint: string,
    errorType: string,
    originalError?: any,
    context?: Record<string, any>
  ) {
    const fullMessage = `Network connection failed to '${endpoint}': ${errorType}`;
    super(fullMessage, ErrorCode.NETWORK_CONNECTION_FAILED, HttpStatus.SERVICE_UNAVAILABLE, {
      endpoint,
      errorType,
      originalError: originalError?.message,
      ...context,
    });
  }
}

/**
 * No suitable courier exception with criteria details
 */
export class NoSuitableCourierException extends CourierException {
  constructor(
    criteria: Record<string, any>,
    availableCouriers?: string[],
    context?: Record<string, any>
  ) {
    const fullMessage = `No suitable courier found for shipment criteria: ${JSON.stringify(criteria)}${availableCouriers ? `. Available couriers: ${availableCouriers.join(', ')}` : ''}`;
    super(fullMessage, ErrorCode.NO_SUITABLE_COURIER, HttpStatus.NOT_FOUND, {
      criteria,
      availableCouriers,
      ...context,
    });
  }
}
