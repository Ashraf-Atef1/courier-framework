#!/usr/bin/env ts-node

import { B2BTestRunner } from './b2b-test-runner';
import { defaultB2BConfig } from './b2b-test.config';
import axios, { AxiosResponse } from 'axios';

/**
 * Debug Test Runner for B2B Tests
 * This script provides detailed debugging information for B2B test failures
 */

class DebugB2BTestRunner extends B2BTestRunner {
  constructor() {
    super();
  }

  /**
   * Make HTTP request with retry logic
   */
  private async makeRequest(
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
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  /**
   * Run tests with enhanced debugging
   */
  public async runDebugTests(): Promise<void> {
    console.log('🔍 Starting B2B Debug Test Suite...\n');
    console.log('=' .repeat(80));
    console.log('ZidShip Courier Framework - B2B Debug Testing Suite');
    console.log('=' .repeat(80));
    console.log(`Base URL: ${this.config.baseUrl}`);
    console.log(`Timeout: ${this.config.timeout}ms`);
    console.log(`Retries: ${this.config.retries}`);
    console.log(`Concurrency: ${this.config.concurrency}`);
    console.log('=' .repeat(80) + '\n');

    // Test basic connectivity first
    await this.testBasicConnectivity();
    
    // Test courier endpoints
    await this.testCourierEndpoints();
    
    // Run integration tests with debugging
    await this.runIntegrationTestsWithDebug();
  }

  /**
   * Test basic connectivity to the application
   */
  private async testBasicConnectivity(): Promise<void> {
    console.log('🌐 Testing Basic Connectivity...\n');
    
    try {
      const response = await this.makeRequest('GET', '/couriers/health/check');
      console.log('✅ Health check endpoint accessible');
      console.log(`   Status: ${response.status}`);
      console.log(`   Response: ${JSON.stringify(response.data, null, 2)}\n`);
    } catch (error) {
      console.error('❌ Health check failed:', error.message);
      console.log('   This indicates the application may not be running or accessible\n');
    }
  }

  /**
   * Test individual courier endpoints
   */
  private async testCourierEndpoints(): Promise<void> {
    console.log('🚚 Testing Courier Endpoints...\n');
    
    const couriers = ['SMSA', 'ARAMEX'];
    
    for (const courier of couriers) {
      try {
        console.log(`Testing ${courier} endpoint...`);
        const response = await this.makeRequest('GET', `/couriers/${courier}`);
        console.log(`✅ ${courier} endpoint accessible`);
        console.log(`   Status: ${response.status}`);
        console.log(`   Provider: ${response.data.data?.provider || response.data.provider || 'N/A'}`);
        console.log(`   Features: ${JSON.stringify(response.data.data?.supportedFeatures || response.data.supportedFeatures || [], null, 2)}`);
        console.log('');
      } catch (error) {
        console.error(`❌ ${courier} endpoint failed:`, error.message);
        if (error.response) {
          console.log(`   Status: ${error.response.status}`);
          console.log(`   Response: ${JSON.stringify(error.response.data, null, 2)}`);
        }
        console.log('');
      }
    }
  }

  /**
   * Run integration tests with detailed debugging
   */
  private async runIntegrationTestsWithDebug(): Promise<void> {
    console.log('🔧 Running Integration Tests with Debug Info...\n');
    
    // Test shipment creation with debugging
    await this.debugShipmentCreation();
    
    // Test courier selection with debugging
    await this.debugCourierSelection();
  }

  /**
   * Debug shipment creation process
   */
  private async debugShipmentCreation(): Promise<void> {
    console.log('📦 Debugging Shipment Creation...\n');
    
    const testData = {
      referenceNumber: `DEBUG-SHIPMENT-${Date.now()}`,
      sender: {
        name: 'Debug Sender',
        addressLine1: 'Test Address',
        city: 'Riyadh',
        postalCode: '12345',
        country: 'SA',
        phone: '+966501234567'
      },
      recipient: {
        name: 'Debug Recipient',
        addressLine1: 'Test Address',
        city: 'Jeddah',
        postalCode: '21432',
        country: 'SA',
        phone: '+966502345678'
      },
      package: {
        weight: 1.0,
        length: 30,
        width: 20,
        height: 10,
        description: 'Debug Package'
      },
      priority: 'STANDARD'
    };

    try {
      console.log('Creating shipment without courier specification...');
      const response = await this.makeRequest('POST', '/shipments', testData);
      console.log('✅ Shipment created successfully');
      console.log(`   Status: ${response.status}`);
      console.log(`   Response: ${JSON.stringify(response.data, null, 2)}\n`);
    } catch (error) {
      console.error('❌ Shipment creation failed:', error.message);
      if (error.response) {
        console.log(`   Status: ${error.response.status}`);
        console.log(`   Response: ${JSON.stringify(error.response.data, null, 2)}`);
      }
      console.log('');
    }

    // Test with specific courier
    try {
      console.log('Creating shipment with SMSA courier...');
      const smsaResponse = await this.makeRequest('POST', '/shipments?courier=SMSA', testData);
      console.log('✅ SMSA shipment created successfully');
      console.log(`   Status: ${smsaResponse.status}`);
      console.log(`   Response: ${JSON.stringify(smsaResponse.data, null, 2)}\n`);
    } catch (error) {
      console.error('❌ SMSA shipment creation failed:', error.message);
      if (error.response) {
        console.log(`   Status: ${error.response.status}`);
        console.log(`   Response: ${JSON.stringify(error.response.data, null, 2)}`);
      }
      console.log('');
    }
  }

  /**
   * Debug courier selection logic
   */
  private async debugCourierSelection(): Promise<void> {
    console.log('🎯 Debugging Courier Selection Logic...\n');
    
    // Test domestic selection
    const domesticData = {
      referenceNumber: `DEBUG-DOMESTIC-${Date.now()}`,
      sender: {
        name: 'Domestic Sender',
        addressLine1: 'Riyadh Street',
        city: 'Riyadh',
        postalCode: '12345',
        country: 'SA',
        phone: '+966501111111'
      },
      recipient: {
        name: 'Domestic Recipient',
        addressLine1: 'Jeddah Street',
        city: 'Jeddah',
        postalCode: '21432',
        country: 'SA',
        phone: '+966502222222'
      },
      package: {
        weight: 1.0,
        length: 30,
        width: 20,
        height: 10,
        description: 'Domestic Package'
      },
      priority: 'STANDARD'
    };

    try {
      console.log('Testing domestic courier selection...');
      const domesticResponse = await this.makeRequest('POST', '/shipments', domesticData);
      console.log('✅ Domestic shipment processed');
      console.log(`   Selected Courier: ${domesticResponse.data.courierProvider || domesticResponse.data.data?.courierProvider || 'N/A'}`);
      console.log(`   Response: ${JSON.stringify(domesticResponse.data, null, 2)}\n`);
    } catch (error) {
      console.error('❌ Domestic courier selection failed:', error.message);
      if (error.response) {
        console.log(`   Status: ${error.response.status}`);
        console.log(`   Response: ${JSON.stringify(error.response.data, null, 2)}`);
      }
      console.log('');
    }

    // Test international selection
    const internationalData = {
      referenceNumber: `DEBUG-INTERNATIONAL-${Date.now()}`,
      sender: {
        name: 'International Sender',
        addressLine1: 'Dubai Street',
        city: 'Dubai',
        postalCode: '12345',
        country: 'AE',
        phone: '+971501111111'
      },
      recipient: {
        name: 'International Recipient',
        addressLine1: 'Riyadh Street',
        city: 'Riyadh',
        postalCode: '54321',
        country: 'SA',
        phone: '+966503333333'
      },
      package: {
        weight: 2.0,
        length: 40,
        width: 30,
        height: 15,
        description: 'International Package'
      },
      priority: 'EXPRESS'
    };

    try {
      console.log('Testing international courier selection...');
      const internationalResponse = await this.makeRequest('POST', '/shipments', internationalData);
      console.log('✅ International shipment processed');
      console.log(`   Selected Courier: ${internationalResponse.data.courierProvider || internationalResponse.data.data?.courierProvider || 'N/A'}`);
      console.log(`   Response: ${JSON.stringify(internationalResponse.data, null, 2)}\n`);
    } catch (error) {
      console.error('❌ International courier selection failed:', error.message);
      if (error.response) {
        console.log(`   Status: ${error.response.status}`);
        console.log(`   Response: ${JSON.stringify(error.response.data, null, 2)}`);
      }
      console.log('');
    }
  }
}

// CLI execution
if (require.main === module) {
  const runner = new DebugB2BTestRunner();
  runner.runDebugTests().catch(console.error);
}
