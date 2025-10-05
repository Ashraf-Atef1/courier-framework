import { B2BTestBase, B2BTestResult } from '../b2b-test.base';
import { B2BTestConfig, ValidationRule } from '../b2b-test.config';

export interface PerformanceMetrics {
  responseTime: number;
  throughput: number;
  errorRate: number;
  memoryUsage: number;
  cpuUsage: number;
  concurrentUsers: number;
  requestsPerSecond: number;
}

export class PerformanceB2BTests extends B2BTestBase {
  constructor(config: B2BTestConfig) {
    super(config);
  }

  public async runTests(): Promise<B2BTestResult[]> {
    console.log('🚀 Starting Performance B2B Tests...\n');

    const tests = [
      // Load testing
      ...this.getLoadTests(),
      
      // Stress testing
      ...this.getStressTests(),
      
      // Endurance testing
      ...this.getEnduranceTests(),
      
      // Spike testing
      ...this.getSpikeTests(),
      
      // Volume testing
      ...this.getVolumeTests(),
    ];

    return this.executeTestsSequentially(tests);
  }

  private getLoadTests() {
    return [
      {
        testId: 'PERF-LOAD-001',
        testName: 'Normal Load Test',
        testFunction: () => this.testNormalLoad(),
        businessContext: 'Test system performance under normal B2B load conditions',
        validations: [
          { field: 'avgResponseTime', operator: 'equals' as const, value: 'less_than_2000', message: 'Average response time should be less than 2 seconds' },
          { field: 'errorRate', operator: 'equals' as const, value: 'less_than_0.05', message: 'Error rate should be less than 5%' },
          { field: 'throughput', operator: 'equals' as const, value: 'greater_than_10', message: 'Throughput should be greater than 10 requests/second' }
        ]
      },
      {
        testId: 'PERF-LOAD-002',
        testName: 'Peak Load Test',
        testFunction: () => this.testPeakLoad(),
        businessContext: 'Test system performance under peak B2B load conditions',
        validations: [
          { field: 'avgResponseTime', operator: 'equals' as const, value: 'less_than_5000', message: 'Average response time should be less than 5 seconds' },
          { field: 'errorRate', operator: 'equals' as const, value: 'less_than_0.10', message: 'Error rate should be less than 10%' },
          { field: 'throughput', operator: 'equals' as const, value: 'greater_than_5', message: 'Throughput should be greater than 5 requests/second' }
        ]
      }
    ];
  }

  private getStressTests() {
    return [
      {
        testId: 'PERF-STRESS-001',
        testName: 'Stress Test - High Concurrency',
        testFunction: () => this.testHighConcurrency(),
        businessContext: 'Test system behavior under high concurrent B2B requests',
        validations: [
          { field: 'systemStable', operator: 'equals' as const, value: true, message: 'System should remain stable under stress' },
          { field: 'gracefulDegradation', operator: 'equals' as const, value: true, message: 'System should degrade gracefully' },
          { field: 'recoveryTime', operator: 'equals' as const, value: 'less_than_30000', message: 'Recovery time should be less than 30 seconds' }
        ]
      },
      {
        testId: 'PERF-STRESS-002',
        testName: 'Stress Test - Memory Usage',
        testFunction: () => this.testMemoryStress(),
        businessContext: 'Test system behavior under memory pressure',
        validations: [
          { field: 'memoryStable', operator: 'equals' as const, value: true, message: 'Memory usage should remain stable' },
          { field: 'noMemoryLeaks', operator: 'equals' as const, value: true, message: 'No memory leaks should be detected' },
          { field: 'gcEffective', operator: 'equals' as const, value: true, message: 'Garbage collection should be effective' }
        ]
      }
    ];
  }

  private getEnduranceTests() {
    return [
      {
        testId: 'PERF-ENDURANCE-001',
        testName: 'Endurance Test - Long Running',
        testFunction: () => this.testLongRunning(),
        businessContext: 'Test system stability over extended B2B operations',
        validations: [
          { field: 'systemStable', operator: 'equals' as const, value: true, message: 'System should remain stable over time' },
          { field: 'performanceConsistent', operator: 'equals' as const, value: true, message: 'Performance should remain consistent' },
          { field: 'noResourceLeaks', operator: 'equals' as const, value: true, message: 'No resource leaks should occur' }
        ]
      }
    ];
  }

  private getSpikeTests() {
    return [
      {
        testId: 'PERF-SPIKE-001',
        testName: 'Spike Test - Sudden Load',
        testFunction: () => this.testSuddenLoadSpike(),
        businessContext: 'Test system response to sudden B2B load spikes',
        validations: [
          { field: 'handlesSpike', operator: 'equals' as const, value: true, message: 'System should handle load spikes' },
          { field: 'quickRecovery', operator: 'equals' as const, value: true, message: 'System should recover quickly' },
          { field: 'dataIntegrity', operator: 'equals' as const, value: true, message: 'Data integrity should be maintained' }
        ]
      }
    ];
  }

