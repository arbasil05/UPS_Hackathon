const paymentService = require('../services/payment.service');

/**
 * Get payment history.
 */
const getPayments = async (req, res) => {
  try {
    const result = await paymentService.getPayments(req.query, req.user);
    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * Get payment by ID.
 */
const getPaymentById = async (req, res) => {
  try {
    const paymentId = req.params.id;
    const payment = await paymentService.getPaymentById(paymentId, req.user);
    
    return res.status(200).json({
      success: true,
      data: payment
    });
  } catch (error) {
    console.error('Error fetching payment:', error);
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports = {
  getPayments,
  getPaymentById
};
