import { ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { HttpStatus } from '@nestjs/common';

/**
 * Centralized API documentation configuration
 */
export class ApiDocumentationConfig {
  /**
   * Common response schemas
   */
  static readonly RESPONSES = {
    BAD_REQUEST: {
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid request - validation errors',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 400 },
          message: { type: 'array', items: { type: 'string' }, example: ['referenceNumber should not be empty'] },
          error: { type: 'string', example: 'Bad Request' }
        }
      }
    },
    NOT_FOUND: {
      status: HttpStatus.NOT_FOUND,
      description: 'Resource not found',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 404 },
          message: { type: 'string', example: 'Resource not found' }
        }
      }
    },
    INTERNAL_SERVER_ERROR: {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      description: 'Internal server error',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 500 },
          message: { type: 'string', example: 'Internal server error' }
        }
      }
    },
    BAD_GATEWAY: {
      status: HttpStatus.BAD_GATEWAY,
      description: 'External service error',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 502 },
          message: { type: 'string', example: 'External service unavailable' }
        }
      }
    }
  };

  /**
   * Common parameter configurations
   */
  static readonly PARAMS = {
    WAYBILL_NUMBER: {
      name: 'waybillNumber',
      description: 'Waybill number of the shipment',
      example: 'SMSA123456789',
    },
    COURIER_PROVIDER: {
      name: 'courier',
      description: 'Specific courier provider (optional - auto-selection if not provided)',
      required: false,
      example: 'SMSA'
    },
    FEATURE: {
      name: 'feature',
      description: 'Feature name',
      example: 'cancellation',
    }
  };

  /**
   * Common operation descriptions
   */
  static readonly DESCRIPTIONS = {
    CREATE_SHIPMENT: `
      Creates a new shipment with automatic courier selection or specific courier.
      
      **Auto-Selection**: If no courier is specified, the system will automatically select the best courier based on:
      - Origin and destination countries
      - Package weight and dimensions
      - Priority level
      - Required features
      
      **Supported Couriers**:
      - SMSA Express (Saudi Arabia domestic)
      - Aramex (MENA region international)
      
      **Mock Mode**: When enabled, uses mock responses for testing without real API keys.
    `,
    PRINT_LABEL: `
      Retrieves the shipping label for a shipment.
      
      **Important Notes**:
      - **SMSA**: Labels are only available during shipment creation (addShipPDF method)
      - **Aramex**: Labels can be generated on-demand
      - If a label was generated during shipment creation, it will be returned immediately
      - For SMSA, if no label exists, an error will be returned as labels cannot be generated separately
      
      **Mock Mode**: Returns mock label URLs for testing.
    `,
    GET_BEST_COURIER: `
      Automatically selects the best courier based on shipment criteria.
      
      **Selection Criteria**:
      - **Origin/Destination**: Country-based routing
      - **Weight**: Package weight limits per courier
      - **Priority**: Express vs Standard delivery
      - **Features**: Required features (COD, insurance, etc.)
      
      **Selection Logic**:
      1. Saudi Arabia domestic → SMSA Express
      2. International shipments → Aramex
      3. Weight > 30kg → Aramex (SMSA limit)
      4. COD required → Check courier support
      
      **Mock Mode**: Returns mock courier selection for testing.
    `,
    HEALTH_CHECK: 'Check the health status of the service and its dependencies'
  };

  /**
   * Create API operation decorator
   */
  static createOperation(summary: string, description?: string): MethodDecorator {
    return ApiOperation({
      summary,
      description: description || summary
    });
  }

  /**
   * Create API response decorator
   */
  static createResponse(status: number, description: string, type?: any, schema?: any): MethodDecorator {
    return ApiResponse({
      status,
      description,
      type,
      schema
    });
  }

  /**
   * Create API param decorator
   */
  static createParam(name: string, description: string, example?: string, enumValue?: any): MethodDecorator {
    return ApiParam({
      name,
      description,
      example,
      enum: enumValue
    });
  }

  /**
   * Create API query decorator
   */
  static createQuery(name: string, description: string, required: boolean = false, example?: string, enumValue?: any): MethodDecorator {
    return ApiQuery({
      name,
      description,
      required,
      example,
      enum: enumValue
    });
  }

  /**
   * Common response decorators
   */
  static readonly COMMON_RESPONSES = {
    BAD_REQUEST: () => ApiResponse(this.RESPONSES.BAD_REQUEST),
    NOT_FOUND: () => ApiResponse(this.RESPONSES.NOT_FOUND),
    INTERNAL_SERVER_ERROR: () => ApiResponse(this.RESPONSES.INTERNAL_SERVER_ERROR),
    BAD_GATEWAY: () => ApiResponse(this.RESPONSES.BAD_GATEWAY)
  };

  /**
   * Common parameter decorators
   */
  static readonly COMMON_PARAMS = {
    WAYBILL_NUMBER: () => ApiParam(this.PARAMS.WAYBILL_NUMBER),
    COURIER_PROVIDER: (enumValue?: any) => ApiQuery({ ...this.PARAMS.COURIER_PROVIDER, enum: enumValue }),
    FEATURE: () => ApiParam(this.PARAMS.FEATURE)
  };
}