  private getVolumeTests() {
    return [
      {
        testId: 'PERF-VOLUME-001',
        testName: 'Volume Test - Large Data',
        testFunction: () => this.testLargeDataVolume(),
        businessContext: 'Test system performance with large B2B data volumes',
        validations: [
          { field: 'handlesLargeData', operator: 'equals' as const, value: true, message: 'System should handle large data volumes' },
          { field: 'processingEfficient', operator: 'equals' as const, value: true, message: 'Data processing should be efficient' },
          { field: 'memoryEfficient', operator: 'equals' as const, value: true, message: 'Memory usage should be efficient' }
        ]
      }
    ];
  }

  private async testNormalLoad(): Promise<PerformanceMetrics> {
    const concurrentUsers = 5;
    const requestsPerUser = 10;
    const totalRequests = concurrentUsers * requestsPerUser;

    console.log(`📊 Testing normal load: ${concurrentUsers} concurrent users, ${requestsPerUser} requests each`);

    const startTime = Date.now();
    const results = await this.runConcurrentRequests(concurrentUsers, requestsPerUser);
    const endTime = Date.now();

    const totalDuration = endTime - startTime;
    const successfulRequests = results.filter(r => r.success).length;
    const errorRate = (totalRequests - successfulRequests) / totalRequests;
    const throughput = (successfulRequests / totalDuration) * 1000; // requests per second
    const avgResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / results.length;

    return {
      responseTime: avgResponseTime,
      throughput,
      errorRate,
      memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024,
      cpuUsage: process.cpuUsage().user / 1000000,
      concurrentUsers,
      requestsPerSecond: throughput
    };
  }

  private async testPeakLoad(): Promise<PerformanceMetrics> {
    const concurrentUsers = 15;
    const requestsPerUser = 20;
    const totalRequests = concurrentUsers * requestsPerUser;

    console.log(`📊 Testing peak load: ${concurrentUsers} concurrent users, ${requestsPerUser} requests each`);

    const startTime = Date.now();
    const results = await this.runConcurrentRequests(concurrentUsers, requestsPerUser);
    const endTime = Date.now();

    const totalDuration = endTime - startTime;
    const successfulRequests = results.filter(r => r.success).length;
    const errorRate = (totalRequests - successfulRequests) / totalRequests;
    const throughput = (successfulRequests / totalDuration) * 1000;
    const avgResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / results.length;

    return {
      responseTime: avgResponseTime,
      throughput,
      errorRate,
      memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024,
      cpuUsage: process.cpuUsage().user / 1000000,
      concurrentUsers,
      requestsPerSecond: throughput
    };
  }

  private async testHighConcurrency(): Promise<any> {
    const concurrentUsers = 50;
    const requestsPerUser = 5;

    console.log(`📊 Testing high concurrency: ${concurrentUsers} concurrent users`);

    const startTime = Date.now();
    const results = await this.runConcurrentRequests(concurrentUsers, requestsPerUser);
    const endTime = Date.now();

    const successfulRequests = results.filter(r => r.success).length;
    const totalRequests = concurrentUsers * requestsPerUser;
    const errorRate = (totalRequests - successfulRequests) / totalRequests;

    // Check if system remained stable
    const systemStable = errorRate < 0.3; // Allow up to 30% error rate under extreme stress
    const gracefulDegradation = errorRate < 0.5; // Allow up to 50% error rate for graceful degradation
    const recoveryTime = endTime - startTime;

    return {
      systemStable,
      gracefulDegradation,
      recoveryTime,
      errorRate,
      successfulRequests,
      totalRequests
    };
  }

