import { CourierStatus, ShipmentPriority } from '../enums/courier-status.enum';

/**
 * Address interface for shipment addresses
 */
export interface Address {
  name: string;
  company?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  phone: string;
  email?: string;
  // SMSA-specific properties
  idNo?: string;
  poBox?: string;
  phone2?: string;
}

/**
 * Package dimensions and weight
 */
export interface PackageDetails {
  weight: number; // in kg
  length: number; // in cm
  width: number; // in cm
  height: number; // in cm
  description?: string;
  value?: number; // declared value for insurance
  currency?: string;
}

/**
 * Shipment creation request
 */
export interface CreateShipmentRequest {
  referenceNumber: string;
  sender: Address;
  recipient: Address;
  package: PackageDetails;
  priority: ShipmentPriority;
  serviceType?: string;
  specialInstructions?: string;
  codAmount?: number;
  codCurrency?: string;
  returnAddress?: Address;
  metadata?: Record<string, any>;
  // SMSA-specific properties
  preferredDeliveryDate?: string;
  insuranceAmount?: number;
  homeDelivery?: number;
  returnRequired?: number;
  returnTracking?: string;
}

/**
 * Shipment creation response
 */
export interface CreateShipmentResponse {
  success: boolean;
  waybillNumber: string;
  trackingNumber: string;
  referenceNumber: string;
  courierProvider: string;
  serviceType?: string;
  estimatedDeliveryDate?: Date;
  cost?: number;
  currency?: string;
  labelUrl?: string;
  labelData?: string; // Base64 encoded label data
  errors?: string[];
  warnings?: string[];
}

/**
 * Shipment tracking response
 */
export interface TrackingResponse {
  success: boolean;
  waybillNumber: string;
  trackingNumber: string;
  status: CourierStatus;
  statusDescription: string;
  lastUpdated: Date;
  estimatedDeliveryDate?: Date;
  location?: string;
  events: TrackingEvent[];
  errors?: string[];
}

/**
 * Individual tracking event
 */
export interface TrackingEvent {
  timestamp: Date;
  status: CourierStatus;
  description: string;
  location?: string;
  details?: string;
}

/**
 * Label printing response
 */
export interface PrintLabelResponse {
  success: boolean;
  waybillNumber: string;
  labelUrl: string;
  labelData?: string; // Base64 encoded label data
  errors?: string[];
}

/**
 * Shipment cancellation response
 */
export interface CancelShipmentResponse {
  success: boolean;
  waybillNumber: string;
  cancellationId?: string;
  refundAmount?: number;
  currency?: string;
  errors?: string[];
}

/**
 * Courier configuration interface
 */
export interface CourierConfig {
  apiKey: string;
  apiSecret?: string;
  password?: string; // For Aramex
  baseUrl: string;
  timeout?: number;
  retryAttempts?: number;
  retryDelay?: number;
  sandbox?: boolean;
  additionalConfig?: Record<string, any>;
  // Aramex-specific fields
  accountNumber?: string;
  accountPin?: string;
  accountEntity?: string;
  accountCountryCode?: string;
}

/**
 * Base courier interface that all courier implementations must follow
 */
export interface CourierInterface {
  /**
   * Initialize the courier with configuration
   */
  initialize(config: CourierConfig): Promise<void>;

  /**
   * Create a new shipment
   */
  createShipment(request: CreateShipmentRequest): Promise<CreateShipmentResponse>;

  /**
   * Track shipment status
   */
  trackShipment(waybillNumber: string): Promise<TrackingResponse>;

  /**
   * Print shipment label
   */
  printLabel(waybillNumber: string): Promise<PrintLabelResponse>;

  /**
   * Cancel shipment (optional - not all couriers support this)
   */
  cancelShipment?(waybillNumber: string, reason?: string): Promise<CancelShipmentResponse>;

  /**
   * Map courier-specific status to unified status
   */
  mapStatus(courierStatus: string): CourierStatus;

  /**
   * Get courier provider name
   */
  getProviderName(): string;

  /**
   * Check if courier supports a specific feature
   */
  supportsFeature(feature: string): boolean;

  /**
   * Validate shipment request before sending to courier
   */
  validateShipmentRequest(request: CreateShipmentRequest): Promise<{ valid: boolean; errors: string[] }>;
}
