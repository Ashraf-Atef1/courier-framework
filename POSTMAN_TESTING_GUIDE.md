# 📮 Postman Testing Guide

This guide explains how to use the Postman collection to test the entire ZidShip Courier Framework API with its centralized Swagger documentation system.

> **📖 Main Documentation**: See [README.md](./README.md) for complete project documentation.

## 📁 Files Included

- **`ZidShip-Courier-Framework.postman_collection.json`** - Complete Postman collection
- **`POSTMAN_TESTING_GUIDE.md`** - This guide
- **`SWAGGER_CONFIGURATION.md`** - Documentation about the centralized Swagger system

## 🚀 Quick Start

### Option 1: Postman Collection (Recommended)

1. **Import Collection**
   - Open Postman
   - Click "Import" button
   - Select `ZidShip-Courier-Framework.postman_collection.json`
   - The collection will be imported with all requests organized

2. **Set Environment Variables**
   - The collection uses variables that are pre-configured:
     - `baseUrl`: `http://localhost:3000`
     - `apiPrefix`: `/api/v1`
     - `waybillNumber`: Auto-populated after creating shipments
     - `trackingNumber`: Auto-populated after creating shipments

3. **Start Testing**
   - Ensure your application is running: `npm run start:dev`
   - Access Swagger documentation: http://localhost:3000/api/v1/docs
   - Run the collection or individual requests
   - The collection includes pre-request and test scripts for automation
   - **Note**: For development/testing, ensure `DB_DROP_SCHEMA=true` in your `.env` file for clean database state

### Option 2: Node.js Test Script

1. **Install Dependencies**
   ```bash
   npm install axios
   ```

2. **Run the Test Script**
   ```bash
   node test-api.js
   ```

## 📋 Collection Structure

### 🏥 Health Check
- **Application Health** - Verify the API is running

### 📦 Couriers
- **List All Couriers** - Get all available couriers (SMSA, Aramex)
- **Get Courier Details** - Individual courier capabilities
- **Get Couriers by Feature** - Filter by express, international, COD, etc.
- **Get Best Courier** - Smart courier selection based on criteria

### 📮 Shipments - SMSA
- **Create SMSA Shipment** - Saudi domestic shipment
- **Track SMSA Shipment** - Track shipment status
- **Get SMSA Details** - Detailed shipment information
- **Print SMSA Label** - Generate shipping label
- **Get SMSA Events** - All tracking events

### 📮 Shipments - Aramex
- **Create Aramex Shipment** - MENA region express shipment
- **Track Aramex Shipment** - Track shipment status
- **Cancel Aramex Shipment** - Cancel shipment (supports cancellation)


### 🧪 Error Testing
- **Invalid Courier** - Test error handling
- **Validation Error** - Test input validation
- **Non-existent Shipment** - Test error responses

### 📊 Performance Testing
- **Load Test** - Multiple shipments with random data

## 🎯 Test Scenarios

### 1. **Health Check**
```bash
GET /api/v1/couriers/health/check
```
**Expected**: 200 OK with health status

### 2. **Courier Discovery**
```bash
GET /api/v1/couriers
```
**Expected**: List of 2 couriers (SMSA, Aramex)

### 3. **Smart Courier Selection**
```bash
POST /api/v1/couriers/best
{
  "features": ["express", "international"],
  "senderCountry": "US",
  "recipientCountry": "GB",
  "weight": 2.5,
  "priority": "EXPRESS"
}
```
**Expected**: Aramex selected (MENA coverage)

### 4. **MENA Region Selection**
```bash
POST /api/v1/couriers/best
{
  "features": ["cod", "saturday_delivery"],
  "senderCountry": "AE",
  "recipientCountry": "SA",
  "weight": 1.5,
  "priority": "STANDARD"
}
```
**Expected**: Aramex selected (MENA expertise)

### 5. **Saudi Domestic Selection**
```bash
POST /api/v1/couriers/best
{
  "features": ["cod", "insurance"],
  "senderCountry": "SA",
  "recipientCountry": "SA",
  "weight": 0.5,
  "priority": "STANDARD"
}
```
**Expected**: SMSA selected (Saudi focus)

## 🔧 Features Tested

### ✅ **Core Functionality**
- [x] Health monitoring
- [x] Courier discovery and capabilities
- [x] Smart courier selection
- [x] Shipment creation for all couriers
- [x] Shipment tracking and status updates
- [x] Label generation and printing
- [x] Shipment cancellation (where supported)
- [x] Error handling and validation

### ✅ **Courier-Specific Features**
- [x] **SMSA**: Saudi domestic, COD, insurance
- [x] **Aramex**: MENA region, express, Saturday delivery

### ✅ **Validation Testing**
- [x] Weight limits (SMSA: 30kg, Aramex: 50kg)
- [x] Dimension limits (SMSA: 120cm, Aramex: 150cm)
- [x] Geographic restrictions
- [x] Required field validation
- [x] COD amount limits

## 🚨 Error Scenarios

### 1. **Invalid Courier Provider**
```json
{
  "courierProvider": "INVALID_COURIER"
}
```
**Expected**: 400 Bad Request with validation error

### 2. **Validation Errors**
```json
{
  "package": {
    "weight": 100,  // Exceeds limits
    "length": 300   // Exceeds dimensions
  }
}
```
**Expected**: 400 Bad Request with specific validation messages

### 3. **Non-existent Shipment**
```bash
GET /api/v1/shipments/INVALID123/track
```
**Expected**: 404 Not Found

## 📊 Performance Testing

The collection includes performance tests that:
- Measure response times (should be < 5 seconds)
- Test concurrent requests
- Validate response structure
- Generate random test data

## 🔄 Automated Testing

### Pre-request Scripts
- Set timestamps for unique reference numbers
- Generate random test data
- Set collection variables

### Test Scripts
- Validate response times
- Check response structure
- Auto-populate waybill numbers
- Log test results

## 🎯 Expected Results

### **All Tests Should Pass**
- ✅ Health check: Application running
- ✅ Courier discovery: 3 couriers available
- ✅ Smart selection: Correct courier chosen
- ✅ Shipment creation: Waybill numbers generated
- ✅ Tracking: Status updates retrieved
- ✅ Error handling: Proper error responses

### **Sample Output**
```json
{
  "success": true,
  "data": {
    "waybillNumber": "SMSA123456789",
    "trackingNumber": "SMSA123456789",
    "courierProvider": "SMSA",
    "estimatedDeliveryDate": "2024-01-15T00:00:00Z",
    "cost": 25.50,
    "currency": "SAR"
  }
}
```

## 🚀 Running the Tests

### **One-Click Testing**
1. Import the Postman collection
2. Click "Run Collection" button
3. All tests will execute automatically
4. View results in the test results panel

### **Individual Testing**
1. Select any request from the collection
2. Click "Send" button
3. View response and test results
4. Check the console for logs

## 📝 Notes

- **Waybill Numbers**: Automatically captured and reused for tracking
- **Error Testing**: Includes both positive and negative test cases
- **Performance**: Response times monitored and validated
- **Logging**: Detailed logs for debugging and monitoring
- **Variables**: Dynamic data generation for realistic testing

## 🎉 Success Criteria

The API is working correctly when:
- ✅ All health checks pass
- ✅ All 3 couriers are discoverable
- ✅ Smart courier selection works
- ✅ Shipments can be created for all couriers
- ✅ Tracking and labels work
- ✅ Error handling is proper
- ✅ Response times are acceptable

---

**Happy Testing! 🚀**

For any issues or questions, check the application logs or contact the development team.

