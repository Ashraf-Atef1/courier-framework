# 🚚 SMSA Express Integration Guide

This guide explains the complete integration with SMSA Express using their SOAP API.

## 📋 Overview

SMSA Express is a leading courier service in Saudi Arabia. Our integration uses their official SOAP API at `https://track.smsaexpress.com/SECOM/SMSAwebService.asmx`.

## 🔧 Implementation Details

### **SOAP Service Architecture**

```
SmsaCourierService (Main Service)
    ↓
SmsaSoapService (SOAP Client)
    ↓
SMSA Express SOAP API
```

### **Key Components**

1. **`SmsaSoapService`** - Handles SOAP communication
2. **`SmsaCourierService`** - Main courier implementation
3. **SOAP Client** - Uses `soap` library for WSDL communication

## 🚀 API Methods Implemented

### **1. addShip**
- **Purpose**: Create a shipment and get AWB number
- **Method**: `addShipAsync()`
- **Returns**: AWB number and basic shipment info

### **2. addShipPDF**
- **Purpose**: Create a shipment with PDF label
- **Method**: `addShipPDFAsync()`
- **Returns**: AWB number + PDF label data
- **Usage**: Primary method for shipment creation

### **3. getStatus**
- **Purpose**: Get current shipment status
- **Method**: `getStatusAsync()`
- **Returns**: Current status information

### **4. getTracking**
- **Purpose**: Get detailed tracking information
- **Method**: `getTrackingAsync()`
- **Returns**: Complete tracking history

### **5. cancelShipment**
- **Purpose**: Cancel a shipment
- **Method**: `cancelShipmentAsync()`
- **Returns**: Cancellation confirmation

### **6. getShipCharges**
- **Purpose**: Get shipment cost estimate
- **Method**: `getShipChargesAsync()`
- **Returns**: Cost calculation

## 📊 Data Transformation

### **Request Transformation**

Our unified request format is transformed to SMSA SOAP format:

```typescript
// Unified Format
{
  referenceNumber: "REF123",
  sender: {
    name: "John Doe",
    addressLine1: "123 Main St",
    city: "Riyadh",
    postalCode: "12345",
    country: "SA",
    phone: "+966501234567"
  },
  recipient: { /* ... */ },
  package: {
    weight: 2.5,
    description: "Electronics"
  }
}

// SMSA SOAP Format
{
  passKey: "api_key",
  refNo: "REF123",
  sentDate: "2024-01-15",
  cName: "John Doe",
  cAddr1: "123 Main St",
  cCity: "Riyadh",
  cZip: "12345",
  cntry: "SA",
  cMobile: "+966501234567",
  // ... 50+ SMSA-specific fields
}
```

### **Response Transformation**

SMSA SOAP responses are transformed back to our unified format:

```typescript
// SMSA SOAP Response
{
  addShipPDFResult: {
    success: true,
    awbNo: "SMSA123456789",
    cost: 25.50,
    labelData: "base64_pdf_data"
  }
}

// Unified Response
{
  success: true,
  waybillNumber: "SMSA123456789",
  trackingNumber: "SMSA123456789",
  cost: 25.50,
  currency: "SAR",
  labelData: "base64_pdf_data"
}
```

## 🔑 Configuration

### **Environment Variables**

```bash
# SMSA Configuration
SMSA_API_KEY=your_smsa_api_key_here
SMSA_BASE_URL=https://track.smsaexpress.com/SECOM/SMSAwebService.asmx
SMSA_SANDBOX=true
SMSA_TIMEOUT=30000
```

### **SOAP Client Configuration**

```typescript
const client = await soap.createClientAsync(wsdlUrl, {
  timeout: 30000,
  connection_timeout: 30000,
  rejectUnauthorized: false, // For development
});
```

## 📝 SMSA API Parameters

### **Required Parameters**

| Parameter | Description | Example |
|-----------|-------------|---------|
| `passKey` | API authentication key | "your_api_key" |
| `refNo` | Reference number | "REF123" |
| `sentDate` | Shipment date | "2024-01-15" |
| `cName` | Sender name | "John Doe" |
| `cntry` | Sender country | "SA" |
| `cCity` | Sender city | "Riyadh" |
| `cZip` | Sender postal code | "12345" |
| `cMobile` | Sender phone | "+966501234567" |
| `cAddr1` | Sender address | "123 Main St" |
| `PName` | Recipient name | "Jane Smith" |
| `Pcntry` | Recipient country | "SA" |
| `PCity` | Recipient city | "Jeddah" |
| `PZip` | Recipient postal code | "54321" |
| `PMobile` | Recipient phone | "+966509876543" |
| `PAddr1` | Recipient address | "456 Oak Ave" |
| `Weight` | Package weight | 2.5 |
| `Pieces` | Number of pieces | 1 |
| `Cstms` | Package description | "Electronics" |
| `CstmsVl` | Package value | 1500 |

### **Optional Parameters**

| Parameter | Description | Example |
|-----------|-------------|---------|
| `idNo` | Sender ID number | "1234567890" |
| `cPOBox` | Sender PO Box | "12345" |
| `cTel2` | Secondary phone | "+966501234568" |
| `cAddr2` | Secondary address | "Apt 5B" |
| `shipType` | Shipment type | "DLV" (Delivery) |
| `PrefDelvDate` | Preferred delivery date | "2024-01-20" |
| `InsrAmt` | Insurance amount | 100 |
| `COD` | COD flag | 1 |
| `CODAmt` | COD amount | 500 |
| `HomeDelv` | Home delivery flag | 1 |
| `Remarks` | Special instructions | "Handle with care" |
| `SmsaRtrn` | Return required | 0 |

## 🚨 Error Handling

