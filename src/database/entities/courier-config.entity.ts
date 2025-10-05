import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { CourierProvider } from '../../common/enums/courier-status.enum';

/**
 * Courier configuration entity for storing courier settings
 */
@Entity('courier_configs')
@Index(['provider'])
@Index(['isActive'])
export class CourierConfigEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: CourierProvider,
    unique: true,
  })
  provider: CourierProvider;

  @Column({ type: 'jsonb' })
  config: {
    apiKey: string;
    apiSecret?: string;
    baseUrl: string;
    timeout?: number;
    retryAttempts?: number;
    retryDelay?: number;
    sandbox?: boolean;
    additionalConfig?: Record<string, any>;
  };

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'jsonb', nullable: true })
  supportedFeatures: string[];

  @Column({ type: 'jsonb', nullable: true })
  supportedCountries: string[];

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  maxWeight: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  maxLength: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  maxWidth: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  maxHeight: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  maxCodAmount: number;

  @Column({ nullable: true })
  maxCodCurrency: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
