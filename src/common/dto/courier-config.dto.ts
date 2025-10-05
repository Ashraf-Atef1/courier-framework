import { IsString, IsNumber, IsBoolean, IsOptional, IsObject, IsNotEmpty, Min, Max } from 'class-validator';

/**
 * Courier configuration validation DTO
 */
export class CourierConfigDto {
  @IsString()
  @IsNotEmpty()
  apiKey: string;

  @IsString()
  @IsOptional()
  apiSecret?: string;

  @IsString()
  @IsNotEmpty()
  baseUrl: string;

  @IsNumber()
  @IsOptional()
  @Min(1000)
  @Max(300000)
  timeout?: number;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(10)
  retryAttempts?: number;

  @IsNumber()
  @IsOptional()
  @Min(100)
  @Max(10000)
  retryDelay?: number;

  @IsBoolean()
  @IsOptional()
  sandbox?: boolean;

  @IsObject()
  @IsOptional()
  additionalConfig?: Record<string, any>;
}
