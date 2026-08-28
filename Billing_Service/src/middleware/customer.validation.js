/**
 * Validates data for creating a new customer (Admin only).
 */
const validateCreateCustomer = (req, res, next) => {
  const { name, email, password, companyName, address, phone } = req.body;
  const errors = {};

  if (!name || typeof name !== 'string' || name.trim() === '') {
    errors.name = 'Name is required.';
  }

  if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = 'A valid email address is required.';
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.password = 'Password must be at least 6 characters long.';
  }

  if (companyName !== undefined && typeof companyName !== 'string') {
    errors.companyName = 'Company name must be a string.';
  }

  if (address !== undefined && typeof address !== 'string') {
    errors.address = 'Address must be a string.';
  }

  if (phone !== undefined && typeof phone !== 'string') {
    errors.phone = 'Phone must be a string.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

/**
 * Validates data for updating a customer profile.
 * Ensure restricted fields are not included or modify them out.
 */
const validateUpdateCustomer = (req, res, next) => {
  const { companyName, address, phone, userId, role, password, id, customerId } = req.body;
  const errors = {};

  // Reject attempts to update restricted fields
  if (userId || role || password || id || customerId) {
    return res.status(400).json({ 
      success: false, 
      message: 'Request contains restricted fields that cannot be updated.' 
    });
  }

  if (companyName !== undefined && typeof companyName !== 'string') {
    errors.companyName = 'Company name must be a string.';
  }

  if (address !== undefined && typeof address !== 'string') {
    errors.address = 'Address must be a string.';
  }

  if (phone !== undefined && typeof phone !== 'string') {
    errors.phone = 'Phone must be a string.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

module.exports = {
  validateCreateCustomer,
  validateUpdateCustomer
};
