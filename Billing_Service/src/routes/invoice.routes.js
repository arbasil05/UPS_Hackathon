const express = require('express');
const {
  createInvoice,
  getInvoices,
  getInvoice,
  updateInvoice,
  initiatePayment,
  downloadInvoicePdf
} = require('../controllers/invoice.controller');
const {
  validateCreateInvoice,
  validateUpdateInvoice
} = require('../middleware/invoice.validation');
const { authenticate } = require('../middleware/auth.middleware');
const authorize = require('../middleware/authz.middleware');

const router = express.Router();

// ----------------------------------------------------
// INVOICE ROUTES
// ----------------------------------------------------

// Create an invoice (Admin only)
router.post('/', authenticate, authorize('ADMIN'), validateCreateInvoice, createInvoice);

// Get invoices (Admin and Customer)
// (Ownership logic enforced inside service for Customers)
router.get('/', authenticate, authorize('ADMIN', 'CUSTOMER'), getInvoices);

// Get a specific invoice by ID (Admin and Customer)
// (Ownership logic enforced inside service for Customers)
router.get('/:id', authenticate, authorize('ADMIN', 'CUSTOMER'), getInvoice);

// Update a specific invoice by ID (Admin only)
router.patch('/:id', authenticate, authorize('ADMIN'), validateUpdateInvoice, updateInvoice);

// CUSTOMER initiates payment for an invoice
router.post('/:id/pay', authenticate, authorize('CUSTOMER'), initiatePayment);

// Download Invoice PDF
router.get('/:id/pdf', authenticate, authorize('ADMIN', 'CUSTOMER'), downloadInvoicePdf);

module.exports = router;
