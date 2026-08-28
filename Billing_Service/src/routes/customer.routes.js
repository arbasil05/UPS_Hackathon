const express = require('express');
const {
  getMyProfile,
  updateMyProfile,
  createCustomer,
  getCustomers,
  getCustomer,
  updateCustomer
} = require('../controllers/customer.controller');
const {
  validateCreateCustomer,
  validateUpdateCustomer
} = require('../middleware/customer.validation');
const { authenticate } = require('../middleware/auth.middleware');
const authorize = require('../middleware/authz.middleware');

const router = express.Router();

// ----------------------------------------------------
// CUSTOMER & ADMIN PROFILE ROUTES
// ----------------------------------------------------

// Both Admin and Customer can access their own profile
router.get('/me', authenticate, authorize('CUSTOMER', 'ADMIN'), getMyProfile);
router.put('/me', authenticate, authorize('CUSTOMER', 'ADMIN'), validateUpdateCustomer, updateMyProfile);

// ----------------------------------------------------
// ADMIN ONLY ROUTES
// ----------------------------------------------------

// Get all customers (Admin only)
router.get('/', authenticate, authorize('ADMIN'), getCustomers);

// Create a new customer (Admin only)
router.post('/', authenticate, authorize('ADMIN'), validateCreateCustomer, createCustomer);

// Get a specific customer by ID (Admin only)
router.get('/:id', authenticate, authorize('ADMIN'), getCustomer);

// Update a specific customer by ID (Admin only)
router.put('/:id', authenticate, authorize('ADMIN'), validateUpdateCustomer, updateCustomer);

module.exports = router;
