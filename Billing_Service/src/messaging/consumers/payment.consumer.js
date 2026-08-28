const { getChannel, getExchangeName } = require('../rabbitmq');
const prisma = require('../../config/db');

const QUEUE_NAME = 'billing-service.payment-events';

/**
 * Initializes the consumer for payment result events.
 */
const initPaymentConsumer = async () => {
  const channel = getChannel();
  const exchange = getExchangeName();

  // Assert queue and bind to relevant routing keys
  await channel.assertQueue(QUEUE_NAME, { durable: true });
  await channel.bindQueue(QUEUE_NAME, exchange, 'payment.completed');
  await channel.bindQueue(QUEUE_NAME, exchange, 'payment.failed');

  // Start consuming messages
  channel.consume(QUEUE_NAME, async (msg) => {
    if (msg === null) return;

    try {
      const routingKey = msg.fields.routingKey;
      const content = JSON.parse(msg.content.toString());
      const { eventId, eventType, payload } = content;

      console.log(`[PaymentConsumer] Received ${routingKey} (eventId: ${eventId})`);

      if (routingKey === 'payment.completed') {
        await handlePaymentCompleted(eventId, eventType, payload);
      } else if (routingKey === 'payment.failed') {
        await handlePaymentFailed(eventId, eventType, payload);
      }

      // Manual acknowledgment after successful processing
      channel.ack(msg);
    } catch (error) {
      // Prisma P2002: Unique constraint failed
      if (error.code === 'P2002' && error.meta && error.meta.target && error.meta.target.includes('eventId')) {
        console.log(`[PaymentConsumer] Event ${JSON.parse(msg.content.toString()).eventId} already processed. Skipping...`);
        // Acknowledge because it's a duplicate and we safely ignored it
        channel.ack(msg);
      } else {
        console.error('[PaymentConsumer] Error processing message:', error);
        // Nack the message without requeueing (or requeueing depending on strategy)
        // For MVP, we requeue (requeue = false means it will be dead-lettered or dropped)
        channel.nack(msg, false, false);
      }
    }
  });

  console.log(`[PaymentConsumer] Listening on queue: ${QUEUE_NAME}`);
};

const handlePaymentCompleted = async (eventId, eventType, payload) => {
  const { invoiceId, paymentId } = payload;

  await prisma.$transaction(async (tx) => {
    // 1. Check and insert processed event. If exists, will throw P2002.
    await tx.processedEvent.create({
      data: {
        eventId,
        eventType
      }
    });

    // 2. Update Invoice to PAID safely
    const invoice = await tx.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) {
      throw new Error(`Invoice ${invoiceId} not found`);
    }

    // Optional safety: if it's already PAID, we can just log it or skip update,
    // but the ProcessedEvent idempotency handles duplicates of THIS event.
    if (invoice.status !== 'PAID') {
      await tx.invoice.update({
        where: { id: invoiceId },
        data: { status: 'PAID' }
      });
      console.log(`[PaymentConsumer] Invoice ${invoiceId} marked as PAID.`);
    } else {
      console.log(`[PaymentConsumer] Invoice ${invoiceId} was already PAID (handled by a different event maybe?).`);
    }
  });
};

const handlePaymentFailed = async (eventId, eventType, payload) => {
  const { invoiceId, paymentId } = payload;

  await prisma.$transaction(async (tx) => {
    // 1. Check and insert processed event. If exists, will throw P2002.
    await tx.processedEvent.create({
      data: {
        eventId,
        eventType
      }
    });

    // We do NOT update the invoice status to PAID or FAILED (it remains PENDING/OVERDUE).
    console.log(`[PaymentConsumer] Processed PaymentFailed for Invoice ${invoiceId}. Status unchanged.`);
  });
};

module.exports = {
  initPaymentConsumer
};
