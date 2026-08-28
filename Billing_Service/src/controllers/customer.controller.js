const customerService = require('../services/customer.service');

/**
 * Get the current authenticated customer's profile.
 */
const getMyProfile = async (req, res) => {
  try {
    const customer = await customerService.getCustomerProfile(req.user.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer profile not found' });
    }
    return res.status(200).json({ success: true, data: customer });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * Update the current authenticated customer's profile.
 */
const updateMyProfile = async (req, res) => {
  try {
    const customer = await customerService.updateCustomerProfile(req.user.id, req.body);
    return res.status(200).json({ success: true, data: customer });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Admin: Create a new customer and user account.
 */
const createCustomer = async (req, res) => {
  try {
    const customer = await customerService.createCustomerAdmin(req.body);
    return res.status(201).json({ success: true, data: customer });
  } catch (error) {
    // If it's a known conflict like email
    if (error.message.includes('email address already exists')) {
      return res.status(409).json({ success: false, message: error.message });
    }
    return res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Admin: Get all customers with pagination.
 */
const getCustomers = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const result = await customerService.getAllCustomers(page, limit);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * Admin: Get a customer by their ID.
 */
const getCustomer = async (req, res) => {
  try {
    const customer = await customerService.getCustomerById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    return res.status(200).json({ success: true, data: customer });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * Admin: Update a customer by their ID.
 */
const updateCustomer = async (req, res) => {
  try {
    const customer = await customerService.updateCustomerAdmin(req.params.id, req.body);
    return res.status(200).json({ success: true, data: customer });
  } catch (error) {
    if (error.message === 'Customer not found') {
      return res.status(404).json({ success: false, message: error.message });
    }
    if (error.message.includes('Email address is already in use')) {
      return res.status(409).json({ success: false, message: error.message });
    }
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  createCustomer,
  getCustomers,
  getCustomer,
  updateCustomer
};