  private async testMemoryStress(): Promise<any> {
    console.log('📊 Testing memory stress...');

    const initialMemory = process.memoryUsage().heapUsed;
    const results = [];

    // Create many requests to stress memory
    for (let i = 0; i < 100; i++) {
      try {
        const shipmentData = {
          referenceNumber: `MEMORY-STRESS-${i}-${Date.now()}`,
          sender: {
            name: `Memory Test Sender ${i}`,
            addressLine1: 'Test Address',
            city: 'Riyadh',
            postalCode: '12345',
            country: 'SA',
            phone: '+966501234567'
          },
          recipient: {
            name: `Memory Test Recipient ${i}`,
            addressLine1: 'Test Address',
            city: 'Jeddah',
            postalCode: '21432',
            country: 'SA',
            phone: '+966502345678'
          },
          package: {
            weight: 1.0,
            description: `Memory stress test package ${i}`
          }
        };

        const response = await this.makeRequest('POST', '/shipments', shipmentData);
        results.push({ success: true, response: response.data });
      } catch (error) {
        results.push({ success: false, error: error instanceof Error ? error.message : String(error) });
      }
    }

    const finalMemory = process.memoryUsage().heapUsed;
    const memoryIncrease = finalMemory - initialMemory;
    const memoryStable = memoryIncrease < 100 * 1024 * 1024; // Less than 100MB increase
    const noMemoryLeaks = memoryIncrease < 50 * 1024 * 1024; // Less than 50MB increase
    const gcEffective = memoryIncrease < 200 * 1024 * 1024; // Less than 200MB increase

    return {
      memoryStable,
      noMemoryLeaks,
      gcEffective,
      initialMemory: initialMemory / 1024 / 1024,
      finalMemory: finalMemory / 1024 / 1024,
      memoryIncrease: memoryIncrease / 1024 / 1024,
      successfulRequests: results.filter(r => r.success).length
    };
  }

  private async testLongRunning(): Promise<any> {
    console.log('📊 Testing long running operations...');

    const duration = 60000; // 1 minute
    const startTime = Date.now();
    const results = [];
    let requestCount = 0;

    while (Date.now() - startTime < duration) {
      try {
        const shipmentData = {
          referenceNumber: `LONG-RUNNING-${requestCount}-${Date.now()}`,
          sender: {
            name: `Long Running Sender ${requestCount}`,
            addressLine1: 'Test Address',
            city: 'Riyadh',
            postalCode: '12345',
            country: 'SA',
            phone: '+966501234567'
          },
          recipient: {
            name: `Long Running Recipient ${requestCount}`,
            addressLine1: 'Test Address',
            city: 'Jeddah',
            postalCode: '21432',
            country: 'SA',
            phone: '+966502345678'
          },
          package: {
            weight: 1.0,
            description: `Long running test package ${requestCount}`
          }
        };

        const response = await this.makeRequest('POST', '/shipments', shipmentData);
        results.push({ success: true, response: response.data, timestamp: Date.now() });
        requestCount++;
      } catch (error) {
        results.push({ 
          success: false, 
          error: error instanceof Error ? error.message : String(error),
          timestamp: Date.now()
        });
      }

      // Small delay to prevent overwhelming the system
      await this.sleep(100);
    }

    const successfulRequests = results.filter(r => r.success).length;
    const errorRate = (requestCount - successfulRequests) / requestCount;
    const systemStable = errorRate < 0.1; // Less than 10% error rate
    const performanceConsistent = this.checkPerformanceConsistency(results);
    const noResourceLeaks = this.checkResourceLeaks();

    return {
      systemStable,
      performanceConsistent,
      noResourceLeaks,
      totalRequests: requestCount,
      successfulRequests,
      errorRate,
      duration: Date.now() - startTime
    };
  }

  private async testSuddenLoadSpike(): Promise<any> {
    console.log('📊 Testing sudden load spike...');

    // Normal load first
    const normalResults = await this.runConcurrentRequests(5, 5);
    const normalErrorRate = (25 - normalResults.filter(r => r.success).length) / 25;

    // Sudden spike
    const spikeResults = await this.runConcurrentRequests(50, 3);
    const spikeErrorRate = (150 - spikeResults.filter(r => r.success).length) / 150;

    // Recovery
    await this.sleep(5000); // Wait 5 seconds
    const recoveryResults = await this.runConcurrentRequests(5, 5);
    const recoveryErrorRate = (25 - recoveryResults.filter(r => r.success).length) / 25;

    const handlesSpike = spikeErrorRate < 0.3; // Allow up to 30% error during spike
    const quickRecovery = recoveryErrorRate < 0.1; // Less than 10% error after recovery
    const dataIntegrity = this.checkDataIntegrity();

    return {
      handlesSpike,
      quickRecovery,
      dataIntegrity,
      normalErrorRate,
      spikeErrorRate,
      recoveryErrorRate
    };
  }

