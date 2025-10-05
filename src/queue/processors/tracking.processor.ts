import { Injectable, Logger } from '@nestjs/common';
import { RabbitMQService } from '../rabbitmq.service';
import { ShipmentsService } from '../../shipments/shipments.service';
import { config } from '../../config/configuration';

/**
 * Tracking processor for handling shipment tracking tasks
 */
@Injectable()
export class TrackingProcessor {
  private readonly logger = new Logger(TrackingProcessor.name);
  private readonly queueConfig = config().queue.tracking;

  constructor(
    private readonly rabbitmqService: RabbitMQService,
    private readonly shipmentsService: ShipmentsService,
  ) {}

  /**
   * Start processing tracking messages
   */
  async startProcessing(): Promise<void> {
    try {
      await this.rabbitmqService.consume(
        this.queueConfig.queue,
        this.queueConfig.exchange,
        this.queueConfig.routingKey,
        this.processTrackingMessage.bind(this),
      );
      
      this.logger.log(`Tracking processor started for queue: ${this.queueConfig.queue}`);
    } catch (error) {
      this.logger.error('Failed to start tracking processor:', error);
      throw error;
    }
  }

  /**
   * Process a tracking message
   */
  private async processTrackingMessage(message: any): Promise<void> {
    try {
      this.logger.log(`Processing tracking message: ${JSON.stringify(message)}`);
      
      const { waybillNumber, courierProvider } = message;
      
      if (!waybillNumber) {
        throw new Error('Waybill number is required for tracking');
      }

      // Track the shipment
      const trackingResult = await this.shipmentsService.trackShipment(waybillNumber);
      
      this.logger.log(`Tracking completed for ${waybillNumber}: ${trackingResult.status}`);
      
      // Publish tracking result to notification queue
      await this.publishTrackingResult(trackingResult);
      
    } catch (error) {
      this.logger.error('Error processing tracking message:', error);
      throw error;
    }
  }

  /**
   * Publish tracking result to notification queue
   */
  private async publishTrackingResult(trackingResult: any): Promise<void> {
    try {
      const notificationConfig = config().queue.notification;
      
      await this.rabbitmqService.publish(
        notificationConfig.exchange,
        notificationConfig.routingKey,
        {
          type: 'tracking_update',
          waybillNumber: trackingResult.waybillNumber,
          status: trackingResult.status,
          statusDescription: trackingResult.statusDescription,
          timestamp: new Date().toISOString(),
        }
      );
      
      this.logger.debug(`Tracking result published for ${trackingResult.waybillNumber}`);
    } catch (error) {
      this.logger.error('Failed to publish tracking result:', error);
    }
  }

  /**
   * Queue a tracking task
   */
  async queueTrackingTask(waybillNumber: string, courierProvider: string): Promise<void> {
    try {
      await this.rabbitmqService.publish(
        this.queueConfig.exchange,
        this.queueConfig.routingKey,
        {
          waybillNumber,
          courierProvider,
          timestamp: new Date().toISOString(),
        }
      );
      
      this.logger.log(`Tracking task queued for ${waybillNumber}`);
    } catch (error) {
      this.logger.error(`Failed to queue tracking task for ${waybillNumber}:`, error);
      throw error;
    }
  }
}