### **Common SMSA Errors**

1. **Authentication Errors**
   - Invalid API key
   - Expired credentials

2. **Validation Errors**
   - Missing required fields
   - Invalid data format
   - Weight/dimension limits exceeded

3. **Service Errors**
   - Service unavailable
   - Network timeouts
   - SOAP parsing errors

### **Error Response Format**

```typescript
{
  success: false,
  error: "SMSA API Error: Invalid API key",
  details: {
    code: "AUTH_ERROR",
    message: "Invalid passKey provided"
  }
}
```

## 🧪 Testing

### **Test Configuration**

```typescript
// Test API key (use SMSA sandbox)
const testConfig = {
  apiKey: 'smsa-test-api-key',
  baseUrl: 'https://track.smsaexpress.com/SECOM/SMSAwebService.asmx',
  sandbox: true,
  timeout: 30000
};
```

### **Test Scenarios**

1. **Valid Shipment Creation**
   - All required fields provided
   - Valid Saudi addresses
   - Within weight/dimension limits

2. **Invalid Shipment Creation**
   - Missing required fields
   - Invalid addresses
   - Exceeded limits

3. **Tracking Tests**
   - Valid AWB number
   - Invalid AWB number
   - Non-existent shipment

4. **Cancellation Tests**
   - Cancel valid shipment
   - Cancel already delivered shipment
   - Cancel non-existent shipment

## 📈 Performance Considerations

### **SOAP Overhead**
- SOAP requests are larger than REST
- XML parsing adds processing time
- Network latency considerations

### **Optimization Strategies**
1. **Connection Pooling**: Reuse SOAP client connections
2. **Timeout Management**: Set appropriate timeouts
3. **Error Retry**: Implement retry logic for transient failures
4. **Caching**: Cache WSDL and client instances

## 🔒 Security

### **API Key Management**
- Store API keys securely
- Use environment variables
- Rotate keys regularly
- Monitor API usage

### **Data Protection**
- Encrypt sensitive data
- Validate all inputs
- Sanitize outputs
- Log security events

## 📋 SMSA Status Mapping

| SMSA Status | Unified Status | Description |
|-------------|----------------|-------------|
| `PENDING` | `PENDING` | Shipment created, awaiting pickup |
| `PICKED_UP` | `PICKED_UP` | Package collected from sender |
| `IN_TRANSIT` | `IN_TRANSIT` | Package in transit |
| `OUT_FOR_DELIVERY` | `OUT_FOR_DELIVERY` | Out for delivery |
| `DELIVERED` | `DELIVERED` | Successfully delivered |
| `FAILED_DELIVERY` | `FAILED_DELIVERY` | Delivery attempt failed |
| `RETURNED` | `RETURNED` | Package returned to sender |
| `CANCELLED` | `CANCELLED` | Shipment cancelled |

## 🚀 Usage Examples

### **Create Shipment**

```typescript
const shipment = await smsaCourier.createShipment({
  referenceNumber: "REF123",
  sender: {
    name: "Ahmed Al-Rashid",
    addressLine1: "King Fahd Road, Building 123",
    city: "Riyadh",
    postalCode: "12345",
    country: "SA",
    phone: "+966501234567"
  },
  recipient: {
    name: "Sara Al-Mansouri",
    addressLine1: "Prince Mohammed bin Abdulaziz Street",
    city: "Jeddah",
    postalCode: "54321",
    country: "SA",
    phone: "+966509876543"
  },
  package: {
    weight: 2.5,
    description: "Electronics and documents",
    value: 1500
  },
  codAmount: 500,
  specialInstructions: "Handle with care"
});
```

### **Track Shipment**

```typescript
const tracking = await smsaCourier.trackShipment("SMSA123456789");
console.log(tracking.status); // "IN_TRANSIT"
console.log(tracking.events); // Array of tracking events
```

### **Cancel Shipment**

```typescript
const cancellation = await smsaCourier.cancelShipment("SMSA123456789", "Customer request");
console.log(cancellation.success); // true
```

## 🔍 Troubleshooting

### **Common Issues**

1. **SOAP Client Initialization Failed**
   - Check WSDL URL accessibility
   - Verify network connectivity
   - Check SSL certificate issues

2. **Authentication Errors**
   - Verify API key is correct
   - Check if key is active
   - Ensure proper key format

3. **Validation Errors**
   - Check required field mapping
   - Verify data format compliance
   - Ensure Saudi addresses only

4. **Network Timeouts**
   - Increase timeout values
   - Check network stability
   - Implement retry logic

### **Debug Mode**

Enable debug logging to troubleshoot issues:

```typescript
// Enable SOAP debug logging
const client = await soap.createClientAsync(wsdlUrl, {
  timeout: 30000,
  debug: true, // Enable debug logging
  rejectUnauthorized: false
});
```

## 📚 Additional Resources

- **SMSA Express Website**: https://www.smsaexpress.com
- **SOAP API Documentation**: https://track.smsaexpress.com/SECOM/SMSAwebService.asmx
- **WSDL Definition**: https://track.smsaexpress.com/SECOM/SMSAwebService.asmx?WSDL
- **Integration Support**: Contact SMSA Express support team

## 🎯 Best Practices

1. **Always use addShipPDF** for shipment creation to get labels
2. **Implement proper error handling** for all SOAP calls
3. **Cache SOAP client instances** to avoid recreation overhead
4. **Validate all inputs** before sending to SMSA API
5. **Monitor API usage** and implement rate limiting
6. **Use appropriate timeouts** for different operations
7. **Log all API interactions** for debugging and monitoring
8. **Test thoroughly** in sandbox environment before production

---

**Happy Shipping with SMSA! 🚚**

