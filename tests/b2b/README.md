# ZidShip Courier Framework - B2B Testing Suite

This comprehensive B2B testing suite validates the ZidShip Courier Framework's business-to-business integration capabilities, ensuring reliable and robust courier services for enterprise clients.

## 🎯 Overview

The B2B testing suite covers:
- **SMSA Express Integration**: Domestic Saudi Arabia courier services
- **Aramex Integration**: International and MENA region courier services
- **Cross-Courier Integration**: Multi-courier workflows and auto-selection
- **Performance Testing**: Load, stress, and endurance testing
- **Business Process Testing**: End-to-end B2B workflows

## 📁 Structure

```
tests/b2b/
├── b2b-test.config.ts          # Test configuration and interfaces
├── b2b-test.base.ts            # Base test class with common functionality
├── b2b-test-runner.ts          # Main test runner and orchestration
├── data/
│   └── b2b-test-data.ts        # Comprehensive test data sets
├── smsa/
│   └── smsa-b2b-tests.ts       # SMSA-specific B2B tests
├── aramex/
│   └── aramex-b2b-tests.ts     # Aramex-specific B2B tests
├── integration/
│   └── integration-b2b-tests.ts # Cross-courier integration tests
├── performance/
│   └── performance-b2b-tests.ts # Performance and load testing
└── reports/                    # Generated test reports
```

## 🚀 Quick Start

### Prerequisites

1. **Application Running**: Ensure the ZidShip application is running on `http://localhost:3000`
2. **Database**: PostgreSQL database should be accessible
3. **RabbitMQ**: Message queue should be running
4. **Dependencies**: Install required packages

```bash
npm install
```

### Running Tests

#### Run All B2B Tests
```bash
npm run test:b2b
```

#### Run Specific Test Suites
```bash
# SMSA B2B Tests
npm run test:b2b:smsa

# Aramex B2B Tests
npm run test:b2b:aramex

# Integration Tests
npm run test:b2b:integration

# Performance Tests
npm run test:b2b:performance
```

#### Run with Custom Configuration
```bash
# Using ts-node directly
ts-node tests/b2b/b2b-test-runner.ts

# Run specific suite
ts-node tests/b2b/b2b-test-runner.ts smsa
```

## 📊 Test Categories

### 1. SMSA B2B Tests
- **Health Check**: Verify SMSA service availability
- **Capabilities**: Test supported B2B features
- **Shipment Creation**: Various B2B shipment scenarios
- **Error Handling**: Invalid data and edge cases
- **Performance**: Response time and concurrent requests

**Business Scenarios:**
- Domestic express document delivery
- COD (Cash on Delivery) shipments
- Heavy package handling
- Insurance and special handling

### 2. Aramex B2B Tests
- **Health Check**: Verify Aramex service availability
- **Capabilities**: Test international shipping features
- **Shipment Creation**: Cross-border B2B shipments
- **Error Handling**: Unsupported countries and validation
- **Performance**: International shipping performance

**Business Scenarios:**
- International express trade
- MENA region shipments
- Heavy international machinery
- Customs and documentation

### 3. Integration B2B Tests
- **End-to-End Workflows**: Complete B2B shipment lifecycle
- **Multi-Courier Workflows**: Cross-courier operations
- **Auto Courier Selection**: Intelligent courier selection logic
- **Data Consistency**: Cross-service data integrity
- **System Integration**: Database, queue, and API integration

**Business Scenarios:**
- Complete B2B order processing
- Multi-courier shipment management
- Error recovery and retry mechanisms
- Transaction rollback testing

### 4. Performance B2B Tests
- **Load Testing**: Normal and peak load conditions
- **Stress Testing**: High concurrency and memory pressure
- **Endurance Testing**: Long-running operations
- **Spike Testing**: Sudden load increases
- **Volume Testing**: Large data processing

## 🔧 Configuration

### Test Configuration
Edit `b2b-test.config.ts` to customize test parameters:

```typescript
export const defaultB2BConfig: B2BTestConfig = {
  baseUrl: 'http://localhost:3000/api/v1',
  timeout: 30000,
  retries: 3,
  concurrency: 5,
  // ... other configuration options
};
```

