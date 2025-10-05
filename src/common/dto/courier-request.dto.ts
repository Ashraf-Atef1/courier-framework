import { IsString, IsOptional, IsArray, IsNumber, IsEnum, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CourierProvider } from '../enums/courier-status.enum';

/**
 * DTO for getting courier capabilities
 */
export class GetCourierCapabilitiesDto {
  @ApiProperty({
    description: 'Courier provider name',
    enum: CourierProvider,
    example: 'SMSA'
  })
  @IsString()
  @IsEnum(CourierProvider)
  provider: string;
}

/**
 * DTO for getting couriers by feature
 */
export class GetCouriersByFeatureDto {
  @ApiProperty({
    description: 'Feature name to search for',
    example: 'cancellation',
    enum: ['cancellation', 'cod', 'insurance', 'international', 'domestic']
  })
  @IsString()
  feature: string;
}

/**
 * DTO for courier selection criteria
 */
export class CourierSelectionCriteriaDto {
  @ApiPropertyOptional({
    description: 'Origin country code',
    example: 'SA',
    minLength: 2,
    maxLength: 3
  })
  @IsOptional()
  @IsString()
  origin?: string;

  @ApiPropertyOptional({
    description: 'Destination country code',
    example: 'AE',
    minLength: 2,
    maxLength: 3
  })
  @IsOptional()
  @IsString()
  destination?: string;

  @ApiPropertyOptional({
    description: 'Sender country code (alternative to origin)',
    example: 'SA',
    minLength: 2,
    maxLength: 3
  })
  @IsOptional()
  @IsString()
  senderCountry?: string;

  @ApiPropertyOptional({
    description: 'Recipient country code (alternative to destination)',
    example: 'AE',
    minLength: 2,
    maxLength: 3
  })
  @IsOptional()
  @IsString()
  recipientCountry?: string;

  @ApiPropertyOptional({
    description: 'Package weight in kg',
    example: 2.5,
    minimum: 0.1,
    maximum: 100
  })
  @IsOptional()
  @IsNumber()
  @Min(0.1)
  @Max(100)
  weight?: number;

  @ApiPropertyOptional({
    description: 'Shipment priority level',
    example: 'STANDARD',
    enum: ['LOW', 'STANDARD', 'HIGH', 'EXPRESS']
  })
  @IsOptional()
  @IsString()
  @IsEnum(['LOW', 'STANDARD', 'HIGH', 'EXPRESS'])
  priority?: string;

  @ApiPropertyOptional({
    description: 'Required features for the shipment',
    example: ['cod', 'insurance'],
    type: [String],
    enum: ['cancellation', 'cod', 'insurance', 'international', 'domestic', 'tracking', 'label_printing']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];
}

/**
 * DTO for courier health check response
 */
export class CourierHealthCheckDto {
  @ApiProperty({
    description: 'Overall health status',
    example: 'healthy',
    enum: ['healthy', 'degraded', 'unhealthy']
  })
  @IsString()
  @IsEnum(['healthy', 'degraded', 'unhealthy'])
  status: string;

  @ApiProperty({
    description: 'Health check timestamp',
    example: '2025-01-10T18:48:19.000Z'
  })
  @IsString()
  timestamp: string;

  @ApiProperty({
    description: 'Individual courier health statuses',
    type: 'object'
  })
  couriers: Record<string, {
    status: string;
    lastChecked: string;
    responseTime?: number;
    error?: string;
  }>;
}
