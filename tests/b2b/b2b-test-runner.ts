import { defaultB2BConfig, B2BTestConfig } from './b2b-test.config';
import { SmsaB2BTests } from './smsa/smsa-b2b-tests';
import { AramexB2BTests } from './aramex/aramex-b2b-tests';
import { IntegrationB2BTests } from './integration/integration-b2b-tests';
import { B2BTestResult } from './b2b-test.base';
import * as fs from 'fs';
import * as path from 'path';

export interface B2BTestSuite {
  name: string;
  description: string;
  tests: B2BTestResult[];
  startTime: Date;
  endTime: Date;
  duration: number;
  summary: {
    total: number;
    passed: number;
    failed: number;
    errors: number;
    skipped: number;
    successRate: number;
  };
}

export class B2BTestRunner {
  protected config: B2BTestConfig;
  private suites: B2BTestSuite[] = [];
  private allResults: B2BTestResult[] = [];

  constructor(config: B2BTestConfig = defaultB2BConfig) {
    this.config = config;
  }

  /**
   * Run all B2B test suites
   */
  public async runAllTests(): Promise<void> {
    console.log('🚀 Starting B2B Test Suite Execution...\n');
    console.log('=' .repeat(60));
    console.log('ZidShip Courier Framework - B2B Testing Suite');
    console.log('=' .repeat(60));
    console.log(`Base URL: ${this.config.baseUrl}`);
    console.log(`Timeout: ${this.config.timeout}ms`);
    console.log(`Retries: ${this.config.retries}`);
    console.log(`Concurrency: ${this.config.concurrency}`);
    console.log('=' .repeat(60) + '\n');

    const startTime = new Date();

    try {
      // Run SMSA B2B Tests
      await this.runTestSuite('SMSA B2B Tests', 'SMSA Express courier B2B integration tests', () => {
        const smsaTests = new SmsaB2BTests(this.config);
        return smsaTests.runTests();
      });

      // Run Aramex B2B Tests
      await this.runTestSuite('Aramex B2B Tests', 'Aramex courier B2B integration tests', () => {
        const aramexTests = new AramexB2BTests(this.config);
        return aramexTests.runTests();
      });

      // Run Integration B2B Tests
      await this.runTestSuite('Integration B2B Tests', 'Cross-courier and system integration B2B tests', () => {
        const integrationTests = new IntegrationB2BTests(this.config);
        return integrationTests.runTests();
      });

      // Generate final report
      this.generateFinalReport();

    } catch (error) {
      console.error('❌ B2B Test Suite execution failed:', error);
      throw error;
    }
  }

  /**
   * Run a specific test suite
   */
  private async runTestSuite(
    name: string, 
    description: string, 
    testFunction: () => Promise<B2BTestResult[]>
  ): Promise<void> {
    console.log(`\n🧪 Running ${name}...`);
    console.log(`📝 ${description}\n`);

    const suiteStartTime = new Date();
    let tests: B2BTestResult[] = [];

    try {
      tests = await testFunction();
      this.allResults.push(...tests);
    } catch (error) {
      console.error(`❌ ${name} failed:`, error);
      tests = [{
        testId: 'SUITE-ERROR',
        testName: `${name} Suite Error`,
        status: 'ERROR',
        duration: Date.now() - suiteStartTime.getTime(),
        startTime: suiteStartTime,
        endTime: new Date(),
        error: error instanceof Error ? error.message : String(error),
        businessContext: 'Test suite execution failed',
        validations: [],
        metrics: { responseTime: 0, memoryUsage: 0, cpuUsage: 0, networkLatency: 0 }
      }];
    }

    const suiteEndTime = new Date();
    const duration = suiteEndTime.getTime() - suiteStartTime.getTime();

    const suite: B2BTestSuite = {
      name,
      description,
      tests,
      startTime: suiteStartTime,
      endTime: suiteEndTime,
      duration,
      summary: this.calculateSuiteSummary(tests)
    };

    this.suites.push(suite);
    this.logSuiteSummary(suite);
  }