### Environment Variables
Set these environment variables for testing:

```bash
# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USERNAME=postgres
POSTGRES_PASSWORD=topsecret
POSTGRES_DATABASE=zidship_courier

# RabbitMQ
RABBITMQ_HOST=localhost
RABBITMQ_PORT=5672
RABBITMQ_USERNAME=guest
RABBITMQ_PASSWORD=guest
RABBITMQ_VHOST=/

# Courier APIs (for real testing)
SMSA_PASSKEY=your-smsa-passkey
SMSA_CUSTOMER_ID=your-smsa-customer-id
ARAMEX_USERNAME=your-aramex-username
ARAMEX_PASSWORD=your-aramex-password
ARAMEX_ACCOUNT_NUMBER=your-aramex-account
ARAMEX_ACCOUNT_PIN=your-aramex-pin
ARAMEX_ACCOUNT_ENTITY=your-aramex-entity
ARAMEX_ACCOUNT_COUNTRY_CODE=your-aramex-country
```

## 📈 Test Reports

### Console Output
Tests provide real-time console output with:
- ✅ Passed tests
- ❌ Failed tests
- 💥 Error tests
- ⏭️ Skipped tests
- 📊 Performance metrics

### Detailed Reports
JSON reports are generated in `tests/b2b/reports/` with:
- Test execution details
- Performance metrics
- Error analysis
- Business context summaries

### Report Structure
```json
{
  "metadata": {
    "timestamp": "2024-01-15T10:30:00.000Z",
    "baseUrl": "http://localhost:3000/api/v1"
  },
  "summary": {
    "totalTests": 50,
    "totalPassed": 48,
    "totalFailed": 2,
    "overallSuccessRate": 96.0
  },
  "suites": [...],
  "allResults": [...]
}
```

## 🏢 Business Context Testing

### B2B Scenarios Covered
1. **Document Delivery**: Express document delivery for corporate clients
2. **COD Shipments**: Cash on Delivery for B2B transactions
3. **International Trade**: Cross-border B2B shipments
4. **Heavy Machinery**: Industrial equipment shipping
5. **Insurance**: High-value item protection
6. **Customs**: International trade documentation

### Validation Rules
Each test includes comprehensive validation:
- **Success Criteria**: Expected response structure
- **Business Rules**: Domain-specific validations
- **Performance**: Response time and throughput
- **Data Integrity**: Cross-service consistency

## 🔍 Debugging

### Enable Debug Logging
```bash
DEBUG=b2b:* npm run test:b2b
```

### View Detailed Logs
Tests include detailed logging for:
- Request/response data
- Validation results
- Performance metrics
- Error details

### Common Issues
1. **Connection Refused**: Ensure application is running
2. **Database Errors**: Check PostgreSQL connection
3. **Queue Errors**: Verify RabbitMQ is running
4. **API Errors**: Check courier API credentials

## 📚 Test Data

### Realistic B2B Data
Test data includes:
- **Corporate Addresses**: Real business locations
- **Contact Information**: Valid phone numbers and emails
- **Package Details**: Various weights and dimensions
- **Business Metadata**: Order IDs, customer IDs, business types

### Data Customization
Modify `b2b-test-data.ts` to:
- Add new test scenarios
- Update business contexts
- Customize validation rules
- Add new courier integrations

## 🚀 Continuous Integration

### GitHub Actions
```yaml
name: B2B Tests
on: [push, pull_request]
jobs:
  b2b-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm run test:b2b
```

### Docker Testing
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["npm", "run", "test:b2b"]
```

## 📞 Support

For issues with B2B testing:
1. Check the console output for error details
2. Review the generated test reports
3. Verify application and service status
4. Check configuration and environment variables

## 🔄 Maintenance

### Regular Updates
- Update test data for new business scenarios
- Add tests for new courier integrations
- Update performance benchmarks
- Review and update validation rules

### Monitoring
- Track test execution times
- Monitor success rates
- Analyze failure patterns
- Update test coverage

---

**Note**: This B2B testing suite is designed to ensure the ZidShip Courier Framework meets enterprise-grade reliability and performance standards for business-to-business courier services.
