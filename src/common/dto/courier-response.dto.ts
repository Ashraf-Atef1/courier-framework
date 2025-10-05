import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for courier capabilities response
 */
export class CourierCapabilitiesDto {
  @ApiProperty({
    description: 'Courier provider name',
    example: 'SMSA'
  })
  provider: string;

  @ApiProperty({
    description: 'Courier display name',
    example: 'SMSA Express'
  })
  name: string;

  @ApiProperty({
    description: 'Supported features',
    example: ['domestic', 'international', 'cod', 'tracking'],
    type: [String]
  })
  supportedFeatures: string[];
}

/**
 * DTO for available couriers response
 */
export class AvailableCouriersResponseDto {
  @ApiProperty({
    description: 'Success status',
    example: true
  })
  success: boolean;

  @ApiProperty({
    description: 'List of available couriers',
    type: [CourierCapabilitiesDto]
  })
  data: CourierCapabilitiesDto[];

  @ApiProperty({
    description: 'Total number of couriers',
    example: 2
  })
  count: number;
}

/**
 * DTO for courier capabilities response
 */
export class CourierCapabilitiesResponseDto {
  @ApiProperty({
    description: 'Success status',
    example: true
  })
  success: boolean;

  @ApiProperty({
    description: 'Courier capabilities',
    type: CourierCapabilitiesDto
  })
  data: CourierCapabilitiesDto;
}

/**
 * DTO for couriers by feature response
 */
export class CouriersByFeatureResponseDto {
  @ApiProperty({
    description: 'Success status',
    example: true
  })
  success: boolean;

  @ApiProperty({
    description: 'Feature and supporting couriers',
    type: 'object',
    properties: {
      feature: { type: 'string', example: 'cancellation' },
      providers: { type: 'array', items: { type: 'string' }, example: ['SMSA', 'ARAMEX'] },
      count: { type: 'number', example: 2 }
    }
  })
  data: {
    feature: string;
    providers: string[];
    count: number;
  };
}

/**
 * DTO for best courier selection response
 */
export class BestCourierResponseDto {
  @ApiProperty({
    description: 'Success status',
    example: true
  })
  success: boolean;

  @ApiProperty({
    description: 'Selected courier and criteria',
    type: 'object',
    properties: {
      courier: { type: 'string', example: 'SMSA' },
      criteria: {
        type: 'object',
        properties: {
          origin: { type: 'string', example: 'SA' },
          destination: { type: 'string', example: 'SA' },
          senderCountry: { type: 'string', example: 'SA' },
          recipientCountry: { type: 'string', example: 'SA' },
          weight: { type: 'number', example: 2.5 },
          priority: { type: 'string', example: 'STANDARD' },
          features: { type: 'array', items: { type: 'string' }, example: ['cod'] }
        }
      }
    }
  })
  data: {
    courier: string;
    criteria: {
      origin?: string;
      destination?: string;
      senderCountry?: string;
      recipientCountry?: string;
      weight?: number;
      priority?: string;
      features?: string[];
    };
  };
}

/**
 * DTO for courier health check response
 */
export class CourierHealthCheckResponseDto {
  @ApiProperty({
    description: 'Success status',
    example: true
  })
  success: boolean;

  @ApiProperty({
    description: 'Health status of all couriers',
    type: 'object',
    additionalProperties: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'healthy' },
        message: { type: 'string', example: 'Provider: SMSA Express' }
      }
    }
  })
  data: Record<string, {
    status: string;
    message?: string;
  }>;

  @ApiProperty({
    description: 'Response timestamp',
    example: '2025-01-10T18:48:19.000Z'
  })
  timestamp: string;
}

/**
 * DTO for courier registration response
 */
export class RegisterCourierResponseDto {
  @ApiProperty({
    description: 'Success status',
    example: true
  })
  success: boolean;

  @ApiPropertyOptional({
    description: 'Success message',
    example: 'Courier registered successfully'
  })
  message?: string;

  @ApiPropertyOptional({
    description: 'Error message',
    example: 'Dynamic courier registration not implemented yet'
  })
  error?: string;
}
