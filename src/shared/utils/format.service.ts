import { Injectable } from '@nestjs/common';
import { APP_CONSTANTS } from '../constants/app.constants';

/**
 * Format service for data formatting operations
 */
@Injectable()
export class FormatService {
  /**
   * Format currency amount
   */
  formatCurrency(amount: number, currency: string = 'USD', locale: string = 'en-US'): string {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
    }).format(amount);
  }

  /**
   * Format date
   */
  formatDate(date: Date | string, format: string = 'YYYY-MM-DD'): string {
    const d = new Date(date);
    
    if (isNaN(d.getTime())) {
      return '';
    }
    
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    
    return format
      .replace('YYYY', year.toString())
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hours)
      .replace('mm', minutes)
      .replace('ss', seconds);
  }

  /**
   * Format date and time
   */
  formatDateTime(date: Date | string, locale: string = 'en-US'): string {
    const d = new Date(date);
    
    if (isNaN(d.getTime())) {
      return '';
    }
    
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(d);
  }

  /**
   * Format relative time
   */
  formatRelativeTime(date: Date | string): string {
    const d = new Date(date);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return 'just now';
    }
    
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minute${diffInMinutes === 1 ? '' : 's'} ago`;
    }
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours === 1 ? '' : 's'} ago`;
    }
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
      return `${diffInDays} day${diffInDays === 1 ? '' : 's'} ago`;
    }
    
    return this.formatDate(d, 'YYYY-MM-DD');
  }

  /**
   * Format file size
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Format duration
   */
  formatDuration(ms: number): string {
    if (ms < 1000) {
      return `${ms}ms`;
    }
    
    const seconds = Math.floor(ms / 1000);
    if (seconds < 60) {
      return `${seconds}s`;
    }
    
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
      return `${minutes}m ${seconds % 60}s`;
    }
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return `${hours}h ${minutes % 60}m`;
    }
    
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }

  /**
   * Format phone number
   */
  formatPhoneNumber(phone: string, countryCode: string = '+1'): string {
    if (!phone) return '';
    
    // Remove all non-digit characters
    const digits = phone.replace(/\D/g, '');
    
    // Format based on length
    if (digits.length === 10) {
      return `${countryCode} (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    } else if (digits.length === 11 && digits[0] === '1') {
      return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
    }
    
    return phone; // Return original if can't format
  }

  /**
   * Format address
   */
  formatAddress(address: any): string {
    if (!address || typeof address !== 'object') {
      return '';
    }
    
    const parts = [
      address.address,
      address.city,
      address.state,
      address.postalCode,
      address.country,
    ].filter(Boolean);
    
    return parts.join(', ');
  }

  /**
   * Format tracking number
   */
  formatTrackingNumber(trackingNumber: string): string {
    if (!trackingNumber) return '';
    
    // Add spaces every 4 characters for better readability
    return trackingNumber.replace(/(.{4})/g, '$1 ').trim();
  }

  /**
   * Format waybill number
   */
  formatWaybillNumber(waybillNumber: string): string {
    if (!waybillNumber) return '';
    
    // Convert to uppercase and add spaces for readability
    return waybillNumber.toUpperCase().replace(/(.{4})/g, '$1 ').trim();
  }

  /**
   * Format error message
   */
  formatErrorMessage(error: any): string {
    if (typeof error === 'string') {
      return error;
    }
    
    if (error && error.message) {
      return error.message;
    }
    
    if (error && error.error) {
      return error.error;
    }
    
    return 'An unknown error occurred';
  }

  /**
   * Format validation errors
   */
  formatValidationErrors(errors: string[]): string {
    if (!errors || errors.length === 0) {
      return '';
    }
    
    if (errors.length === 1) {
      return errors[0];
    }
    
    return errors.map((error, index) => `${index + 1}. ${error}`).join('\n');
  }

  /**
   * Format API response
   */
  formatApiResponse(data: any, message?: string, status: string = 'success'): any {
    return {
      status,
      message: message || (status === 'success' ? 'Operation completed successfully' : 'Operation failed'),
      data,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Format pagination response
   */
  formatPaginationResponse(
    data: any[],
    page: number,
    pageSize: number,
    total: number,
    message?: string,
  ): any {
    const totalPages = Math.ceil(total / pageSize);
    
    return {
      status: 'success',
      message: message || 'Data retrieved successfully',
      data,
      pagination: {
        page,
        pageSize,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrevious: page > 1,
      },
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Format courier response
   */
  formatCourierResponse(
    courier: string,
    operation: string,
    data: any,
    success: boolean = true,
  ): any {
    return {
      status: success ? 'success' : 'error',
      message: `${operation} ${success ? 'completed' : 'failed'} for ${courier}`,
      courier,
      operation,
      data,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Format health check response
   */
  formatHealthResponse(services: any[], overallStatus: string): any {
    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      services,
      environment: process.env.NODE_ENV || 'development',
      version: APP_CONSTANTS.API_VERSION,
    };
  }

  /**
   * Format log entry
   */
  formatLogEntry(level: string, message: string, context?: any): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? ` ${JSON.stringify(context)}` : '';
    return `[${timestamp}] [${level.toUpperCase()}] ${message}${contextStr}`;
  }

  /**
   * Format performance metric
   */
  formatPerformanceMetric(metric: string, value: number, unit: string): string {
    return `${metric}: ${value}${unit}`;
  }

  /**
   * Format memory usage
   */
  formatMemoryUsage(): any {
    const usage = process.memoryUsage();
    
    return {
      rss: this.formatFileSize(usage.rss),
      heapTotal: this.formatFileSize(usage.heapTotal),
      heapUsed: this.formatFileSize(usage.heapUsed),
      external: this.formatFileSize(usage.external),
      arrayBuffers: this.formatFileSize(usage.arrayBuffers),
    };
  }
}
