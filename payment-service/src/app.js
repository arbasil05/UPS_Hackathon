require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const { connectRabbitMQ } = require('./messaging/rabbitmq');
const { initPaymentRequestedConsumer } = require('./messaging/consumers/payment-requested.consumer');
const paymentRoutes = require('./routes/payment.routes');

const app = express();
const cors = require('cors');

const allowedOrigins = ['http://localhost:5173', 'http://localhost:5174'];
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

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
