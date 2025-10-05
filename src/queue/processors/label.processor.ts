import { Injectable, Logger } from '@nestjs/common';
import { RabbitMQService } from '../rabbitmq.service';
import { ShipmentsService } from '../../shipments/shipments.service';
import { config } from '../../config/configuration';

/**
 * Label processor for handling label printing tasks
 */
@Injectable()
export class LabelProcessor {
  private readonly logger = new Logger(LabelProcessor.name);
  private readonly queueConfig = config().queue.label;

  constructor(
    private readonly rabbitmqService: RabbitMQService,
    private readonly shipmentsService: ShipmentsService,
  ) {}

  /**
   * Start processing label messages
   */
  async startProcessing(): Promise<void> {
    try {
      await this.rabbitmqService.consume(
        this.queueConfig.queue,
        this.queueConfig.exchange,
        this.queueConfig.routingKey,
        this.processLabelMessage.bind(this),
      );
      
      this.logger.log(`Label processor started for queue: ${this.queueConfig.queue}`);
    } catch (error) {
      this.logger.error('Failed to start label processor:', error);
      throw error;
    }
  }

  /**
   * Process a label message
   */
  private async processLabelMessage(message: any): Promise<void> {
    try {
      this.logger.log(`Processing label message: ${JSON.stringify(message)}`);
      
      const { waybillNumber, courierProvider, format = 'pdf' } = message;
      
      if (!waybillNumber) {
        throw new Error('Waybill number is required for label printing');
      }

      // Print the label
      const labelResult = await this.shipmentsService.printLabel(waybillNumber);
      
      this.logger.log(`Label printed for ${waybillNumber}: ${labelResult.success ? 'Success' : 'Failed'}`);
      
      // Publish label result to notification queue
      await this.publishLabelResult(labelResult);
      
    } catch (error) {
      this.logger.error('Error processing label message:', error);
      throw error;
    }
  }

  /**
   * Publish label result to notification queue
   */
  private async publishLabelResult(labelResult: any): Promise<void> {
    try {
      const notificationConfig = config().queue.notification;
      
      await this.rabbitmqService.publish(
        notificationConfig.exchange,
        notificationConfig.routingKey,
        {
          type: 'label_printed',
          waybillNumber: labelResult.waybillNumber,
          success: labelResult.success,
          labelUrl: labelResult.labelUrl,
          timestamp: new Date().toISOString(),
        }
      );
      
      this.logger.debug(`Label result published for ${labelResult.waybillNumber}`);
    } catch (error) {
      this.logger.error('Failed to publish label result:', error);
    }
  }

  /**
   * Queue a label printing task
   */
  async queueLabelTask(waybillNumber: string, courierProvider: string, format: string = 'pdf'): Promise<void> {
    try {
      await this.rabbitmqService.publish(
        this.queueConfig.exchange,
        this.queueConfig.routingKey,
        {
          waybillNumber,
          courierProvider,
          format,
          timestamp: new Date().toISOString(),
        }
      );
      
      this.logger.log(`Label task queued for ${waybillNumber}`);
    } catch (error) {
      this.logger.error(`Failed to queue label task for ${waybillNumber}:`, error);
      throw error;
    }
  }
}
