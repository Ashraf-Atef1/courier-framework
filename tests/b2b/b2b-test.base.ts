import axios, { AxiosResponse } from 'axios';
import { B2BTestConfig, TestShipment, TestScenario, ValidationRule } from './b2b-test.config';

export interface B2BTestResult {
  testId: string;
  testName: string;
  status: 'PASS' | 'FAIL' | 'SKIP' | 'ERROR';
  duration: number;
  startTime: Date;
  endTime: Date;
  error?: string;
  response?: any;
  validations: ValidationResult[];
  businessContext: string;
  metrics: TestMetrics;
}

export interface ValidationResult {
  rule: ValidationRule;
  passed: boolean;
  actualValue: any;
  message: string;
}

export interface TestMetrics {
  responseTime: number;
  memoryUsage: number;
  cpuUsage: number;
  networkLatency: number;
}

export abstract class B2BTestBase {
  protected config: B2BTestConfig;
  protected results: B2BTestResult[] = [];
  protected startTime: Date;

  constructor(config: B2BTestConfig) {
    this.config = config;
    this.startTime = new Date();
  }

  /**
   * Execute a single B2B test
   */
  protected async executeTest(
    testId: string,
    testName: string,
    testFunction: () => Promise<any>,
    businessContext: string = '',
    validations: ValidationRule[] = []
  ): Promise<B2BTestResult> {
    const startTime = new Date();
    let status: 'PASS' | 'FAIL' | 'SKIP' | 'ERROR' = 'PASS';
    let error: string | undefined;
    let response: any;
    let validationResults: ValidationResult[] = [];

    try {
      console.log(`🧪 Starting B2B Test: ${testName} (${testId})`);
      
      // Execute the test function
      response = await testFunction();
      
      // Run validations
      validationResults = await this.runValidations(response, validations);
      
      // Check if all validations passed
      const failedValidations = validationResults.filter(v => !v.passed);
      if (failedValidations.length > 0) {
        status = 'FAIL';
        error = `Validation failed: ${failedValidations.map(v => v.message).join(', ')}`;
      }
      
    } catch (err) {
      status = 'ERROR';
      error = err instanceof Error ? err.message : String(err);
      console.error(`❌ B2B Test Failed: ${testName} - ${error}`);
    }

    const endTime = new Date();
    const duration = endTime.getTime() - startTime.getTime();

    const result: B2BTestResult = {
      testId,
      testName,
      status,
      duration,
      startTime,
      endTime,
      error,
      response,
      validations: validationResults,
      businessContext,
      metrics: await this.collectMetrics(),
    };

    this.results.push(result);
    this.logTestResult(result);
    
    return result;
  }

  /**
   * Execute multiple tests in parallel
   */
  protected async executeTestsInParallel(
    tests: Array<{
      testId: string;
      testName: string;
      testFunction: () => Promise<any>;
      businessContext: string;
      validations: ValidationRule[];
    }>
  ): Promise<B2BTestResult[]> {
    console.log(`🚀 Executing ${tests.length} B2B tests in parallel...`);
    
    const promises = tests.map(test => 
      this.executeTest(
        test.testId,
        test.testName,
        test.testFunction,
        test.businessContext,
        test.validations
      )
    );

    return Promise.all(promises);
  }

  /**
   * Execute multiple tests sequentially
   */
  protected async executeTestsSequentially(
    tests: Array<{
      testId: string;
      testName: string;
      testFunction: () => Promise<any>;
      businessContext: string;
      validations: ValidationRule[];
    }>
  ): Promise<B2BTestResult[]> {
    console.log(`🔄 Executing ${tests.length} B2B tests sequentially...`);
    
    const results: B2BTestResult[] = [];
    
    for (const test of tests) {
      const result = await this.executeTest(
        test.testId,
        test.testName,
        test.testFunction,
        test.businessContext,
        test.validations
      );
      results.push(result);
    }

    return results;
  }

  /**
   * Make HTTP request with retry logic
   */
  protected async makeRequest(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    endpoint: string,
    data?: any,
    headers: Record<string, string> = {}
  ): Promise<AxiosResponse> {
    const url = `${this.config.baseUrl}${endpoint}`;
    const config = {
      method,
      url,
      data,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      timeout: this.config.timeout,
    };

    let lastError: Error | undefined;
    
    for (let attempt = 1; attempt <= this.config.retries; attempt++) {
      try {
        console.log(`📡 ${method} ${url} (Attempt ${attempt}/${this.config.retries})`);
        const response = await axios(config);
        return response;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.warn(`⚠️ Request failed (attempt ${attempt}): ${lastError.message}`);
        
        if (attempt < this.config.retries) {
          const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
          console.log(`⏳ Retrying in ${delay}ms...`);
          await this.sleep(delay);
        }
      }
    }

    throw lastError || new Error('Request failed after all retries');
  }

  /**
   * Run validations on response
   */
  private async runValidations(response: any, validations: ValidationRule[]): Promise<ValidationResult[]> {
    const results: ValidationResult[] = [];

    for (const rule of validations) {
      const result = await this.validateRule(response, rule);
      results.push(result);
    }

    return results;
  }

