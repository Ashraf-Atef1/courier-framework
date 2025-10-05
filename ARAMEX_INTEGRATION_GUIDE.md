# Aramex Integration Guide

This guide provides comprehensive information about integrating with the Aramex Shipping Services API according to the official documentation.

## Overview

Aramex is a leading logistics and transportation solutions provider in the Middle East and North Africa (MENA) region. The integration uses SOAP-based web services for all operations.

## API Information

- **Protocol**: SOAP (Simple Object Access Protocol)
- **Authentication**: Username/Password + Account Number/PIN
- **Base URL (Testing)**: `https://ws.dev.aramex.net/shippingapi.v2/shipping/service_1_0.svc`
- **Base URL (Production)**: `https://ws.aramex.net/shippingapi.v2/shipping/service_1_0.svc`
- **WSDL URL**: `https://ws.dev.aramex.net/shippingapi.v2/shipping/service_1_0.svc?wsdl`

## Available Methods

### 1. CreateShipments
Creates shipments with full details including shipper, consignee, and package information.

**Request Structure**:
```xml
<CreateShipments>
  <ClientInfo>
    <UserName>your_username</UserName>
    <Password>your_password</Password>
    <Version>1.0</Version>
    <AccountNumber>20016</AccountNumber>
    <AccountPin>331421</AccountPin>
    <AccountEntity>AMM</AccountEntity>
    <AccountCountryCode>JO</AccountCountryCode>
    <Source>24</Source>
  </ClientInfo>
  <Transaction>
    <Reference1>REF001</Reference1>
    <Reference2></Reference2>
    <Reference3></Reference3>
    <Reference4></Reference4>
    <Reference5></Reference5>
  </Transaction>
  <Shipments>
    <!-- Shipment details -->
  </Shipments>
  <LabelInfo>
    <ReportID>9201</ReportID>
    <ReportType>URL</ReportType>
  </LabelInfo>
</CreateShipments>
```

### 2. PrintLabel
Generates shipping labels for existing shipments.

**Request Structure**:
```xml
<PrintLabel>
  <ClientInfo><!-- Same as above --></ClientInfo>
  <Transaction><!-- Same as above --></Transaction>
  <ShipmentNumber>123456789</ShipmentNumber>
  <ProductGroup>EXP</ProductGroup>
  <OriginEntity>AMM</OriginEntity>
  <LabelInfo>
    <ReportID>9201</ReportID>
    <ReportType>URL</ReportType>
  </LabelInfo>
</PrintLabel>
```

### 3. CreatePickup
Creates pickup requests for shipments.

### 4. CancelPickup
Cancels existing pickup requests.

### 5. ReserveShipmentNumberRange
Reserves a range of shipment numbers.

### 6. GetLastShipmentsNumbersRange
Gets the last reserved shipment number range.

### 7. ScheduleDelivery
Schedules delivery at specific time and location.

## Data Structures

### ClientInfo
Required authentication information for all requests.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| UserName | String | Yes | Username from Aramex registration |
| Password | String | Yes | Password from Aramex registration |
| Version | String | Yes | API version (1.0) |
| AccountNumber | String | Yes | Your Aramex account number |
| AccountPin | String | Yes | Your Aramex account PIN |
| AccountEntity | String | Yes | Entity code (e.g., AMM for Amman) |
| AccountCountryCode | String | Yes | Two-letter country code |
| Source | Integer | Yes | Source identifier (default: 24) |

### Shipment Structure
Complete shipment information including shipper, consignee, and package details.

#### Shipper/Consignee Structure
```xml
<Shipper>
  <Reference1>Company Reference</Reference1>
  <Reference2></Reference2>
  <AccountNumber>20016</AccountNumber>
  <PartyAddress>
    <Line1>Address Line 1</Line1>
    <Line2>Address Line 2</Line2>
    <Line3></Line3>
    <City>City Name</City>
    <StateOrProvinceCode>State Code</StateOrProvinceCode>
    <PostCode>Postal Code</PostCode>
    <CountryCode>Country Code</CountryCode>
  </PartyAddress>
  <Contact>
    <Department></Department>
    <PersonName>Contact Person</PersonName>
    <Title></Title>
    <CompanyName>Company Name</CompanyName>
    <PhoneNumber1>Phone Number</PhoneNumber1>
    <PhoneNumber1Ext></PhoneNumber1Ext>
    <PhoneNumber2></PhoneNumber2>
    <PhoneNumber2Ext></PhoneNumber2Ext>
    <FaxNumber></FaxNumber>
    <CellPhone>Mobile Number</CellPhone>
    <EmailAddress>email@example.com</EmailAddress>
    <Type></Type>
  </Contact>
</Shipper>
```

