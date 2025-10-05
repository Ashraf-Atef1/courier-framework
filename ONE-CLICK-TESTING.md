# 🚀 One-Click Testing Guide

This guide shows you how to test the entire ZidShip Courier Framework with just one click using mock data and the centralized Swagger documentation system.

> **📖 Main Documentation**: See [README.md](./README.md) for complete project documentation.

## 🎯 Quick Start

### Option 1: Node.js Script (Recommended)
```bash
# Start the application
npm run start:dev

# In another terminal, run all tests
npm run test:all
```

### Option 2: Postman Collection
1. Import `ZidShip-Courier-Framework.postman_collection.json` into Postman
2. Click "Run" on the "Complete Test Suite" folder
3. Watch all tests execute automatically!

### Option 3: Swagger UI Testing
1. Start the application: `npm run start:dev`
2. Open Swagger UI: http://localhost:3000/api/v1/docs
3. Use the interactive API documentation to test endpoints
4. All endpoints are documented with examples and descriptions

### Option 4: Health Check Testing
1. Start the application: `npm run start:dev`
2. Test health endpoints:
   - Basic health: `curl http://localhost:3000/api/v1/health`
   - Detailed health: `curl http://localhost:3000/api/v1/health/detailed`
   - Readiness probe: `curl http://localhost:3000/api/v1/health/ready`
   - Liveness probe: `curl http://localhost:3000/api/v1/health/live`

## 📋 What Gets Tested

The one-click test suite runs **12 comprehensive tests**:

### 🏥 Health & Configuration (Tests 1-4)
1. **Health Check** - Verify application is running
2. **Get All Couriers** - List available courier providers
3. **Get SMSA Details** - SMSA courier configuration
4. **Get Aramex Details** - Aramex courier configuration

### 📦 Shipment Management (Tests 5-6)
5. **Create SMSA Shipment** - Create domestic Saudi shipment
6. **Create Aramex Shipment** - Create international shipment

### 📍 Tracking & Labels (Tests 7-10)
7. **Track SMSA Shipment** - Get tracking information
8. **Track Aramex Shipment** - Get tracking information
9. **Print SMSA Label** - Generate shipping label
10. **Print Aramex Label** - Generate shipping label

### ❌ Cancellation (Tests 11-12)
11. **Cancel SMSA Shipment** - Cancel domestic shipment
12. **Cancel Aramex Shipment** - Cancel international shipment

## 🔧 Mock Data Features

### ✅ **No API Keys Required**
- All tests use mock services
- No real courier API credentials needed
- Perfect for development and testing

### ✅ **Realistic Test Data**
- **SMSA Waybills**: `SMSA123456789` format
- **Aramex Waybills**: `ARAMEX123456789` format
- **Tracking Events**: Realistic status updates and locations
- **Labels**: Base64 encoded mock PDF data
- **Costs**: Mock pricing in appropriate currencies

### ✅ **Full Functionality**
- All courier operations work with mock data
- Same API endpoints as production
- Same request/response formats
- Complete error handling

## 📊 Test Results

### Node.js Script Output
```
🚀 Starting ZidShip Complete Test Suite
============================================================
📋 Testing with Mock Data - No API Keys Required!
============================================================

📋 Test 1/12: Health Check
✅ Health Check - PASSED (200) - 45ms

📋 Test 2/12: Get All Couriers
✅ Get All Couriers - PASSED (200) - 23ms

📋 Test 3/12: Get SMSA Courier Details
✅ Get SMSA Courier Details - PASSED (200) - 18ms

📋 Test 4/12: Get Aramex Courier Details
✅ Get Aramex Courier Details - PASSED (200) - 19ms

📋 Test 5/12: Create SMSA Shipment
✅ Create SMSA Shipment - PASSED (201) - 156ms
   📦 SMSA Waybill: SMSA123456789

📋 Test 6/12: Create Aramex Shipment
✅ Create Aramex Shipment - PASSED (201) - 142ms
   📦 Aramex Waybill: ARAMEX123456789

📋 Test 7/12: Track SMSA Shipment
✅ Track SMSA Shipment - PASSED (200) - 67ms
   📍 Status: PICKED_UP

📋 Test 8/12: Track Aramex Shipment
✅ Track Aramex Shipment - PASSED (200) - 71ms
   📍 Status: IN_TRANSIT

📋 Test 9/12: Print SMSA Label
✅ Print SMSA Label - PASSED (200) - 34ms
   🏷️ Label data available (1024 chars)

📋 Test 10/12: Print Aramex Label
✅ Print Aramex Label - PASSED (200) - 38ms
   🏷️ Label data available (1024 chars)

📋 Test 11/12: Cancel SMSA Shipment
✅ Cancel SMSA Shipment - PASSED (200) - 89ms
   🔄 Cancellation ID: CANCEL-SMSA123456789

📋 Test 12/12: Cancel Aramex Shipment
✅ Cancel Aramex Shipment - PASSED (200) - 92ms
   🔄 Cancellation ID: CANCEL-ARAMEX123456789

============================================================
🎉 TEST SUITE COMPLETED!
============================================================
📊 Total Tests: 12
✅ Passed: 12
❌ Failed: 0
📈 Success Rate: 100%
============================================================
🎊 All tests completed successfully!
✨ ZidShip Courier Framework is working perfectly!
🔧 Mock data integration is functioning correctly!
============================================================
```

## 🛠️ Available Commands

```bash
# Run all tests (comprehensive suite)
npm run test:all

# Run mock API tests (simpler version)
npm run test:mock

# Run unit tests
npm test

# Run tests with coverage
npm run test:cov

# Start development server
npm run start:dev
```

## 📁 Files Created

- **`ZidShip-Run-All-Tests.postman_collection.json`** - Complete Postman collection
- **`run-all-tests.js`** - Node.js test runner script
- **`test-mock-apis.js`** - Simple mock API tester
- **`test-postman-mock.js`** - Postman-style mock tester

## 🎯 Benefits

### ✅ **One-Click Testing**
- Run entire test suite with single command
- No manual setup required
- Perfect for CI/CD pipelines

### ✅ **Mock Data Integration**
- No external API dependencies
- Consistent test results
- Fast execution

### ✅ **Comprehensive Coverage**
- All API endpoints tested
- All courier providers tested
- All operations tested

### ✅ **Developer Friendly**
- Clear console output
- Detailed error messages
- Success/failure tracking

## 🚨 Troubleshooting

### Application Not Running
```bash
# Make sure the app is running
npm run start:dev

# Check if port 3000 is available
lsof -ti:3000
```

### Database Issues
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Check database exists
psql -U postgres -c "\l" | grep zidship_courier
```

### Port Already in Use
```bash
# Kill process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run start:dev
```

## 🎉 Success!

When all tests pass, you'll see:
- ✅ 12/12 tests passed
- 📈 100% success rate
- 🎊 All functionality working
- 🔧 Mock data integration confirmed

Your ZidShip Courier Framework is ready for production! 🚀
