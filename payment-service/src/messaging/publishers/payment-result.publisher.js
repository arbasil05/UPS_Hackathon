const { getChannel, getExchangeName } = require('../rabbitmq');
const crypto = require('crypto');

/**
 * Publishes either payment.completed or payment.failed.
 * 
 * @param {string} type 'SUCCESS' | 'FAILED'
 * @param {Object} payment The payment database record
 * @param {string} originalCorrelationId The correlationId from the incoming request
 */
const publishPaymentResult = async (type, payment, originalCorrelationId) => {
  const channel = getChannel();
  const exchange = getExchangeName();
  const routingKey = type === 'SUCCESS' ? 'payment.completed' : 'payment.failed';
  const eventType = type === 'SUCCESS' ? 'PaymentCompleted' : 'PaymentFailed';

  const eventId = crypto.randomUUID();

  const eventPayload = {
    eventId,
    eventType,
    correlationId: originalCorrelationId, // propagate correlation ID
    occurredAt: new Date().toISOString(),
    payload: {
      paymentId: payment.id,
      invoiceId: payment.invoiceId,
      customerId: payment.customerId,
      amount: payment.amount.toString(),
      currency: payment.currency,
      transactionId: payment.transactionId
    }
  };

  const messageBuffer = Buffer.from(JSON.stringify(eventPayload));

  const success = channel.publish(exchange, routingKey, messageBuffer, {
    persistent: true,
    messageId: eventId,
    correlationId: originalCorrelationId,
    contentType: 'application/json'
  });

  if (!success) {
    console.warn(`[PaymentResultPublisher] Buffer full, message ${eventId} may be delayed.`);
  } else {
    console.log(`[PaymentResultPublisher] Published ${eventType} (paymentId: ${payment.id}, invoiceId: ${payment.invoiceId})`);
  }

  return eventId;
};

module.exports = {
  publishPaymentResult
};