#### Shipment Details
```xml
<Details>
  <Dimensions>
    <Length>10.0</Length>
    <Width>10.0</Width>
    <Height>10.0</Height>
    <Unit>CM</Unit>
  </Dimensions>
  <ActualWeight>
    <Value>1.5</Value>
    <Unit>KG</Unit>
  </ActualWeight>
  <ProductGroup>EXP</ProductGroup>
  <ProductType>OND</ProductType>
  <PaymentType>P</PaymentType>
  <PaymentOptions>CASH</PaymentOptions>
  <Services></Services>
  <NumberOfPieces>1</NumberOfPieces>
  <DescriptionOfGoods>General Merchandise</DescriptionOfGoods>
  <GoodsOriginCountry>JO</GoodsOriginCountry>
  <CustomsValueAmount>
    <CurrencyCode>USD</CurrencyCode>
    <Value>100.00</Value>
  </CustomsValueAmount>
  <CashOnDeliveryAmount>
    <CurrencyCode>USD</CurrencyCode>
    <Value>50.00</Value>
  </CashOnDeliveryAmount>
  <InsuranceAmount>
    <CurrencyCode>USD</CurrencyCode>
    <Value>100.00</Value>
  </InsuranceAmount>
  <Items>
    <PackageType>Box</PackageType>
    <Quantity>1</Quantity>
    <Weight>
      <Value>1.5</Value>
      <Unit>KG</Unit>
    </Weight>
    <Comments>Package comments</Comments>
  </Items>
</Details>
```

## Product Types and Groups

### Product Groups
- **EXP**: Express (International)
- **DOM**: Domestic

### Product Types
- **PDX**: Priority Document Express
- **PPX**: Priority Parcel Express
- **PLX**: Priority Letter Express
- **DDX**: Deferred Document Express
- **DPX**: Deferred Parcel Express
- **GDX**: Ground Document Express
- **GPX**: Ground Parcel Express
- **EPX**: Economy Parcel Express
- **OND**: Overnight Document

## Payment Methods

### Payment Types
- **P**: Prepaid (Shipper pays)
- **C**: Collect (Consignee pays)
- **3**: Third Party (Third party pays)

### Payment Options
- **CASH**: Cash
- **ACCT**: Account
- **PPST**: Prepaid Stock
- **CRDT**: Credit
- **ASCC**: Account Shipper (requires shipper account)
- **ARCC**: Account Receiver (requires consignee account)

## Service Codes

- **CODS**: Cash on Delivery
- **FIRST**: First Delivery
- **FRDM**: Free Domicile
- **HFPU**: Hold for Pickup
- **NOON**: Noon Delivery
- **SIG**: Signature Required

## Supported Countries

Aramex supports shipments within the MENA region:
- **SA**: Saudi Arabia
- **AE**: United Arab Emirates
- **EG**: Egypt
- **JO**: Jordan
- **LB**: Lebanon
- **KW**: Kuwait
- **QA**: Qatar
- **BH**: Bahrain
- **OM**: Oman
- **IQ**: Iraq
- **SY**: Syria
- **YE**: Yemen

## Error Handling

The API returns detailed error information in the response:

```xml
<CreateShipmentsResult>
  <HasErrors>true</HasErrors>
  <Notifications>
    <Notification>
      <Code>ERR01</Code>
      <Message>Invalid username or password</Message>
    </Notification>
  </Notifications>
  <ProcessedShipments>
    <!-- Processed shipment details -->
  </ProcessedShipments>
</CreateShipmentsResult>
```

## Testing Credentials

For testing purposes, you can use these credentials:
- **Username**: Your registered email
- **Password**: Your registered password
- **Account Number**: 20016
- **Account PIN**: 331421
- **Account Entity**: AMM
- **Account Country Code**: JO

## Implementation Notes

1. **SOAP Client**: Use a SOAP client library (like `soap` for Node.js)
2. **WSDL**: Always use the WSDL URL for client generation
3. **Error Handling**: Check `HasErrors` flag in responses
4. **Validation**: Validate all required fields before sending requests
5. **Testing**: Always test with sandbox environment first
6. **Production**: Contact Aramex for production credentials

## Rate Limits and Constraints

- **Maximum Weight**: 50kg
- **Maximum Dimensions**: 150cm (length, width, height)
- **Maximum COD Amount**: $10,000 USD
- **File Attachments**: Maximum 2MB per file
- **Request Timeout**: 30 seconds recommended

## Security

- All communication is over HTTPS
- Credentials are required for every request
- Account PIN provides additional security layer
- Source field helps with data mining and analytics

## Support

For technical support and production access:
- **Website**: http://www.aramex.com
- **Developer Portal**: http://www.aramex.com/developers
- **Support**: Contact your Aramex representative

## Example Usage

```typescript
// Initialize Aramex SOAP service
const aramexService = new AramexSoapService();
await aramexService.initialize({
  apiKey: 'your_username',
  password: 'your_password',
  accountNumber: '20016',
  accountPin: '331421',
  accountEntity: 'AMM',
  accountCountryCode: 'JO',
  sandbox: true
});

// Create shipment
const shipmentRequest = {
  referenceNumber: 'REF001',
  shipments: [{
    // Shipment details according to API structure
  }],
  labelInfo: {
    ReportID: 9201,
    ReportType: 'URL'
  }
};

const result = await aramexService.createShipments(shipmentRequest);
```

This integration provides a robust foundation for working with Aramex's shipping services while maintaining compatibility with the unified courier interface.

