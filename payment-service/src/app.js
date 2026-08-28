require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const { connectRabbitMQ } = require('./messaging/rabbitmq');
const { initPaymentRequestedConsumer } = require('./messaging/consumers/payment-requested.consumer');
const paymentRoutes = require('./routes/payment.routes');

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use('/payments', paymentRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'Payment Service' });
});

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectRabbitMQ();
    await initPaymentRequestedConsumer();

    app.listen(PORT, () => {
      console.log(`Payment Service is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start Payment Service:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
