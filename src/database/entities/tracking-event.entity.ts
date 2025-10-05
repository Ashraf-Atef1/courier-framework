import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { ShipmentEntity } from './shipment.entity';
import { CourierStatus } from '../../common/enums/courier-status.enum';

/**
 * Tracking event entity for storing shipment tracking history
 */
@Entity('tracking_events')
@Index(['shipmentId'])
@Index(['timestamp'])
@Index(['status'])
export class TrackingEventEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  shipmentId: string;

  @ManyToOne(() => ShipmentEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'shipmentId' })
  shipment: ShipmentEntity;

  @Column({
    type: 'enum',
    enum: CourierStatus,
  })
  status: CourierStatus;

  @Column({ type: 'text' })
  description: string;

  @Column({ nullable: true })
  location: string;

  @Column({ type: 'text', nullable: true })
  details: string;

  @Column({ type: 'timestamp' })
  timestamp: Date;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;
}
