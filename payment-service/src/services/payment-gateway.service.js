const crypto = require('crypto');

/**
 * Mock payment gateway.
 * Deterministically returns SUCCESS or FAILED based on the MOCK_PAYMENT_RESULT env var.
 * In a real-world scenario, this would contact Stripe, Razorpay, etc.
 *
 * @param {Object} params
 * @param {string|number} params.amount
 * @param {string} params.currency
 * @param {number} params.invoiceId
 * @returns {Promise<{success: boolean, transactionId: string}>}
 */
const processPayment = async ({ amount, currency, invoiceId }) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  const result = process.env.MOCK_PAYMENT_RESULT || 'SUCCESS';
  const transactionId = `txn_mock_${crypto.randomBytes(8).toString('hex')}`;

  if (result === 'SUCCESS') {
    return {
      success: true,
      transactionId
    };
  } else {
    return {
      success: false,
      transactionId
    };
  }
};

module.exports = {
  processPayment
};
