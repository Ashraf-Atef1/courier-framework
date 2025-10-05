import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';
import { config } from './configuration';

/**
 * Swagger configuration for the ZidShip Courier Framework API
 */
export class SwaggerConfig {
  /**
   * Create and configure Swagger document builder
   */
  static createDocumentBuilder(): DocumentBuilder {
    return new DocumentBuilder()
      .setTitle('ZidShip Courier Framework API')
      .setDescription(`
        # ZidShip Courier Framework API
        
        A unified courier integration framework supporting multiple courier providers with a single API interface.
        
        ## 🚀 Features
        - **Multi-Courier Support**: SMSA Express, Aramex, and extensible for 35+ couriers
        - **Unified Interface**: Single API for all courier operations
        - **Auto-Selection**: Intelligent courier selection based on shipment criteria
        - **Real-time Tracking**: Comprehensive shipment tracking across all couriers
        - **Label Management**: Print and manage shipping labels
        - **Mock Mode**: Test without real API keys
        - **B2B Testing**: Comprehensive test suite for business integration
        
        ## 📋 Supported Operations
        - Create shipments with automatic courier selection
        - Track shipments across all courier providers
        - Print shipping labels (where supported)
        - Cancel shipments (where supported)
        - Get courier capabilities and health status
        
        ## 🔧 Configuration
        - Mock mode enabled by default for testing
        - Database auto-creation on startup
        - RabbitMQ for message queuing
        - PostgreSQL for data persistence
        
        ## 🧪 Testing
        - Unit tests: \`npm test\`
        - B2B tests: \`npm run test:b2b\`
        - Integration tests: \`npm run test:b2b:integration\`
        - Performance tests: \`npm run test:b2b:performance\`
      `)
      .setVersion('1.0.0')
      .setContact('ZidShip Team', 'https://zidship.com', 'support@zidship.com')
      .setLicense('UNLICENSED', 'https://zidship.com/license')
      .addTag('Shipments', 'Shipment management operations - Create, track, print labels, and cancel shipments')
      .addTag('Couriers', 'Courier management operations - Get capabilities, health checks, and courier selection')
      .addTag('Health', 'System health and monitoring endpoints')
      .addTag('Testing', 'B2B testing and validation endpoints')
      .addServer('http://localhost:3000', 'Development Server')
      .addServer('https://api.zidship.com', 'Production Server')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'Authorization',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth'
      )
      .addApiKey(
        {
          type: 'apiKey',
          name: 'X-API-Key',
          in: 'header',
          description: 'API key for authentication',
        },
        'API-Key'
      );
  }

  /**
   * Setup Swagger documentation
   */
  static setupSwagger(app: INestApplication): void {
    const swaggerConfig = this.createDocumentBuilder().build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    
    const apiPrefix = config().apiPrefix;
    SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
        showExtensions: true,
        showCommonExtensions: true,
        tryItOutEnabled: true,
        requestInterceptor: (req) => {
          // Add mock mode header for testing
          req.headers['X-Mock-Mode'] = 'true';
          return req;
        },
        docExpansion: 'list',
        defaultModelsExpandDepth: 2,
        defaultModelExpandDepth: 2,
        displayOperationId: false,
        operationsSorter: 'alpha',
        tagsSorter: 'alpha',
      },
      customSiteTitle: 'ZidShip Courier Framework API',
      customfavIcon: '/favicon.ico',
      customCss: `
        .swagger-ui .topbar { display: none; }
        .swagger-ui .info .title { color: #1f2937; }
        .swagger-ui .scheme-container { background: #f9fafb; padding: 20px; border-radius: 8px; }
        .swagger-ui .info .description { font-size: 14px; line-height: 1.6; }
        .swagger-ui .info .description h1 { color: #1f2937; margin-bottom: 16px; }
        .swagger-ui .info .description h2 { color: #374151; margin-top: 24px; margin-bottom: 12px; }
        .swagger-ui .info .description ul { margin-left: 20px; }
        .swagger-ui .info .description li { margin-bottom: 8px; }
        .swagger-ui .info .description code { background: #f3f4f6; padding: 2px 6px; border-radius: 4px; font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace; }
      `,
    });
  }

  /**
   * Get Swagger documentation URL
   */
  static getDocumentationUrl(): string {
    const apiPrefix = config().apiPrefix;
    const port = config().port;
    return `http://localhost:${port}/${apiPrefix}/docs`;
  }
}
