import { Injectable, Logger, LogLevel } from '@nestjs/common';
import { APP_CONSTANTS } from '../constants/app.constants';

export interface LogContext {
  [key: string]: any;
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  context?: LogContext;
  timestamp?: string;
  traceId?: string;
}

/**
 * Enhanced logger service with structured logging
 */
@Injectable()
export class LoggerService {
  private readonly logger = new Logger(LoggerService.name);

  /**
   * Log a message with context
   */
  log(message: string, context?: string | LogContext): void {
    this.logger.log(this.formatMessage(message, context));
  }

  /**
   * Log an error with context
   */
  error(message: string, trace?: string, context?: string | LogContext): void {
    this.logger.error(this.formatMessage(message, context), trace);
  }

  /**
   * Log a warning with context
   */
  warn(message: string, context?: string | LogContext): void {
    this.logger.warn(this.formatMessage(message, context));
  }

  /**
   * Log debug information with context
   */
  debug(message: string, context?: string | LogContext): void {
    this.logger.debug(this.formatMessage(message, context));
  }

  /**
   * Log verbose information with context
   */
  verbose(message: string, context?: string | LogContext): void {
    this.logger.verbose(this.formatMessage(message, context));
  }

  /**
   * Log API request
   */
  logRequest(method: string, url: string, context?: LogContext): void {
    this.log(`API Request: ${method} ${url}`, {
      type: 'api_request',
      method,
      url,
      ...context,
    });
  }

  /**
   * Log API response
   */
  logResponse(method: string, url: string, statusCode: number, duration: number, context?: LogContext): void {
    this.log(`API Response: ${method} ${url} - ${statusCode} (${duration}ms)`, {
      type: 'api_response',
      method,
      url,
      statusCode,
      duration,
      ...context,
    });
  }

  /**
   * Log courier operation
   */
  logCourierOperation(operation: string, courier: string, context?: LogContext): void {
    this.log(`Courier Operation: ${operation} for ${courier}`, {
      type: 'courier_operation',
      operation,
      courier,
      ...context,
    });
  }

  /**
   * Log database operation
   */
  logDatabaseOperation(operation: string, table: string, context?: LogContext): void {
    this.log(`Database Operation: ${operation} on ${table}`, {
      type: 'database_operation',
      operation,
      table,
      ...context,
    });
  }

  /**
   * Log business event
   */
  logBusinessEvent(event: string, context?: LogContext): void {
    this.log(`Business Event: ${event}`, {
      type: 'business_event',
      event,
      ...context,
    });
  }

  /**
   * Log performance metric
   */
  logPerformance(metric: string, value: number, unit: string, context?: LogContext): void {
    this.log(`Performance: ${metric} = ${value}${unit}`, {
      type: 'performance',
      metric,
      value,
      unit,
      ...context,
    });
  }

  /**
   * Format message with context
   */
  private formatMessage(message: string, context?: string | LogContext): string {
    if (!context) {
      return message;
    }

    if (typeof context === 'string') {
      return `[${context}] ${message}`;
    }

    const contextStr = Object.entries(context)
      .map(([key, value]) => `${key}=${JSON.stringify(value)}`)
      .join(' ');

    return `[${contextStr}] ${message}`;
  }

  /**
   * Create a child logger with default context
   */
  child(defaultContext: LogContext): LoggerService {
    const childLogger = new LoggerService();
    childLogger['defaultContext'] = defaultContext;
    return childLogger;
  }
}
