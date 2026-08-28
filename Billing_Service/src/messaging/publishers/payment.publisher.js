const { getChannel, getExchangeName } = require('../rabbitmq');
const crypto = require('crypto');

/**
 * Publishes a PaymentRequested event.
 * 
 * @param {Object} data 
 * @param {number} data.invoiceId
 * @param {number} data.customerId
 * @param {string|number} data.amount
 * @param {string} data.currency
 */
const publishPaymentRequested = async ({ invoiceId, customerId, amount, currency }) => {
  const channel = getChannel();
  const exchange = getExchangeName();
  const routingKey = 'payment.requested';

  // Generate unique eventId and correlationId
  const eventId = crypto.randomUUID();
  const correlationId = crypto.randomUUID();

  const eventPayload = {
    eventId,
    eventType: 'PaymentRequested',
    correlationId,
    occurredAt: new Date().toISOString(),
    payload: {
      invoiceId,
      customerId,
      amount: amount.toString(), // Convert Decimal to string for safe transmission
      currency
    }
  };

  const messageBuffer = Buffer.from(JSON.stringify(eventPayload));

  // Publish the message
  const success = channel.publish(exchange, routingKey, messageBuffer, {
    persistent: true,
    messageId: eventId,
    correlationId: correlationId,
    contentType: 'application/json'
  });

  if (!success) {
    console.warn(`[PaymentPublisher] Channel buffer full, message ${eventId} may be delayed.`);
  } else {
    console.log(`[PaymentPublisher] Published PaymentRequested (eventId: ${eventId}, invoiceId: ${invoiceId})`);
  }

  return eventId;
};

module.exports = {
  publishPaymentRequested
};
