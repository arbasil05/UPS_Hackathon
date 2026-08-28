const amqp = require('amqplib');

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
const EXCHANGE_NAME = 'billing.events';

let connection = null;
let channel = null;

const connectRabbitMQ = async () => {
  try {
    connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();

    // Assert the main exchange for the billing domain
    await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });

    console.log('Successfully connected to RabbitMQ (Billing Service)');
  } catch (error) {
    console.error('Failed to connect to RabbitMQ:', error);
    // In a production environment, you might want to implement retry logic here
  }
};

const getChannel = () => {
  if (!channel) {
    throw new Error('RabbitMQ channel not initialized. Call connectRabbitMQ first.');
  }
  return channel;
};

const getExchangeName = () => EXCHANGE_NAME;

module.exports = {
  connectRabbitMQ,
  getChannel,
  getExchangeName
};
