const express = require('express');
const { getPayments, getPaymentById } = require('../controllers/payment.controller');
const { authenticate } = require('../middleware/auth.middleware');
const authorize = require('../middleware/authz.middleware');

const router = express.Router();

// Get payment history (CUSTOMER can see own, ADMIN can see all and filter by customerId)
router.get('/', authenticate, authorize('ADMIN', 'CUSTOMER'), getPayments);

// Get single payment by ID
router.get('/:id', authenticate, authorize('ADMIN', 'CUSTOMER'), getPaymentById);

module.exports = router;
