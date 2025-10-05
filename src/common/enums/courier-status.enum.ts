/**
 * Unified courier status enum that maps to all courier statuses
 * This is the canonical status representation used throughout the system
 */
export enum CourierStatus {
  // Initial states
  PENDING = 'PENDING',
  CREATED = 'CREATED',
  CONFIRMED = 'CONFIRMED',
  
  // Processing states
  PICKED_UP = 'PICKED_UP',
  IN_TRANSIT = 'IN_TRANSIT',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  
  // Final states
  DELIVERED = 'DELIVERED',
  FAILED_DELIVERY = 'FAILED_DELIVERY',
  RETURNED = 'RETURNED',
  CANCELLED = 'CANCELLED',
  
  // Exception states
  EXCEPTION = 'EXCEPTION',
  LOST = 'LOST',
  DAMAGED = 'DAMAGED'
}

/**
 * Priority levels for shipments
 */
export enum ShipmentPriority {
  STANDARD = 'STANDARD',
  EXPRESS = 'EXPRESS',
  SAME_DAY = 'SAME_DAY',
  OVERNIGHT = 'OVERNIGHT'
}

/**
 * Supported courier providers
 */
export enum CourierProvider {
  SMSA = 'SMSA',
  ARAMEX = 'ARAMEX',
}
