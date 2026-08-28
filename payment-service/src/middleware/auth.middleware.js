const jwt = require('jsonwebtoken');

// ─── Cookie config (mirrors Billing_Service) ───────────────────────────────────
const ADMIN_COOKIE    = process.env.ADMIN_COOKIE_NAME    || 'admin_session';
const CUSTOMER_COOKIE = process.env.CUSTOMER_COOKIE_NAME || 'customer_session';
const ADMIN_ORIGIN    = process.env.ADMIN_FRONTEND_URL    || 'http://localhost:5173';
const CUSTOMER_ORIGIN = process.env.CUSTOMER_FRONTEND_URL || 'http://localhost:5174';

/**
 * Selects the correct JWT cookie based on the incoming request's Origin header.
 * Mirrors the same logic as the Billing Service auth middleware so both services
 * make identical cookie-selection decisions.
 *
 * Security note: Origin selects WHICH cookie to read.
 *               The JWT inside is still cryptographically verified.
 *               Role enforcement happens in authz.middleware after this.
 */
function resolveToken(req) {
  if (!req.cookies) return null;

  const origin = req.get('Origin') || req.get('Referer') || '';

  if (origin.startsWith(ADMIN_ORIGIN))    return req.cookies[ADMIN_COOKIE]    || null;
  if (origin.startsWith(CUSTOMER_ORIGIN)) return req.cookies[CUSTOMER_COOKIE] || null;

  // Internal / unknown origin — try both, prefer admin
  return req.cookies[ADMIN_COOKIE] || req.cookies[CUSTOMER_COOKIE] || null;
}

const authenticate = async (req, res, next) => {
  const token = resolveToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Access denied.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);

    // Basic user context from the verified JWT
    req.user = {
      id:   decoded.userId,
      role: decoded.role,
    };

    // For CUSTOMER requests we must also resolve their customerId from the Billing Service.
    // We pass the same token in the correct role-specific cookie header so the Billing
    // Service auth middleware can authenticate the internal request correctly.
    if (decoded.role === 'CUSTOMER') {
      const BILLING_URL = process.env.BILLING_SERVICE_URL || 'http://localhost:5000';

      // The internal call has no browser Origin — Billing auth middleware will fall back
      // to trying admin_session then customer_session.  We explicitly send the customer
      // token in the customer_session cookie so the fallback picks it up correctly.
      const response = await fetch(`${BILLING_URL}/customers/me`, {
        method: 'GET',
        headers: {
          // Send the token in the correct named cookie so Billing's auth middleware
          // can resolve it even without an Origin header on this server-to-server call.
          'Cookie': `${CUSTOMER_COOKIE}=${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 404) {
          return res.status(401).json({
            success: false,
            message: 'Customer identity could not be resolved or does not exist.',
          });
        }
        throw new Error(`Billing Service returned status: ${response.status}`);
      }

      const responseData = await response.json();

      if (!responseData.success || !responseData.data || !responseData.data.id) {
        return res.status(401).json({
          success: false,
          message: 'Customer identity resolution failed. Invalid data format.',
        });
      }

      // Attach the securely-fetched customerId
      req.user.customerId = responseData.data.id;
    }

    next();
  } catch (error) {
    console.error('Error in authentication middleware (Payment Service):', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. Invalid or expired token.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'An internal server error occurred during verification.',
    });
  }
};

module.exports = { authenticate };
