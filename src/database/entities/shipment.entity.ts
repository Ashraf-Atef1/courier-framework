import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { CourierStatus, CourierProvider, ShipmentPriority } from '../../common/enums/courier-status.enum';

/**
 * Shipment entity for tracking shipments in the database
 */
@Entity('shipments')
@Index(['referenceNumber'])
@Index(['waybillNumber'])
@Index(['trackingNumber'])
@Index(['courierProvider'])
@Index(['status'])
export class ShipmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  referenceNumber: string;

  @Column({ nullable: true })
  waybillNumber: string;

  @Column({ nullable: true })
  trackingNumber: string;

  @Column({
    type: 'enum',
    enum: CourierProvider,
  })
  courierProvider: CourierProvider;

  @Column({
    type: 'enum',
    enum: CourierStatus,
    default: CourierStatus.PENDING,
  })
  status: CourierStatus;

  @Column({
    type: 'enum',
    enum: ShipmentPriority,
    default: ShipmentPriority.STANDARD,
  })
  priority: ShipmentPriority;

  // Sender information
  @Column({ type: 'jsonb' })
  sender: {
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
  };

  // Recipient information
  @Column({ type: 'jsonb' })
  recipient: {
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
  };

  // Package information
  @Column({ type: 'jsonb' })
  package: {
    weight: number;
    length: number;
    width: number;
    height: number;
    description?: string;
    value?: number;
    currency?: string;
  };

  // Service details
  @Column({ nullable: true })
  serviceType: string;

  @Column({ type: 'text', nullable: true })
  specialInstructions: string;

  // COD information
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  codAmount: number;

  @Column({ nullable: true })
  codCurrency: string;

  // Return address
  @Column({ type: 'jsonb', nullable: true })
  returnAddress: {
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
  };

  // Delivery information
  @Column({ type: 'timestamp', nullable: true })
  estimatedDeliveryDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  actualDeliveryDate: Date;

  // Cost information
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  cost: number;

  @Column({ nullable: true })
  currency: string;

  // Label information
  @Column({ nullable: true })
  labelUrl: string;

  @Column({ type: 'text', nullable: true })
  labelData: string;

  // Metadata
  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  // Timestamps
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Status tracking
  @Column({ type: 'timestamp', nullable: true })
  lastStatusUpdate: Date;

  @Column({ type: 'text', nullable: true })
  lastStatusDescription: string;

  // Error tracking
  @Column({ type: 'text', nullable: true })
  lastError: string;

  @Column({ type: 'timestamp', nullable: true })
  lastErrorAt: Date;
}
