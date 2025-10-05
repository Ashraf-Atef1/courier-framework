import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { 
  CourierException, 
  CourierApiException, 
  CourierConfigException,
  CourierNotFoundException,
  ShipmentValidationException,
  DatabaseConstraintException,
  NoSuitableCourierException,
  FeatureNotSupportedException,
  RateLimitException,
  NetworkConnectionException,
  ErrorCode 
} from '../../common/exceptions/courier.exceptions';
import { APP_CONSTANTS, HTTP_STATUS } from '../constants/app.constants';
import { FormatService } from '../utils/format.service';

export interface ErrorResponse {
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  message: string;
  error: string;
  errorCode?: string;
  details?: any;
  requestId?: string;
}

/**
 * Global exception filter for handling all exceptions
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  constructor(private readonly formatService: FormatService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const errorResponse = this.buildErrorResponse(exception, request);
    
    // Log the error
    this.logError(exception, request, errorResponse);

    // Send response
    response.status(errorResponse.statusCode).json(errorResponse);
  }

  private buildErrorResponse(exception: unknown, request: Request): ErrorResponse {
    const timestamp = new Date().toISOString();
    const path = request.url;
    const method = request.method;

    // Handle custom courier exceptions
    if (exception instanceof CourierException) {
      return this.handleCourierException(exception, timestamp, path, method);
    }

    // Handle HTTP exceptions
    if (exception instanceof HttpException) {
      return this.handleHttpException(exception, timestamp, path, method);
    }

    // Handle TypeORM query errors
    if (exception instanceof QueryFailedError) {
      return this.handleQueryFailedError(exception, timestamp, path, method);
    }

    // Handle validation errors
    if (this.isValidationError(exception)) {
      return this.handleValidationError(exception, timestamp, path, method);
    }

    // Handle unknown errors
    return this.handleUnknownError(exception, timestamp, path, method);
  }

  private handleCourierException(
    exception: CourierException,
    timestamp: string,
    path: string,
    method: string,
  ): ErrorResponse {
    let statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR;
    let error = 'Courier Error';

    if (exception instanceof CourierApiException) {
      statusCode = exception.statusCode || HTTP_STATUS.BAD_GATEWAY;
      error = 'Courier API Error';
    } else if (exception instanceof CourierConfigException) {
      statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
      error = 'Courier Configuration Error';
    } else if (exception instanceof CourierNotFoundException) {
      statusCode = HTTP_STATUS.NOT_FOUND;
      error = 'Courier Not Found';
    } else if (exception instanceof ShipmentValidationException) {
      statusCode = HTTP_STATUS.BAD_REQUEST;
      error = 'Validation Error';
    } else if (exception instanceof DatabaseConstraintException) {
      statusCode = HTTP_STATUS.CONFLICT;
      error = 'Database Constraint Error';
    } else if (exception instanceof NoSuitableCourierException) {
      statusCode = HTTP_STATUS.BAD_REQUEST;
      error = 'No Suitable Courier';
    } else if (exception instanceof FeatureNotSupportedException) {
      statusCode = HTTP_STATUS.BAD_REQUEST;
      error = 'Feature Not Supported';
    } else if (exception instanceof RateLimitException) {
      statusCode = HTTP_STATUS.SERVICE_UNAVAILABLE;
      error = 'Rate Limit Exceeded';
    } else if (exception instanceof NetworkConnectionException) {
      statusCode = HTTP_STATUS.BAD_GATEWAY;
      error = 'Network Connection Error';
    }

    return {
      statusCode,
      timestamp,
      path,
      method,
      message: exception.message,
      error,
      errorCode: exception.errorCode,
      details: exception.context,
    };
  }

  private handleHttpException(
    exception: HttpException,
    timestamp: string,
    path: string,
    method: string,
  ): ErrorResponse {
    const status = exception.getStatus();
    const response = exception.getResponse();
    
    let message = exception.message;
    let details: any = undefined;

    if (typeof response === 'object' && response !== null) {
      const responseObj = response as any;
      if (responseObj.message) {
        message = Array.isArray(responseObj.message) 
          ? responseObj.message.join(', ')
          : responseObj.message;
      }
      if (responseObj.error) {
        details = responseObj;
      }
    }

    return {
      statusCode: status,
      timestamp,
      path,
      method,
      message,
      error: exception.name,
      details,
    };
  }

  private handleQueryFailedError(
    exception: QueryFailedError,
    timestamp: string,
    path: string,
    method: string,
  ): ErrorResponse {
    const message = this.formatService.formatErrorMessage(exception);
    
    return {
      statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      timestamp,
      path,
      method,
      message: 'Database operation failed',
      error: 'Database Error',
      errorCode: ErrorCode.DATABASE_QUERY_ERROR,
      details: {
        originalError: message,
        query: exception.query,
        parameters: exception.parameters,
      },
    };
  }

  private handleValidationError(
    exception: any,
    timestamp: string,
    path: string,
    method: string,
  ): ErrorResponse {
    const message = this.formatService.formatValidationErrors(
      Array.isArray(exception.message) ? exception.message : [exception.message]
    );

    return {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      timestamp,
      path,
      method,
      message,
      error: 'Validation Error',
      errorCode: ErrorCode.VALIDATION_FAILED,
    };
  }

  private handleUnknownError(
    exception: unknown,
    timestamp: string,
    path: string,
    method: string,
  ): ErrorResponse {
    const message = this.formatService.formatErrorMessage(exception);

    return {
      statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      timestamp,
      path,
      method,
      message: 'Internal server error',
      error: 'Internal Server Error',
      details: {
        originalError: message,
        stack: exception instanceof Error ? exception.stack : undefined,
      },
    };
  }

  private isValidationError(exception: any): boolean {
    return exception && 
           (exception.name === 'ValidationError' || 
            exception.message?.includes('validation') ||
            Array.isArray(exception.message));
  }

  private logError(exception: unknown, request: Request, errorResponse: ErrorResponse): void {
    const logContext = {
      method: request.method,
      url: request.url,
      userAgent: request.get('User-Agent'),
      ip: request.ip,
      statusCode: errorResponse.statusCode,
      errorCode: errorResponse.errorCode,
    };

    if (errorResponse.statusCode >= 500) {
      this.logger.error(
        `Internal Server Error: ${errorResponse.message}`,
        exception instanceof Error ? exception.stack : undefined,
        logContext,
      );
    } else if (errorResponse.statusCode >= 400) {
      this.logger.warn(
        `Client Error: ${errorResponse.message}`,
        logContext,
      );
    } else {
      this.logger.log(
        `Request processed: ${request.method} ${request.url}`,
        logContext,
      );
    }
  }
}
