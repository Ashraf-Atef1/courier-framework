import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { firstValueFrom, retry, catchError, timer } from 'rxjs';
import { HttpClientInterface, HttpClientConfig, RetryConfig } from '../interfaces/http-client.interface';
import { 
  CourierApiException, 
  RateLimitException, 
  NetworkConnectionException,
  ErrorCode 
} from '../../common/exceptions/courier.exceptions';

@Injectable()
export class HttpClientService implements HttpClientInterface {
  private readonly logger = new Logger(HttpClientService.name);
  private config: HttpClientConfig;

  constructor(private readonly httpService: HttpService) {}

  /**
   * Initialize HTTP client with configuration
   */
  initialize(config: HttpClientConfig): void {
    this.config = config;
    this.logger.log(`HTTP client initialized for ${config.baseURL}`);
  }

  /**
   * Make a GET request with retry logic
   */
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.makeRequest('GET', url, undefined, config);
  }

  /**
   * Make a POST request with retry logic
   */
  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.makeRequest('POST', url, data, config);
  }

  /**
   * Make a PUT request with retry logic
   */
  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.makeRequest('PUT', url, data, config);
  }

  /**
   * Make a DELETE request with retry logic
   */
  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.makeRequest('DELETE', url, undefined, config);
  }

  /**
   * Make a PATCH request with retry logic
   */
  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.makeRequest('PATCH', url, data, config);
  }

  /**
   * Set default headers
   */
  setDefaultHeaders(headers: Record<string, string>): void {
    this.config.headers = { ...this.config.headers, ...headers };
  }

  /**
   * Set authentication
   */
  setAuth(username: string, password: string): void {
    this.config.auth = { username, password };
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<HttpClientConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Make HTTP request with retry logic
   */
  private async makeRequest<T = any>(
    method: string,
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    if (!this.config) {
      throw new Error('HTTP client not initialized. Call initialize() first.');
    }

    const requestConfig: AxiosRequestConfig = {
      ...config,
      method,
      url,
      data,
      baseURL: this.config.baseURL,
      timeout: this.config.timeout,
      headers: { ...this.config.headers, ...config?.headers },
      // Disable SSL verification for development/testing
      httpsAgent: new (require('https').Agent)({
        rejectUnauthorized: false,
      }),
      auth: this.config.auth || config?.auth,
    };

    const retryConfig = this.config.retry;
    const retryCondition = retryConfig.retryCondition || this.defaultRetryCondition;

    try {
      const response = await firstValueFrom(
        this.httpService.request<T>(requestConfig).pipe(
          retry({
            count: retryConfig.maxAttempts - 1,
            delay: (error, retryIndex) => {
              if (!retryCondition(error)) {
                throw error;
              }

              const delay = this.calculateRetryDelay(retryIndex, retryConfig);
              this.logger.warn(
                `Request failed (attempt ${retryIndex + 1}/${retryConfig.maxAttempts}), retrying in ${delay}ms`,
                { url, error: error.message }
              );
              return timer(delay);
            },
          }),
          catchError((error) => {
            this.logger.error(`Request failed after ${retryConfig.maxAttempts} attempts`, {
              url,
              error: error.message,
              status: error.response?.status,
            });
            throw this.handleError(error);
          })
        )
      );

      this.logger.debug(`Request successful`, { url, status: response.status });
      return response;
    } catch (error) {
      this.logger.error(`Request failed`, { url, error: error.message });
      throw this.handleError(error);
    }
  }

  /**
   * Calculate retry delay with exponential backoff
   */
  private calculateRetryDelay(retryIndex: number, retryConfig: RetryConfig): number {
    const delay = retryConfig.baseDelay * Math.pow(retryConfig.backoffMultiplier, retryIndex);
    return Math.min(delay, retryConfig.maxDelay);
  }

  /**
   * Default retry condition - retry on network errors and 5xx status codes
   */
  private defaultRetryCondition(error: any): boolean {
    // Retry on network errors
    if (!error.response) {
      return true;
    }

    // Retry on 5xx server errors
    if (error.response.status >= 500) {
      return true;
    }

    // Retry on rate limiting (429)
    if (error.response.status === 429) {
      return true;
    }

    // Don't retry on client errors (4xx) except 429
    return false;
  }

  /**
   * Handle and transform errors with detailed context
   */
  private handleError(error: any): Error {
    const requestUrl = error.config?.url || 'unknown';
    const requestMethod = error.config?.method?.toUpperCase() || 'unknown';
    const requestData = error.config?.data;
    
    if (error.response) {
      const status = error.response.status;
      const statusText = error.response.statusText;
      const responseData = error.response.data;
      const headers = error.response.headers;
      const message = responseData?.message || responseData?.error || error.message;

      // Rate limiting
      if (status === 429) {
        const retryAfter = headers['retry-after'] || headers['Retry-After'];
        const limitType = headers['x-ratelimit-limit'] ? 'API limit' : 'Rate limit';
        return new RateLimitException(
          'HTTP client',
          retryAfter ? parseInt(retryAfter) : undefined,
          limitType,
          {
            endpoint: requestUrl,
            method: requestMethod,
            limit: headers['x-ratelimit-limit'],
            remaining: headers['x-ratelimit-remaining'],
            resetTime: headers['x-ratelimit-reset'],
          }
        );
      }

      // Server errors (5xx)
      if (status >= 500) {
        return new CourierApiException(
          `Server error (${status} ${statusText}): ${message}`,
          'HTTP client',
          requestUrl,
          status,
          responseData,
          {
            method: requestMethod,
            requestData,
            responseHeaders: headers,
          }
        );
      }

      // Client errors (4xx)
      if (status >= 400) {
        return new CourierApiException(
          `Client error (${status} ${statusText}): ${message}`,
          'HTTP client',
          requestUrl,
          status,
          responseData,
          {
            method: requestMethod,
            requestData,
            responseHeaders: headers,
          }
        );
      }

      // Other HTTP errors
      return new CourierApiException(
        `HTTP error (${status} ${statusText}): ${message}`,
        'HTTP client',
        requestUrl,
        status,
        responseData,
        {
          method: requestMethod,
          requestData,
          responseHeaders: headers,
        }
      );
    }

    // Network timeout
    if (error.code === 'ECONNABORTED') {
      const timeout = error.config?.timeout || this.config?.timeout || 'unknown';
      return new CourierApiException(
        `Request timeout after ${timeout}ms`,
        'HTTP client',
        requestUrl,
        undefined,
        undefined,
        {
          method: requestMethod,
          timeout,
          requestData,
        }
      );
    }

    // DNS resolution failed
    if (error.code === 'ENOTFOUND') {
      return new NetworkConnectionException(
        requestUrl,
        'DNS resolution failed',
        error,
        {
          method: requestMethod,
          requestData,
          hostname: error.hostname,
        }
      );
    }

    // Connection refused
    if (error.code === 'ECONNREFUSED') {
      return new NetworkConnectionException(
        requestUrl,
        'Connection refused',
        error,
        {
          method: requestMethod,
          requestData,
          port: error.port,
        }
      );
    }

    // SSL certificate errors
    if (error.code === 'CERT_HAS_EXPIRED' || error.code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE') {
      return new NetworkConnectionException(
        requestUrl,
        `SSL certificate error: ${error.code}`,
        error,
        {
          method: requestMethod,
          requestData,
          sslError: error.code,
        }
      );
    }

    // Network unreachable
    if (error.code === 'ENETUNREACH') {
      return new NetworkConnectionException(
        requestUrl,
        'Network unreachable',
        error,
        {
          method: requestMethod,
          requestData,
        }
      );
    }

    // Other network errors
    if (error.code) {
      return new NetworkConnectionException(
        requestUrl,
        `Network error: ${error.code}`,
        error,
        {
          method: requestMethod,
          requestData,
          errorCode: error.code,
        }
      );
    }

    // Unknown errors
    return new CourierApiException(
      `Unexpected error: ${error.message}`,
      'HTTP client',
      requestUrl,
      undefined,
      undefined,
      {
        method: requestMethod,
        requestData,
        errorType: error.constructor?.name || 'Unknown',
        stack: error.stack,
      }
    );
  }
}
