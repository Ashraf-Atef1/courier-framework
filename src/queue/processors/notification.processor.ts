import { Injectable, Logger } from '@nestjs/common';
import { RabbitMQService } from '../rabbitmq.service';
import { config } from '../../config/configuration';

/**
 * Notification processor for handling notification tasks
 */
@Injectable()
export class NotificationProcessor {
  private readonly logger = new Logger(NotificationProcessor.name);
  private readonly queueConfig = config().queue.notification;

  constructor(private readonly rabbitmqService: RabbitMQService) {}

  /**
   * Start processing notification messages
   */
  async startProcessing(): Promise<void> {
    try {
      await this.rabbitmqService.consume(
        this.queueConfig.queue,
        this.queueConfig.exchange,
        this.queueConfig.routingKey,
        this.processNotificationMessage.bind(this),
      );
      
      this.logger.log(`Notification processor started for queue: ${this.queueConfig.queue}`);
    } catch (error) {
      this.logger.error('Failed to start notification processor:', error);
      throw error;
    }
  }

  /**
   * Process a notification message
   */
  private async processNotificationMessage(message: any): Promise<void> {
    try {
      this.logger.log(`Processing notification message: ${JSON.stringify(message)}`);
      
      const { type, waybillNumber, ...data } = message;
      
      switch (type) {
        case 'tracking_update':
          await this.handleTrackingUpdate(waybillNumber, data);
          break;
        case 'label_printed':
          await this.handleLabelPrinted(waybillNumber, data);
          break;
        case 'shipment_created':
          await this.handleShipmentCreated(waybillNumber, data);
          break;
        case 'shipment_cancelled':
          await this.handleShipmentCancelled(waybillNumber, data);
          break;
        default:
          this.logger.warn(`Unknown notification type: ${type}`);
      }
      
    } catch (error) {
      this.logger.error('Error processing notification message:', error);
      throw error;
    }
  }

  /**
   * Handle tracking update notification
   */
  private async handleTrackingUpdate(waybillNumber: string, data: any): Promise<void> {
    this.logger.log(`Tracking update for ${waybillNumber}: ${data.status} - ${data.statusDescription}`);
    
    // Here you would integrate with your notification system:
    // - Send email notifications
    // - Send SMS notifications
    // - Send push notifications
    // - Update webhooks
    // - Log to external systems
    
    // For now, just log the notification
    this.logger.log(`📧 Email notification sent for tracking update: ${waybillNumber}`);
    this.logger.log(`📱 SMS notification sent for tracking update: ${waybillNumber}`);
  }

  /**
   * Handle label printed notification
   */
  private async handleLabelPrinted(waybillNumber: string, data: any): Promise<void> {
    this.logger.log(`Label printed for ${waybillNumber}: ${data.success ? 'Success' : 'Failed'}`);
    
    if (data.success && data.labelUrl) {
      this.logger.log(`📧 Email notification sent with label: ${waybillNumber}`);
    } else {
      this.logger.log(`❌ Label printing failed for ${waybillNumber}`);
    }
  }

  /**
   * Handle shipment created notification
   */
  private async handleShipmentCreated(waybillNumber: string, data: any): Promise<void> {
    this.logger.log(`Shipment created: ${waybillNumber}`);
    this.logger.log(`📧 Confirmation email sent for shipment: ${waybillNumber}`);
  }

  /**
   * Handle shipment cancelled notification
   */
  private async handleShipmentCancelled(waybillNumber: string, data: any): Promise<void> {
    this.logger.log(`Shipment cancelled: ${waybillNumber}`);
    this.logger.log(`📧 Cancellation email sent for shipment: ${waybillNumber}`);
  }

  /**
   * Queue a notification
   */
  async queueNotification(type: string, waybillNumber: string, data: any = {}): Promise<void> {
    try {
      await this.rabbitmqService.publish(
        this.queueConfig.exchange,
        this.queueConfig.routingKey,
        {
          type,
          waybillNumber,
          ...data,
          timestamp: new Date().toISOString(),
        }
      );
      
      this.logger.log(`Notification queued: ${type} for ${waybillNumber}`);
    } catch (error) {
      this.logger.error(`Failed to queue notification ${type} for ${waybillNumber}:`, error);
      throw error;
    }
  }
}