  /**
   * Calculate suite summary
   */
  private calculateSuiteSummary(tests: B2BTestResult[]): B2BTestSuite['summary'] {
    const total = tests.length;
    const passed = tests.filter(t => t.status === 'PASS').length;
    const failed = tests.filter(t => t.status === 'FAIL').length;
    const errors = tests.filter(t => t.status === 'ERROR').length;
    const skipped = tests.filter(t => t.status === 'SKIP').length;
    const successRate = total > 0 ? (passed / total) * 100 : 0;

    return {
      total,
      passed,
      failed,
      errors,
      skipped,
      successRate
    };
  }

  /**
   * Log suite summary
   */
  private logSuiteSummary(suite: B2BTestSuite): void {
    const { name, summary, duration } = suite;
    const statusIcon = summary.successRate === 100 ? '✅' : summary.successRate >= 80 ? '⚠️' : '❌';

    console.log(`\n${statusIcon} ${name} Summary:`);
    console.log(`   Total Tests: ${summary.total}`);
    console.log(`   ✅ Passed: ${summary.passed}`);
    console.log(`   ❌ Failed: ${summary.failed}`);
    console.log(`   💥 Errors: ${summary.errors}`);
    console.log(`   ⏭️ Skipped: ${summary.skipped}`);
    console.log(`   📊 Success Rate: ${summary.successRate.toFixed(2)}%`);
    console.log(`   ⏱️ Duration: ${duration}ms`);
  }

  /**
   * Generate final report
   */
  private generateFinalReport(): void {
    const totalTests = this.allResults.length;
    const totalPassed = this.allResults.filter(r => r.status === 'PASS').length;
    const totalFailed = this.allResults.filter(r => r.status === 'FAIL').length;
    const totalErrors = this.allResults.filter(r => r.status === 'ERROR').length;
    const totalSkipped = this.allResults.filter(r => r.status === 'SKIP').length;
    const overallSuccessRate = totalTests > 0 ? (totalPassed / totalTests) * 100 : 0;

    const totalDuration = this.allResults.reduce((sum, r) => sum + r.duration, 0);
    const averageDuration = totalTests > 0 ? totalDuration / totalTests : 0;

    console.log('\n' + '=' .repeat(80));
    console.log('📊 B2B TEST SUITE FINAL REPORT');
    console.log('=' .repeat(80));
    console.log(`📅 Execution Date: ${new Date().toISOString()}`);
    console.log(`🌐 Base URL: ${this.config.baseUrl}`);
    console.log(`⏱️ Total Execution Time: ${totalDuration}ms`);
    console.log(`📈 Average Test Duration: ${averageDuration.toFixed(2)}ms`);
    console.log('');

    // Overall summary
    console.log('📋 OVERALL SUMMARY:');
    console.log(`   Total Test Suites: ${this.suites.length}`);
    console.log(`   Total Tests: ${totalTests}`);
    console.log(`   ✅ Passed: ${totalPassed}`);
    console.log(`   ❌ Failed: ${totalFailed}`);
    console.log(`   💥 Errors: ${totalErrors}`);
    console.log(`   ⏭️ Skipped: ${totalSkipped}`);
    console.log(`   📊 Overall Success Rate: ${overallSuccessRate.toFixed(2)}%`);
    console.log('');

    // Suite breakdown
    console.log('📊 SUITE BREAKDOWN:');
    this.suites.forEach(suite => {
      const statusIcon = suite.summary.successRate === 100 ? '✅' : suite.summary.successRate >= 80 ? '⚠️' : '❌';
      console.log(`   ${statusIcon} ${suite.name}: ${suite.summary.successRate.toFixed(2)}% (${suite.summary.passed}/${suite.summary.total})`);
    });
    console.log('');

    // Failed tests details
    const failedTests = this.allResults.filter(r => r.status === 'FAIL' || r.status === 'ERROR');
    if (failedTests.length > 0) {
      console.log('❌ FAILED TESTS:');
      failedTests.forEach(test => {
        console.log(`   - ${test.testName} (${test.testId}): ${test.error || 'Validation failed'}`);
      });
      console.log('');
    }

    // Business context summary
    console.log('🏢 BUSINESS CONTEXT SUMMARY:');
    const businessContexts = [...new Set(this.allResults.map(r => r.businessContext).filter(Boolean))];
    businessContexts.forEach(context => {
      const contextTests = this.allResults.filter(r => r.businessContext === context);
      const contextPassed = contextTests.filter(r => r.status === 'PASS').length;
      const contextTotal = contextTests.length;
      const contextSuccessRate = contextTotal > 0 ? (contextPassed / contextTotal) * 100 : 0;
      const contextIcon = contextSuccessRate === 100 ? '✅' : contextSuccessRate >= 80 ? '⚠️' : '❌';
      console.log(`   ${contextIcon} ${context}: ${contextSuccessRate.toFixed(2)}% (${contextPassed}/${contextTotal})`);
    });
    console.log('');

    // Performance metrics
    console.log('⚡ PERFORMANCE METRICS:');
    const responseTimes = this.allResults.map(r => r.metrics.responseTime).filter(t => t > 0);
    if (responseTimes.length > 0) {
      const avgResponseTime = responseTimes.reduce((sum, t) => sum + t, 0) / responseTimes.length;
      const maxResponseTime = Math.max(...responseTimes);
      const minResponseTime = Math.min(...responseTimes);
      console.log(`   Average Response Time: ${avgResponseTime.toFixed(2)}ms`);
      console.log(`   Max Response Time: ${maxResponseTime}ms`);
      console.log(`   Min Response Time: ${minResponseTime}ms`);
    }
    console.log('');

    // Save detailed report
    this.saveDetailedReport();

    // Final status
    const finalStatus = overallSuccessRate === 100 ? '✅ ALL TESTS PASSED' : 
                      overallSuccessRate >= 80 ? '⚠️ MOSTLY PASSED' : '❌ TESTS FAILED';
    console.log(`🎯 FINAL STATUS: ${finalStatus}`);
    console.log('=' .repeat(80));
  }

