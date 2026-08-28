const invoiceService = require('../services/invoice.service');
const paymentPublisher = require('../messaging/publishers/payment.publisher');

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
    const { page, limit, status, search, fromDate, toDate, dateType } = req.query;
    
    // Pass role and ID down to the service for database-level ownership filtering
    const result = await invoiceService.getInvoices({
      role: req.user.role,
      userId: req.user.id,
      page,
      limit,
      status,
      search,
      fromDate,
      toDate,
      dateType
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

/**
 * CUSTOMER initiates a payment for an invoice.
 */
const initiatePayment = async (req, res) => {
  try {
    const invoiceId = Number(req.params.id);
    const userId = req.user.id;
    
    // 1 & 2. Role and auth are already checked by middleware
    
    // 3 & 4. Invoice must exist and belong to customer
    const invoice = await invoiceService.getInvoiceById(invoiceId, req.user.role, userId);
    
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    // 5 & 6. Invoice must be payable (not PAID)
    if (invoice.status === 'PAID') {
      return res.status(400).json({ success: false, message: 'Invoice is already paid.' });
    }

    // 7. Determine payment amount from invoice totalAmount
    const amount = invoice.totalAmount;
    const currency = 'INR'; // Defaulting to INR for MVP
    const customerId = invoice.customerId;

    // Publish PaymentRequested event
    await paymentPublisher.publishPaymentRequested({
      invoiceId,
      customerId,
      amount,
      currency
    });

    // Return 202 Accepted immediately
    return res.status(202).json({
      success: true,
      message: 'Payment initiated',
      status: 'PROCESSING',
      invoiceId
    });

  } catch (error) {
    console.error('Error initiating payment:', error);
    return res.status(500).json({ success: false, message: 'Internal server error while initiating payment' });
  }
};

/**
 * Download Invoice PDF.
 */
const { generateInvoicePdf } = require('../services/pdf.service');
const PDFDocument = require('pdfkit');

const downloadInvoicePdf = async (req, res) => {
  try {
    const invoiceId = Number(req.params.id);
    
    if (isNaN(invoiceId)) {
      return res.status(400).json({ success: false, message: 'Invalid invoice ID' });
    }

    // Reuse existing service method which natively enforces Customer ownership
    const invoice = await invoiceService.getInvoiceById(invoiceId, req.user.role, req.user.id);

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`
    );

    // Initialize and stream document
    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    generateInvoicePdf(doc, invoice);

    doc.end();

  } catch (error) {
    console.error('Error generating PDF:', error);
    if (!res.headersSent) {
      return res.status(500).json({ success: false, message: 'Internal server error while generating PDF' });
    }
    // If headers already sent, the stream is broken, we cannot send JSON.
    res.end();
  }
};

module.exports = {
  createInvoice,
  getInvoices,
  getInvoice,
  updateInvoice,
  initiatePayment,
  downloadInvoicePdf
};