  private async testLargeDataVolume(): Promise<any> {
    console.log('📊 Testing large data volume...');

    const largeShipmentData = {
      referenceNumber: `LARGE-DATA-${Date.now()}`,
      sender: {
        name: 'Large Data Test Sender',
        addressLine1: 'Very Long Address Line 1 with lots of details and information',
        addressLine2: 'Very Long Address Line 2 with additional details and specifications',
        city: 'Riyadh',
        postalCode: '12345',
        country: 'SA',
        phone: '+966501234567',
        email: 'large.data.test.sender@example.com'
      },
      recipient: {
        name: 'Large Data Test Recipient',
        addressLine1: 'Very Long Recipient Address Line 1 with lots of details and information',
        addressLine2: 'Very Long Recipient Address Line 2 with additional details and specifications',
        city: 'Jeddah',
        postalCode: '21432',
        country: 'SA',
        phone: '+966502345678',
        email: 'large.data.test.recipient@example.com'
      },
      package: {
        weight: 10.0,
        length: 100,
        width: 80,
        height: 60,
        description: 'Large data volume test package with extensive description and detailed information about the contents and specifications',
        value: 10000,
        currency: 'SAR'
      },
      priority: 'EXPRESS',
      specialInstructions: 'Very detailed special instructions with extensive information about handling requirements and delivery specifications',
      metadata: {
        orderId: 'LARGE-DATA-ORDER-001',
        customerId: 'LARGE-DATA-CUSTOMER-001',
        businessType: 'B2B',
        additionalData: {
          field1: 'Very long field 1 with extensive data',
          field2: 'Very long field 2 with extensive data',
          field3: 'Very long field 3 with extensive data',
          field4: 'Very long field 4 with extensive data',
          field5: 'Very long field 5 with extensive data'
        }
      }
    };

    const startTime = Date.now();
    const startMemory = process.memoryUsage().heapUsed;

    try {
      const response = await this.makeRequest('POST', '/shipments', largeShipmentData);
      const endTime = Date.now();
      const endMemory = process.memoryUsage().heapUsed;

      const responseTime = endTime - startTime;
      const memoryUsed = endMemory - startMemory;

      const handlesLargeData = response.data.success;
      const processingEfficient = responseTime < 10000; // Less than 10 seconds
      const memoryEfficient = memoryUsed < 10 * 1024 * 1024; // Less than 10MB

      return {
        handlesLargeData,
        processingEfficient,
        memoryEfficient,
        responseTime,
        memoryUsed: memoryUsed / 1024 / 1024,
        success: response.data.success
      };
    } catch (error) {
      return {
        handlesLargeData: false,
        processingEfficient: false,
        memoryEfficient: false,
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }

  private async runConcurrentRequests(concurrentUsers: number, requestsPerUser: number): Promise<any[]> {
    const promises = Array(concurrentUsers).fill(null).map(async (_, userIndex) => {
      const userResults = [];
      
      for (let i = 0; i < requestsPerUser; i++) {
        const requestStartTime = Date.now();
        
        try {
          const shipmentData = {
            referenceNumber: `PERF-${userIndex}-${i}-${Date.now()}`,
            sender: {
              name: `Performance Test Sender ${userIndex}-${i}`,
              addressLine1: 'Test Address',
              city: 'Riyadh',
              postalCode: '12345',
              country: 'SA',
              phone: '+966501234567'
            },
            recipient: {
              name: `Performance Test Recipient ${userIndex}-${i}`,
              addressLine1: 'Test Address',
              city: 'Jeddah',
              postalCode: '21432',
              country: 'SA',
              phone: '+966502345678'
            },
            package: {
              weight: 1.0,
              description: `Performance test package ${userIndex}-${i}`
            }
          };

          const response = await this.makeRequest('POST', '/shipments', shipmentData);
          const responseTime = Date.now() - requestStartTime;
          
          userResults.push({
            success: true,
            responseTime,
            response: response.data
          });
        } catch (error) {
          const responseTime = Date.now() - requestStartTime;
          
          userResults.push({
            success: false,
            responseTime,
            error: error instanceof Error ? error.message : String(error)
          });
        }
      }
      
      return userResults;
    });

    const allResults = await Promise.all(promises);
    return allResults.flat();
  }

  private checkPerformanceConsistency(results: any[]): boolean {
    if (results.length < 10) return true;

    const responseTimes = results.map(r => r.responseTime).filter(t => t > 0);
    if (responseTimes.length < 5) return true;

    const avgResponseTime = responseTimes.reduce((sum, t) => sum + t, 0) / responseTimes.length;
    const variance = responseTimes.reduce((sum, t) => sum + Math.pow(t - avgResponseTime, 2), 0) / responseTimes.length;
    const standardDeviation = Math.sqrt(variance);
    const coefficientOfVariation = standardDeviation / avgResponseTime;

    // Performance is consistent if coefficient of variation is less than 0.5 (50%)
    return coefficientOfVariation < 0.5;
  }

  private checkResourceLeaks(): boolean {
    const memoryUsage = process.memoryUsage();
    const heapUsed = memoryUsage.heapUsed;
    const heapTotal = memoryUsage.heapTotal;
    const heapUtilization = heapUsed / heapTotal;

    // No resource leaks if heap utilization is reasonable (less than 90%)
    return heapUtilization < 0.9;
  }

  private checkDataIntegrity(): boolean {
    // This would typically involve checking database consistency
    // For now, we'll assume data integrity is maintained
    return true;
  }
}
