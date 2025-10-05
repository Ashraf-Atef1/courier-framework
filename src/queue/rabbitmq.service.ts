import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqplib';
import { config } from '../config/configuration';
import { 
  CourierApiException, 
  NetworkConnectionException,
  ErrorCode 
} from '../common/exceptions/courier.exceptions';

/**
 * RabbitMQ service for message queuing
 */
@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQService.name);
  private connection: any = null;
  private channels: Map<string, amqp.Channel> = new Map();
  private readonly rabbitmqConfig = config().rabbitmq;

  /**
   * Initialize RabbitMQ connection
   */
  async onModuleInit() {
    try {
      await this.connect();
      this.logger.log('✅ RabbitMQ service initialized successfully');
    } catch (error) {
      this.logger.error('❌ Failed to initialize RabbitMQ service:', error);
      throw error;
    }
  }

  /**
   * Cleanup on module destroy
   */
  async onModuleDestroy() {
    await this.disconnect();
  }

  /**
   * Connect to RabbitMQ
   */
  private async connect(): Promise<void> {
    try {
      const connectionUrl = `amqp://${this.rabbitmqConfig.username}:${this.rabbitmqConfig.password}@${this.rabbitmqConfig.host}:${this.rabbitmqConfig.port}${this.rabbitmqConfig.vhost}`;
      
      this.connection = await amqp.connect(connectionUrl, {
        heartbeat: this.rabbitmqConfig.heartbeat,
        connectionTimeout: this.rabbitmqConfig.connectionTimeout,
      });

      this.connection.on('error', (error) => {
        this.logger.error('RabbitMQ connection error:', error);
      });

      this.connection.on('close', () => {
        this.logger.warn('RabbitMQ connection closed');
      });

      this.logger.log(`Connected to RabbitMQ at ${this.rabbitmqConfig.host}:${this.rabbitmqConfig.port}`);
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ', {
        error: error.message,
        stack: error.stack,
        host: this.rabbitmqConfig.host,
        port: this.rabbitmqConfig.port,
        vhost: this.rabbitmqConfig.vhost,
        errorType: error.constructor?.name || 'Unknown',
        errorCode: error.code,
      });
      
      throw new NetworkConnectionException(
        `rabbitmq://${this.rabbitmqConfig.host}:${this.rabbitmqConfig.port}${this.rabbitmqConfig.vhost}`,
        'Connection failed',
        error,
        {
          host: this.rabbitmqConfig.host,
          port: this.rabbitmqConfig.port,
          vhost: this.rabbitmqConfig.vhost,
          username: this.rabbitmqConfig.username,
          errorCode: error.code,
        }
      );
    }
  }

  /**
   * Disconnect from RabbitMQ
   */
  private async disconnect(): Promise<void> {
    try {
      // Close all channels
      for (const [name, channel] of this.channels) {
        await channel.close();
        this.logger.log(`Closed channel: ${name}`);
      }
      this.channels.clear();

      // Close connection
      if (this.connection) {
        await this.connection.close();
        this.connection = null;
        this.logger.log('Disconnected from RabbitMQ');
      }
    } catch (error) {
      this.logger.error('Error during RabbitMQ disconnect:', error);
    }
  }

  /**
   * Get or create a channel
   */
  async getChannel(name: string): Promise<amqp.Channel> {
    if (this.channels.has(name)) {
      return this.channels.get(name)!;
    }

    if (!this.connection) {
      throw new Error('RabbitMQ connection not established');
    }

    const channel = await this.connection.createChannel();
    this.channels.set(name, channel);

    channel.on('error', (error) => {
      this.logger.error(`Channel ${name} error:`, error);
    });

    channel.on('close', () => {
      this.logger.warn(`Channel ${name} closed`);
      this.channels.delete(name);
    });

    return channel;
  }

  /**
   * Publish a message to an exchange
   */
  async publish(
    exchange: string,
    routingKey: string,
    message: any,
    options?: amqp.Options.Publish
  ): Promise<boolean> {
    try {
      const channel = await this.getChannel('publisher');
      
      // Assert exchange exists
      await channel.assertExchange(exchange, 'topic', { durable: true });
      
      const messageBuffer = Buffer.from(JSON.stringify(message));
      const published = channel.publish(exchange, routingKey, messageBuffer, {
        persistent: true,
        timestamp: Date.now(),
        ...options,
      });

      if (published) {
        this.logger.debug(`Message published to ${exchange}:${routingKey}`);
      } else {
        this.logger.warn(`Failed to publish message to ${exchange}:${routingKey}`);
      }

      return published;
    } catch (error) {
      this.logger.error(`Failed to publish message to ${exchange}:${routingKey}`, {
        error: error.message,
        stack: error.stack,
        exchange,
        routingKey,
        messageSize: JSON.stringify(message).length,
        errorType: error.constructor?.name || 'Unknown',
        errorCode: error.code,
      });
      
      throw new CourierApiException(
        `Failed to publish message to exchange '${exchange}' with routing key '${routingKey}': ${error.message}`,
        'RabbitMQ',
        `${exchange}:${routingKey}`,
        undefined,
        { originalError: error.message },
        {
          exchange,
          routingKey,
          messageSize: JSON.stringify(message).length,
          errorType: 'message_publish',
        }
      );
    }
  }

  /**
   * Consume messages from a queue
   */
  async consume(
    queue: string,
    exchange: string,
    routingKey: string,
    handler: (message: any) => Promise<void>,
    options?: amqp.Options.Consume
  ): Promise<void> {
    try {
      const channel = await this.getChannel(`consumer-${queue}`);
      
      // Assert exchange
      await channel.assertExchange(exchange, 'topic', { durable: true });
      
      // Assert queue
      const queueResult = await channel.assertQueue(queue, { durable: true });
      
      // Bind queue to exchange
      await channel.bindQueue(queueResult.queue, exchange, routingKey);
      
      // Set prefetch count
      await channel.prefetch(1);
      
      // Start consuming
      await channel.consume(queue, async (msg) => {
        if (msg) {
          try {
            const message = JSON.parse(msg.content.toString());
            await handler(message);
            channel.ack(msg);
            this.logger.debug(`Message processed from queue: ${queue}`);
          } catch (error) {
            this.logger.error(`Error processing message from queue ${queue}:`, error);
            channel.nack(msg, false, false); // Reject and don't requeue
          }
        }
      }, {
        noAck: false,
        ...options,
      });

      this.logger.log(`Started consuming from queue: ${queue}`);
    } catch (error) {
      this.logger.error(`Failed to consume from queue ${queue}:`, error);
      throw error;
    }
  }

  /**
   * Send a message to a specific queue (direct message)
   */
  async sendToQueue(queue: string, message: any, options?: amqp.Options.Publish): Promise<boolean> {
    try {
      const channel = await this.getChannel('direct-sender');
      
      // Assert queue exists
      await channel.assertQueue(queue, { durable: true });
      
      const messageBuffer = Buffer.from(JSON.stringify(message));
      const sent = channel.sendToQueue(queue, messageBuffer, {
        persistent: true,
        timestamp: Date.now(),
        ...options,
      });

      if (sent) {
        this.logger.debug(`Message sent to queue: ${queue}`);
      } else {
        this.logger.warn(`Failed to send message to queue: ${queue}`);
      }

      return sent;
    } catch (error) {
      this.logger.error(`Failed to send message to queue ${queue}:`, error);
      throw error;
    }
  }

  /**
   * Get queue information
   */
  async getQueueInfo(queue: string): Promise<{ messageCount: number; consumerCount: number }> {
    try {
      const channel = await this.getChannel('info');
      const queueInfo = await channel.checkQueue(queue);
      
      return {
        messageCount: queueInfo.messageCount,
        consumerCount: queueInfo.consumerCount,
      };
    } catch (error) {
      this.logger.error(`Failed to get queue info for ${queue}:`, error);
      throw error;
    }
  }

  /**
   * Check if connection is healthy
   */
  isHealthy(): boolean {
    return this.connection !== null;
  }
}