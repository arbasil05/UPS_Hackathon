const dotenv = require('dotenv');
// Load environment variables immediately
dotenv.config();

const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const customerRoutes = require('./routes/customer.routes');
const invoiceRoutes = require('./routes/invoice.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();

// Middleware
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
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use('/auth', authRoutes);
app.use('/customers', customerRoutes);
app.use('/invoices', invoiceRoutes);
app.use('/admin/dashboard', dashboardRoutes);

// Basic Health Check Route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'Billing Service' });
});

const { connectRabbitMQ } = require('./messaging/rabbitmq');
const { initPaymentConsumer } = require('./messaging/consumers/payment.consumer');

// Port configuration
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Initialize Messaging Infrastructure
    await connectRabbitMQ();
    await initPaymentConsumer();

    app.listen(PORT, () => {
      console.log(`Billing Service is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start Billing Service:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
