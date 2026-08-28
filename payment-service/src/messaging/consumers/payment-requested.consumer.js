const { getChannel, getExchangeName } = require('../rabbitmq');
const prisma = require('../../config/db');
const { processPayment } = require('../../services/payment-gateway.service');
const { publishPaymentResult } = require('../publishers/payment-result.publisher');

const QUEUE_NAME = 'payment-service.payment-requested';

const initPaymentRequestedConsumer = async () => {
  const channel = getChannel();
  const exchange = getExchangeName();

  await channel.assertQueue(QUEUE_NAME, { durable: true });
  await channel.bindQueue(QUEUE_NAME, exchange, 'payment.requested');

  channel.consume(QUEUE_NAME, async (msg) => {
    if (msg === null) return;

    let parsedContent;
    try {
      parsedContent = JSON.parse(msg.content.toString());
    } catch (e) {
      console.error('[PaymentRequestedConsumer] Malformed JSON:', e);
      return channel.nack(msg, false, false); // Drop it
    }

    const { eventId, eventType, correlationId, payload } = parsedContent;
    const { invoiceId, customerId, amount, currency } = payload;

    console.log(`[PaymentRequestedConsumer] Received ${eventType} (eventId: ${eventId})`);

    try {
      // 1. Check idempotency and create payment in one step
      let payment;
      try {
        payment = await prisma.payment.create({
          data: {
            requestEventId: eventId,
            invoiceId: Number(invoiceId),
            customerId: Number(customerId),
            amount: amount,
            currency: currency,
            status: 'PROCESSING'
          }
        });
      } catch (error) {
        if (error.code === 'P2002') {
          console.log(`[PaymentRequestedConsumer] Event ${eventId} already processed. Skipping...`);
          // Acknowledge duplicate safely
          channel.ack(msg);
          return;
        }
        throw error; // Rethrow other database errors
      }

      // 2. Mock Payment Gateway Call
      const gatewayResult = await processPayment({
        amount,
        currency,
        invoiceId
      });

      // 3. Update Payment Status
      const finalStatus = gatewayResult.success ? 'SUCCESS' : 'FAILED';
      const updatedPayment = await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: finalStatus,
          transactionId: gatewayResult.transactionId
        }
      });

      // 4. Publish Event
      await publishPaymentResult(finalStatus, updatedPayment, correlationId);

      // 5. Acknowledge successfully processed message
      channel.ack(msg);
      console.log(`[PaymentRequestedConsumer] Processed and acknowledged event ${eventId}`);
    } catch (error) {
      console.error('[PaymentRequestedConsumer] Error processing message:', error);
      // Nack, allow redelivery for MVP simplicity
      channel.nack(msg, false, true); 
    }
  });

  console.log(`[PaymentRequestedConsumer] Listening on queue: ${QUEUE_NAME}`);
};

module.exports = {
  initPaymentRequestedConsumer
};