  /**
   * Save detailed report to file
   */
  private saveDetailedReport(): void {
    if (!this.config.monitoring.enabled) return;

    const reportDir = this.config.monitoring.reportPath;
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportFile = path.join(reportDir, `b2b-test-report-${timestamp}.json`);

    const report = {
      metadata: {
        timestamp: new Date().toISOString(),
        baseUrl: this.config.baseUrl,
        config: this.config
      },
      summary: {
        totalSuites: this.suites.length,
        totalTests: this.allResults.length,
        totalPassed: this.allResults.filter(r => r.status === 'PASS').length,
        totalFailed: this.allResults.filter(r => r.status === 'FAIL').length,
        totalErrors: this.allResults.filter(r => r.status === 'ERROR').length,
        totalSkipped: this.allResults.filter(r => r.status === 'SKIP').length,
        overallSuccessRate: this.allResults.length > 0 ? 
          (this.allResults.filter(r => r.status === 'PASS').length / this.allResults.length) * 100 : 0
      },
      suites: this.suites,
      allResults: this.allResults
    };

    try {
      fs.writeFileSync(reportFile, JSON.stringify(report, null, 2));
      console.log(`📄 Detailed report saved to: ${reportFile}`);
    } catch (error) {
      console.error('❌ Failed to save detailed report:', error);
    }
  }

  /**
   * Run specific test suite by name
   */
  public async runSpecificSuite(suiteName: string): Promise<void> {
    console.log(`🎯 Running specific test suite: ${suiteName}\n`);

    switch (suiteName.toLowerCase()) {
      case 'smsa':
        await this.runTestSuite('SMSA B2B Tests', 'SMSA Express courier B2B integration tests', () => {
          const smsaTests = new SmsaB2BTests(this.config);
          return smsaTests.runTests();
        });
        break;

      case 'aramex':
        await this.runTestSuite('Aramex B2B Tests', 'Aramex courier B2B integration tests', () => {
          const aramexTests = new AramexB2BTests(this.config);
          return aramexTests.runTests();
        });
        break;

      case 'integration':
        await this.runTestSuite('Integration B2B Tests', 'Cross-courier and system integration B2B tests', () => {
          const integrationTests = new IntegrationB2BTests(this.config);
          return integrationTests.runTests();
        });
        break;

      default:
        console.error(`❌ Unknown test suite: ${suiteName}`);
        console.log('Available suites: smsa, aramex, integration');
        return;
    }

    this.generateFinalReport();
  }
}

// CLI execution
if (require.main === module) {
  const args = process.argv.slice(2);
  const suiteName = args[0];

  const runner = new B2BTestRunner();

  if (suiteName) {
    runner.runSpecificSuite(suiteName).catch(console.error);
  } else {
    runner.runAllTests().catch(console.error);
  }
}
