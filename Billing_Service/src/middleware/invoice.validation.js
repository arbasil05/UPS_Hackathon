/**
 * Validates data for creating a new invoice.
 */
const validateCreateInvoice = (req, res, next) => {
  const { customerId, dueDate, items, invoiceNumber, subtotal, taxAmount, totalAmount, status } = req.body;
  const errors = {};

  // Reject calculated/auto-generated fields
  if (invoiceNumber || subtotal || taxAmount || totalAmount || status) {
    return res.status(400).json({ 
      success: false, 
      message: 'Request contains calculated or auto-generated fields that cannot be provided.' 
    });
  }

  if (!customerId || typeof customerId !== 'number') {
    errors.customerId = 'Customer ID is required and must be a number.';
  }

  if (!dueDate || isNaN(Date.parse(dueDate))) {
    errors.dueDate = 'A valid due date is required.';
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    errors.items = 'At least one invoice item is required.';
  } else {
    // Validate each item
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.description || typeof item.description !== 'string') {
        errors[`items[${i}].description`] = 'Description is required and must be a string.';
      }
      if (item.quantity === undefined || typeof item.quantity !== 'number' || item.quantity <= 0) {
        errors[`items[${i}].quantity`] = 'Quantity is required and must be a number greater than 0.';
      }
      if (item.unitPrice === undefined || typeof item.unitPrice !== 'number' || item.unitPrice < 0) {
        errors[`items[${i}].unitPrice`] = 'Unit price is required and must be a non-negative number.';
      }
      if (item.taxRate === undefined || typeof item.taxRate !== 'number' || item.taxRate < 0) {
        errors[`items[${i}].taxRate`] = 'Tax rate is required and must be a non-negative number.';
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

/**
 * Validates data for updating an existing invoice.
 */
const validateUpdateInvoice = (req, res, next) => {
  const { id, customerId, invoiceNumber, subtotal, taxAmount, totalAmount, dueDate, status } = req.body;
  const errors = {};

  // Reject calculated/auto-generated/restricted fields
  if (id || customerId || invoiceNumber || subtotal || taxAmount || totalAmount) {
    return res.status(400).json({ 
      success: false, 
      message: 'Request contains restricted fields (ID, customer, totals) that cannot be directly modified.' 
    });
  }

  if (dueDate !== undefined && isNaN(Date.parse(dueDate))) {
    errors.dueDate = 'If provided, due date must be valid.';
  }

  if (status !== undefined && !['PENDING', 'PAID', 'OVERDUE'].includes(status)) {
    errors.status = 'Status must be PENDING, PAID, or OVERDUE.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

module.exports = {
  validateCreateInvoice,
  validateUpdateInvoice
};
