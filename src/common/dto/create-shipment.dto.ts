import { IsString, IsObject, IsEnum, IsOptional, IsNumber, IsEmail, ValidateNested, IsNotEmpty, Length, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ShipmentPriority, CourierProvider } from '../enums/courier-status.enum';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Address validation DTO
 */
export class AddressDto {
  @ApiProperty({
    description: 'Full name of the person',
    example: 'Ahmed Al-Rashid',
    minLength: 1,
    maxLength: 100
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  name: string;

  @ApiProperty({
    description: 'Company name (optional)',
    example: 'ZidShip Company',
    required: false,
    minLength: 1,
    maxLength: 100
  })
  @IsString()
  @IsOptional()
  @Length(1, 100)
  company?: string;

  @ApiProperty({
    description: 'Primary address line',
    example: 'King Fahd Road, Building 123',
    minLength: 1,
    maxLength: 200
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 200)
  addressLine1: string;

  @ApiProperty({
    description: 'Secondary address line (optional)',
    example: 'Office 456',
    required: false,
    minLength: 1,
    maxLength: 200
  })
  @IsString()
  @IsOptional()
  @Length(1, 200)
  addressLine2?: string;

  @ApiProperty({
    description: 'City name',
    example: 'Riyadh',
    minLength: 1,
    maxLength: 100
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  city: string;

  @ApiProperty({
    description: 'State or province (optional)',
    example: 'Riyadh Province',
    required: false,
    minLength: 1,
    maxLength: 100
  })
  @IsString()
  @IsOptional()
  @Length(1, 100)
  state?: string;

  @ApiProperty({
    description: 'Postal code',
    example: '12345',
    minLength: 1,
    maxLength: 20
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 20)
  postalCode: string;

  @ApiProperty({
    description: 'Country code (2 letters)',
    example: 'SA',
    minLength: 2,
    maxLength: 2
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 2)
  country: string;

  @ApiProperty({
    description: 'Phone number',
    example: '+966501234567',
    minLength: 1,
    maxLength: 20
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 20)
  phone: string;

  @ApiProperty({
    description: 'Email address (optional)',
    example: 'ahmed@zidship.com',
    required: false
  })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({
    description: 'ID number (optional)',
    example: '1234567890',
    required: false,
    minLength: 1,
    maxLength: 20
  })
  @IsString()
  @IsOptional()
  @Length(1, 20)
  idNo?: string;

  @ApiProperty({
    description: 'PO Box number (optional)',
    example: '12345',
    required: false,
    minLength: 1,
    maxLength: 20
  })
  @IsString()
  @IsOptional()
  @Length(1, 20)
  poBox?: string;

  @ApiProperty({
    description: 'Secondary phone number (optional)',
    example: '+966501234568',
    required: false,
    minLength: 1,
    maxLength: 20
  })
  @IsString()
  @IsOptional()
  @Length(1, 20)
  phone2?: string;
}

/**
 * Package details validation DTO
 */
export class PackageDetailsDto {
  @ApiProperty({
    description: 'Package weight in kg',
    example: 2.5,
    minimum: 0.1,
    maximum: 1000
  })
  @IsNumber()
  @Min(0.1)
  @Max(1000)
  weight: number;

  @ApiProperty({
    description: 'Package length in cm',
    example: 30,
    minimum: 1,
    maximum: 500
  })
  @IsNumber()
  @Min(1)
  @Max(500)
  length: number;

  @ApiProperty({
    description: 'Package width in cm',
    example: 20,
    minimum: 1,
    maximum: 500
  })
  @IsNumber()
  @Min(1)
  @Max(500)
  width: number;

  @ApiProperty({
    description: 'Package height in cm',
    example: 15,
    minimum: 1,
    maximum: 500
  })
  @IsNumber()
  @Min(1)
  @Max(500)
  height: number;

  @ApiProperty({
    description: 'Package description (optional)',
    example: 'Electronics and documents',
    required: false,
    minLength: 1,
    maxLength: 500
  })
  @IsString()
  @IsOptional()
  @Length(1, 500)
  description?: string;

  @ApiProperty({
    description: 'Package value for insurance (optional)',
    example: 1500,
    required: false,
    minimum: 0
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  value?: number;

  @ApiProperty({
    description: 'Currency code (3 letters)',
    example: 'SAR',
    required: false,
    minLength: 3,
    maxLength: 3
  })
  @IsString()
  @IsOptional()
  @Length(3, 3)
  currency?: string;
}

/**
 * Create shipment request validation DTO
 */
export class CreateShipmentDto {
  @ApiProperty({
    description: 'Reference number',
    example: 'REF123',
    minLength: 1,
    maxLength: 50
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  referenceNumber: string;

  @ApiProperty({
    description: 'Courier provider',
    example: 'SMSA',
    enum: CourierProvider
  })
  @IsEnum(CourierProvider)
  @IsOptional()
  courierProvider?: CourierProvider;

  @ApiProperty({
    description: 'Sender address',
    type: AddressDto
  })
  @IsObject()
  @ValidateNested()
  @Type(() => AddressDto)
  sender: AddressDto;

  @ApiProperty({
    description: 'Recipient address',
    type: AddressDto
  })
  @IsObject()
  @ValidateNested()
  @Type(() => AddressDto)
  recipient: AddressDto;

  @ApiProperty({
    description: 'Package details',
    type: PackageDetailsDto
  })
  @IsObject()
  @ValidateNested()
  @Type(() => PackageDetailsDto)
  package: PackageDetailsDto;

  @ApiProperty({
    description: 'Shipment priority level',
    example: 'STANDARD',
    enum: ShipmentPriority
  })
  @IsEnum(ShipmentPriority)
  priority: ShipmentPriority;

  @ApiProperty({
    description: 'Service type (optional)',
    example: 'Standard Delivery',
    required: false,
    minLength: 1,
    maxLength: 100
  })
  @IsString()
  @IsOptional()
  @Length(1, 100)
  serviceType?: string;

  @ApiProperty({
    description: 'Special delivery instructions (optional)',
    example: 'Handle with care',
    required: false,
    minLength: 1,
    maxLength: 1000
  })
  @IsString()
  @IsOptional()
  @Length(1, 1000)
  specialInstructions?: string;

  @ApiProperty({
    description: 'Cash on Delivery amount (optional)',
    example: 500,
    required: false,
    minimum: 0
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  codAmount?: number;

  @ApiProperty({
    description: 'COD currency code (3 letters)',
    example: 'SAR',
    required: false,
    minLength: 3,
    maxLength: 3
  })
  @IsString()
  @IsOptional()
  @Length(3, 3)
  codCurrency?: string;

  @ApiProperty({
    description: 'Return address (optional)',
    type: AddressDto,
    required: false
  })
  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  returnAddress?: AddressDto;

  @ApiProperty({
    description: 'Additional metadata (optional)',
    example: { source: 'swagger-test', timestamp: '2025-01-10T18:48:19.000Z' },
    required: false
  })
  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;

  // SMSA-specific fields
  @ApiProperty({
    description: 'Preferred delivery date (SMSA specific)',
    example: '2025-01-15',
    required: false,
    minLength: 1,
    maxLength: 50
  })
  @IsString()
  @IsOptional()
  @Length(1, 50)
  preferredDeliveryDate?: string;

  @ApiProperty({
    description: 'Insurance amount (SMSA specific)',
    example: 100,
    required: false,
    minimum: 0
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  insuranceAmount?: number;

  @ApiProperty({
    description: 'Home delivery flag (SMSA specific)',
    example: 1,
    required: false,
    minimum: 0,
    maximum: 1
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(1)
  homeDelivery?: number;

  @ApiProperty({
    description: 'Return required flag (SMSA specific)',
    example: 0,
    required: false,
    minimum: 0,
    maximum: 1
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(1)
  returnRequired?: number;

  @ApiProperty({
    description: 'Return tracking number (SMSA specific)',
    example: 'RET123456789',
    required: false,
    minLength: 1,
    maxLength: 50
  })
  @IsString()
  @IsOptional()
  @Length(1, 50)
  returnTracking?: string;
}
