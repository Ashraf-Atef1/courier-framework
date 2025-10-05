import { AxiosRequestConfig, AxiosResponse } from 'axios';

/**
 * HTTP retry configuration
 */
export interface RetryConfig {
  maxAttempts: number;
  baseDelay: number; // in milliseconds
  maxDelay: number; // in milliseconds
  backoffMultiplier: number;
  retryCondition?: (error: any) => boolean;
}

/**
 * HTTP client configuration
 */
export interface HttpClientConfig {
  baseURL: string;
  timeout: number;
  retry: RetryConfig;
  headers?: Record<string, string>;
  auth?: {
    username: string;
    password: string;
  };
}

/**
 * HTTP client interface
 */
export interface HttpClientInterface {
  /**
   * Make a GET request
   */
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>>;

  /**
   * Make a POST request
   */
  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>>;

  /**
   * Make a PUT request
   */
  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>>;

  /**
   * Make a DELETE request
   */
  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>>;

  /**
   * Make a PATCH request
   */
  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>>;

  /**
   * Set default headers
   */
  setDefaultHeaders(headers: Record<string, string>): void;

  /**
   * Set authentication
   */
  setAuth(username: string, password: string): void;

  /**
   * Update configuration
   */
  updateConfig(config: Partial<HttpClientConfig>): void;
}
