# Swagger Configuration Documentation

## 🎯 Overview

The Swagger documentation has been centralized into a clean, maintainable configuration system. All API documentation is now managed from two main configuration files, making the codebase cleaner and more maintainable.

> **📖 Main Documentation**: See [README.md](./README.md) for complete project documentation.

## 📁 Configuration Files

### 1. `src/config/swagger.config.ts`
**Main Swagger configuration and setup**

- **SwaggerConfig Class**: Centralized configuration for all Swagger settings
- **Document Builder**: Creates the main Swagger document with all metadata
- **Setup Method**: Configures Swagger UI with custom styling and options
- **URL Generator**: Provides dynamic documentation URL generation

### 2. `src/config/api-documentation.config.ts`
**Centralized API documentation constants and helpers**

- **Response Schemas**: Common error response schemas (400, 404, 500, 502)
- **Parameter Configs**: Reusable parameter configurations
- **Operation Descriptions**: Centralized operation descriptions
- **Helper Methods**: Utility methods for creating decorators

## 🚀 Key Features

### ✅ **Centralized Configuration**
- All Swagger settings in one place
- Easy to maintain and update
- Consistent documentation across all endpoints
- **Health Check Endpoints**: Comprehensive health monitoring documentation
- **Enhanced Error Responses**: Detailed error schemas with context and error codes

### ✅ **Reusable Components**
- Common response schemas
- Standard parameter configurations
- Centralized operation descriptions

### ✅ **Clean Controllers**
- Controllers are now much cleaner
- Reduced code duplication
- Better maintainability

### ✅ **Enhanced Documentation**
- Comprehensive API descriptions
- Better error response documentation
- Consistent formatting and styling

## 📋 Usage Examples

### **Before (Scattered Configuration)**
```typescript
@ApiOperation({ 
  summary: 'Create a new shipment',
  description: `
    Creates a new shipment with automatic courier selection...
    [50+ lines of description]
  `
})
@ApiResponse({
  status: HttpStatus.BAD_REQUEST,
  description: 'Invalid shipment request - validation errors',
  schema: {
    type: 'object',
    properties: {
      statusCode: { type: 'number', example: 400 },
      message: { type: 'array', items: { type: 'string' } },
      error: { type: 'string', example: 'Bad Request' }
    }
  }
})
```

### **After (Centralized Configuration)**
```typescript
@ApiOperation({ 
  summary: 'Create a new shipment',
  description: ApiDocumentationConfig.DESCRIPTIONS.CREATE_SHIPMENT
})
@ApiResponse(ApiDocumentationConfig.RESPONSES.BAD_REQUEST)
```

## 🔧 Configuration Structure

### **SwaggerConfig Class**
```typescript
class SwaggerConfig {
  static createDocumentBuilder(): DocumentBuilder
  static setupSwagger(app: INestApplication): void
  static getDocumentationUrl(): string
}
```

### **ApiDocumentationConfig Class**
```typescript
class ApiDocumentationConfig {
  static readonly RESPONSES = { ... }
  static readonly PARAMS = { ... }
  static readonly DESCRIPTIONS = { ... }
  static readonly COMMON_RESPONSES = { ... }
  static readonly COMMON_PARAMS = { ... }
}
```

## 📊 Benefits

### **Code Quality**
- **Reduced Duplication**: Common patterns reused across controllers
- **Consistency**: Standardized documentation format
- **Maintainability**: Single source of truth for documentation

### **Developer Experience**
- **Cleaner Controllers**: Focus on business logic, not documentation boilerplate
- **Easy Updates**: Change documentation in one place
- **Better Readability**: Controllers are much more readable

### **Documentation Quality**
- **Comprehensive**: Detailed descriptions and examples
- **Consistent**: Uniform formatting and structure
- **Professional**: Clean, polished appearance

## 🎨 Custom Styling

The Swagger UI includes custom CSS for a professional appearance:
- Hidden top bar for cleaner look
- Custom color scheme matching ZidShip branding
- Enhanced typography and spacing
- Professional code formatting

## 🔗 Access Points

- **Swagger UI**: http://localhost:3000/api/v1/docs
- **Health Checks**: 
  - Shipments: http://localhost:3000/api/v1/shipments/health/check
  - Couriers: http://localhost:3000/api/v1/couriers/health/check

## 🚀 Future Enhancements

The centralized configuration makes it easy to:
- Add new common response types
- Update descriptions across all endpoints
- Add new authentication methods
- Enhance styling and UI features
- Add more helper methods for common patterns

## 📝 Maintenance

To update documentation:
1. **Common Changes**: Update `api-documentation.config.ts`
2. **Swagger Settings**: Update `swagger.config.ts`
3. **Endpoint-Specific**: Update individual controller methods

This centralized approach ensures consistency and makes the codebase much more maintainable! 🎉
