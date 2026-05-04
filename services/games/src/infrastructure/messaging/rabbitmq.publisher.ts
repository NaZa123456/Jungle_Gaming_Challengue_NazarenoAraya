import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as amqp from 'amqplib';

@Injectable()
export class RabbitMQPublisher implements OnModuleInit {
  private connection: any;
  private channel: any;
  private readonly logger = new Logger(RabbitMQPublisher.name);

  async onModuleInit() {
    try {
      this.connection = await amqp.connect(process.env.RABBITMQ_URL ?? 'amqp://admin:admin@rabbitmq:5672');
      this.channel = await this.connection.createChannel();
      await this.channel.assertQueue('wallet.update_balance', { durable: true });
      this.logger.log('RabbitMQ connected');
    } catch (error) {
      this.logger.error('RabbitMQ connection failed', error);
    }
  }

  async publish(event: { type: 'credit' | 'debit'; playerId: string; amount: number }) {
  if (!this.channel) {
    this.logger.error('RabbitMQ channel not available');
    return;
  }
  
  const message = {
    pattern: 'wallet.update_balance',
    data: event,
  };

  this.channel.sendToQueue(
    'wallet.update_balance',
    Buffer.from(JSON.stringify(message)),
    { persistent: true }
  );
  this.logger.log(`Published ${event.type} for player ${event.playerId}: ${event.amount}`);
}
}