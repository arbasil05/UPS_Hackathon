const invoiceService = require('../services/invoice.service');

/**
 * Admin creates a new invoice.
 */
const createInvoice = async (req, res) => {
  try {
    const invoice = await invoiceService.createInvoice(req.body);
    return res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Get all invoices.
 * If user is CUSTOMER, strictly filters to only their invoices.
 */
const getInvoices = async (req, res) => {
  try {
    const { page, limit, status, search } = req.query;
    
    // Pass role and ID down to the service for database-level ownership filtering
    const result = await invoiceService.getInvoices({
      role: req.user.role,
      userId: req.user.id,
      page,
      limit,
      status,
      search
    });

    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * Get a specific invoice by ID.
 * If user is CUSTOMER, service enforces ownership.
 */
const getInvoice = async (req, res) => {
  try {
    const invoice = await invoiceService.getInvoiceById(req.params.id, req.user.role, req.user.id);
    
    // If invoice not found, or ownership check fails (returns null)
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    return res.status(200).json({ success: true, data: invoice });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * Admin updates an existing invoice.
 */
const updateInvoice = async (req, res) => {
  try {
    // Check if it exists
    const existing = await invoiceService.getInvoiceById(req.params.id, 'ADMIN');
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    const invoice = await invoiceService.updateInvoiceById(req.params.id, req.body);
    return res.status(200).json({ success: true, data: invoice });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createInvoice,
  getInvoices,
  getInvoice,
  updateInvoice
};
