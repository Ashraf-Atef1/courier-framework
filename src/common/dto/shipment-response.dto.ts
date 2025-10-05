import { ApiProperty } from '@nestjs/swagger';
import { CourierStatus, ShipmentPriority } from '../enums/courier-status.enum';

/**
 * Address response DTO
 */
export class AddressResponseDto {
  @ApiProperty({ description: 'Full name' })
  name: string;

  @ApiProperty({ description: 'Company name', required: false })
  company?: string;

  @ApiProperty({ description: 'Address line 1' })
  addressLine1: string;

  @ApiProperty({ description: 'Address line 2', required: false })
  addressLine2?: string;

  @ApiProperty({ description: 'City' })
  city: string;

  @ApiProperty({ description: 'State/Province', required: false })
  state?: string;

  @ApiProperty({ description: 'Postal code' })
  postalCode: string;

  @ApiProperty({ description: 'Country code (2 letters)' })
  country: string;

  @ApiProperty({ description: 'Phone number' })
  phone: string;

  @ApiProperty({ description: 'Email address', required: false })
  email?: string;
}

/**
 * Package details response DTO
 */
export class PackageDetailsResponseDto {
  @ApiProperty({ description: 'Weight in kg' })
  weight: number;

  @ApiProperty({ description: 'Length in cm' })
  length: number;

  @ApiProperty({ description: 'Width in cm' })
  width: number;

  @ApiProperty({ description: 'Height in cm' })
  height: number;

  @ApiProperty({ description: 'Package description', required: false })
  description?: string;

  @ApiProperty({ description: 'Declared value', required: false })
  value?: number;

  @ApiProperty({ description: 'Currency code', required: false })
  currency?: string;
}

/**
 * Tracking event response DTO
 */
export class TrackingEventResponseDto {
  @ApiProperty({ description: 'Event timestamp' })
  timestamp: Date;

  @ApiProperty({ description: 'Event status', enum: CourierStatus })
  status: CourierStatus;

  @ApiProperty({ description: 'Event description' })
  description: string;

  @ApiProperty({ description: 'Event location', required: false })
  location?: string;

  @ApiProperty({ description: 'Event details', required: false })
  details?: string;
}

/**
 * Create shipment response DTO
 */
export class CreateShipmentResponseDto {
  @ApiProperty({ description: 'Success status' })
  success: boolean;

  @ApiProperty({ description: 'Waybill number' })
  waybillNumber: string;

  @ApiProperty({ description: 'Tracking number' })
  trackingNumber: string;

  @ApiProperty({ description: 'Reference number' })
  referenceNumber: string;

  @ApiProperty({ description: 'Courier provider' })
  courierProvider: string;

  @ApiProperty({ description: 'Estimated delivery date', required: false })
  estimatedDeliveryDate?: Date;

  @ApiProperty({ description: 'Shipment cost', required: false })
  cost?: number;

  @ApiProperty({ description: 'Currency code', required: false })
  currency?: string;

  @ApiProperty({ description: 'Label URL', required: false })
  labelUrl?: string;

  @ApiProperty({ description: 'Error messages', required: false, type: [String] })
  errors?: string[];

  @ApiProperty({ description: 'Warning messages', required: false, type: [String] })
  warnings?: string[];
}

/**
 * Tracking response DTO
 */
export class TrackingResponseDto {
  @ApiProperty({ description: 'Success status' })
  success: boolean;

  @ApiProperty({ description: 'Waybill number' })
  waybillNumber: string;

  @ApiProperty({ description: 'Tracking number' })
  trackingNumber: string;

  @ApiProperty({ description: 'Current status', enum: CourierStatus })
  status: CourierStatus;

  @ApiProperty({ description: 'Status description' })
  statusDescription: string;

  @ApiProperty({ description: 'Last updated timestamp' })
  lastUpdated: Date;

  @ApiProperty({ description: 'Estimated delivery date', required: false })
  estimatedDeliveryDate?: Date;

  @ApiProperty({ description: 'Current location', required: false })
  location?: string;

  @ApiProperty({ description: 'Tracking events', type: [TrackingEventResponseDto] })
  events: TrackingEventResponseDto[];

  @ApiProperty({ description: 'Error messages', required: false, type: [String] })
  errors?: string[];
}

/**
 * Print label response DTO
 */
export class PrintLabelResponseDto {
  @ApiProperty({ description: 'Success status' })
  success: boolean;

  @ApiProperty({ description: 'Waybill number' })
  waybillNumber: string;

  @ApiProperty({ description: 'Label URL' })
  labelUrl: string;

  @ApiProperty({ description: 'Base64 encoded label data', required: false })
  labelData?: string;

  @ApiProperty({ description: 'Error messages', required: false, type: [String] })
  errors?: string[];
}

/**
 * Cancel shipment response DTO
 */
export class CancelShipmentResponseDto {
  @ApiProperty({ description: 'Success status' })
  success: boolean;

  @ApiProperty({ description: 'Waybill number' })
  waybillNumber: string;

  @ApiProperty({ description: 'Cancellation ID', required: false })
  cancellationId?: string;

  @ApiProperty({ description: 'Refund amount', required: false })
  refundAmount?: number;

  @ApiProperty({ description: 'Currency code', required: false })
  currency?: string;

  @ApiProperty({ description: 'Error messages', required: false, type: [String] })
  errors?: string[];
}

/**
 * Shipment details response DTO
 */
export class ShipmentDetailsResponseDto {
  @ApiProperty({ description: 'Shipment ID' })
  id: string;

  @ApiProperty({ description: 'Reference number' })
  referenceNumber: string;

  @ApiProperty({ description: 'Waybill number' })
  waybillNumber: string;

  @ApiProperty({ description: 'Tracking number' })
  trackingNumber: string;

  @ApiProperty({ description: 'Courier provider' })
  courierProvider: string;

  @ApiProperty({ description: 'Current status', enum: CourierStatus })
  status: CourierStatus;

  @ApiProperty({ description: 'Shipment priority', enum: ShipmentPriority })
  priority: ShipmentPriority;

  @ApiProperty({ description: 'Sender information', type: AddressResponseDto })
  sender: AddressResponseDto;

  @ApiProperty({ description: 'Recipient information', type: AddressResponseDto })
  recipient: AddressResponseDto;

  @ApiProperty({ description: 'Package details', type: PackageDetailsResponseDto })
  package: PackageDetailsResponseDto;

  @ApiProperty({ description: 'Service type', required: false })
  serviceType?: string;

  @ApiProperty({ description: 'Special instructions', required: false })
  specialInstructions?: string;

  @ApiProperty({ description: 'COD amount', required: false })
  codAmount?: number;

  @ApiProperty({ description: 'COD currency', required: false })
  codCurrency?: string;

  @ApiProperty({ description: 'Return address', type: AddressResponseDto, required: false })
  returnAddress?: AddressResponseDto;

  @ApiProperty({ description: 'Estimated delivery date', required: false })
  estimatedDeliveryDate?: Date;

  @ApiProperty({ description: 'Actual delivery date', required: false })
  actualDeliveryDate?: Date;

  @ApiProperty({ description: 'Shipment cost', required: false })
  cost?: number;

  @ApiProperty({ description: 'Currency code', required: false })
  currency?: string;

  @ApiProperty({ description: 'Label URL', required: false })
  labelUrl?: string;

  @ApiProperty({ description: 'Metadata', required: false })
  metadata?: Record<string, any>;

  @ApiProperty({ description: 'Created timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated timestamp' })
  updatedAt: Date;
}