  /**
   * Validate a single rule
   */
  private async validateRule(response: any, rule: ValidationRule): Promise<ValidationResult> {
    let actualValue: any;
    let passed = false;
    let message = '';

    try {
      // Extract value from response using dot notation
      actualValue = this.getNestedValue(response, rule.field);

      switch (rule.operator) {
        case 'equals':
          // Handle special validation cases
          if (rule.value === 'less_than_5000' && typeof actualValue === 'number') {
            passed = actualValue < 5000;
            message = passed 
              ? `Field '${rule.field}' is less than 5000ms`
              : `Field '${rule.field}' expected less than 5000ms but got ${actualValue}ms`;
          } else if (rule.value === 'greater_than_0.95' && typeof actualValue === 'number') {
            passed = actualValue > 0.95;
            message = passed 
              ? `Field '${rule.field}' is greater than 0.95`
              : `Field '${rule.field}' expected greater than 0.95 but got ${actualValue}`;
          } else if (rule.value === 'less_than_10000' && typeof actualValue === 'number') {
            passed = actualValue < 10000;
            message = passed 
              ? `Field '${rule.field}' is less than 10000ms`
              : `Field '${rule.field}' expected less than 10000ms but got ${actualValue}ms`;
          } else {
            passed = actualValue === rule.value;
            message = passed 
              ? `Field '${rule.field}' equals expected value`
              : `Field '${rule.field}' expected '${rule.value}' but got '${actualValue}'`;
          }
          break;

        case 'contains':
          passed = String(actualValue).includes(String(rule.value));
          message = passed 
            ? `Field '${rule.field}' contains expected value`
            : `Field '${rule.field}' does not contain '${rule.value}'`;
          break;

        case 'matches':
          const regex = new RegExp(rule.value);
          passed = regex.test(String(actualValue));
          message = passed 
            ? `Field '${rule.field}' matches pattern`
            : `Field '${rule.field}' does not match pattern '${rule.value}'`;
          break;

        case 'exists':
          passed = actualValue !== undefined && actualValue !== null;
          message = passed 
            ? `Field '${rule.field}' exists`
            : `Field '${rule.field}' does not exist`;
          break;

        case 'not_exists':
          passed = actualValue === undefined || actualValue === null;
          message = passed 
            ? `Field '${rule.field}' does not exist as expected`
            : `Field '${rule.field}' exists but should not`;
          break;

        default:
          passed = false;
          message = `Unknown validation operator: ${rule.operator}`;
      }
    } catch (error) {
      passed = false;
      message = `Validation error: ${error instanceof Error ? error.message : String(error)}`;
    }

    return {
      rule,
      passed,
      actualValue,
      message,
    };
  }

  /**
   * Get nested value from object using dot notation
   */
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  /**
   * Collect test metrics
   */
  private async collectMetrics(): Promise<TestMetrics> {
    const memoryUsage = process.memoryUsage().heapUsed / 1024 / 1024; // MB
    const cpuUsage = process.cpuUsage().user / 1000000; // seconds
    
    return {
      responseTime: 0, // Will be set by individual tests
      memoryUsage,
      cpuUsage,
      networkLatency: 0, // Will be set by individual tests
    };
  }

  /**
   * Log test result
   */
  private logTestResult(result: B2BTestResult): void {
    const statusIcon = {
      'PASS': '✅',
      'FAIL': '❌',
      'SKIP': '⏭️',
      'ERROR': '💥',
    }[result.status];

    console.log(`${statusIcon} ${result.testName} - ${result.status} (${result.duration}ms)`);
    
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    }

    const failedValidations = result.validations.filter(v => !v.passed);
    if (failedValidations.length > 0) {
      console.log(`   Failed Validations: ${failedValidations.length}`);
      failedValidations.forEach(v => {
        console.log(`     - ${v.message}`);
      });
    }
  }

  /**
   * Generate test report
   */
  public generateReport(): void {
    const totalTests = this.results.length;
    const passedTests = this.results.filter(r => r.status === 'PASS').length;
    const failedTests = this.results.filter(r => r.status === 'FAIL').length;
    const errorTests = this.results.filter(r => r.status === 'ERROR').length;
    const skippedTests = this.results.filter(r => r.status === 'SKIP').length;

    const totalDuration = this.results.reduce((sum, r) => sum + r.duration, 0);
    const averageDuration = totalDuration / totalTests;

    console.log('\n📊 B2B Test Report');
    console.log('==================');
    console.log(`Total Tests: ${totalTests}`);
    console.log(`✅ Passed: ${passedTests}`);
    console.log(`❌ Failed: ${failedTests}`);
    console.log(`💥 Errors: ${errorTests}`);
    console.log(`⏭️ Skipped: ${skippedTests}`);
    console.log(`⏱️ Total Duration: ${totalDuration}ms`);
    console.log(`📈 Average Duration: ${averageDuration.toFixed(2)}ms`);
    console.log(`📊 Success Rate: ${((passedTests / totalTests) * 100).toFixed(2)}%`);

    // Log failed tests
    const failedResults = this.results.filter(r => r.status === 'FAIL' || r.status === 'ERROR');
    if (failedResults.length > 0) {
      console.log('\n❌ Failed Tests:');
      failedResults.forEach(result => {
        console.log(`  - ${result.testName}: ${result.error || 'Validation failed'}`);
      });
    }
  }

  /**
   * Sleep utility
   */
  protected sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Abstract method to be implemented by specific test classes
   */
  public abstract runTests(): Promise<B2BTestResult[]>;
}
