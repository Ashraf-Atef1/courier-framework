import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { config } from './config/configuration';
import { DatabaseInitService } from './database/database-init.service';
import { SwaggerConfig } from './config/swagger.config';
import { APP_CONSTANTS } from './shared/constants/app.constants';

/**
 * Bootstrap the application
 */
async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  try {
    // Initialize database first
    logger.log('🗄️ Initializing database...');
    const dbInitService = new DatabaseInitService();
    await dbInitService.initializeDatabase();
    logger.log('✅ Database initialized successfully');

    // Create NestJS application
    const app = await NestFactory.create(AppModule);
    
    // Enable CORS
    app.enableCors({
      origin: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    });
    
    // Global validation pipe with enhanced configuration
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      disableErrorMessages: false,
      validationError: {
        target: false,
        value: false,
      },
      exceptionFactory: (errors) => {
        const errorMessages = errors.map(error => {
          const constraints = error.constraints || {};
          return Object.values(constraints).join(', ');
        });
        return new Error(`Validation failed: ${errorMessages.join('; ')}`);
      },
    }));
    
    // Global prefix
    const apiPrefix = config().apiPrefix;
    app.setGlobalPrefix(apiPrefix);
    
    // Add simple health check endpoint
    app.use('/health', (req, res) => {
      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: APP_CONSTANTS.API_VERSION,
        environment: config().environment,
      });
    });
    
    // Setup Swagger documentation
    SwaggerConfig.setupSwagger(app);
    
    // Start server
    const port = config().port;
    await app.listen(port);
    
    logger.log(`🚀 Application is running on: http://localhost:${port}/${apiPrefix}`);
    logger.log(`📚 API Documentation: ${SwaggerConfig.getDocumentationUrl()}`);
    logger.log(`🏥 Health Check: http://localhost:${port}/${apiPrefix}/health`);
    logger.log(`🌍 Environment: ${config().environment}`);
    logger.log(`📊 Version: ${APP_CONSTANTS.API_VERSION}`);
    logger.log(`⏰ Started at: ${new Date().toISOString()}`);
    
  } catch (error) {
    logger.error('❌ Failed to start application:', error);
    process.exit(1);
  }
}

bootstrap();
