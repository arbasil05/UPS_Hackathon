const { verifyToken, getUserById } = require('../services/auth.service');
const {
  cookieNameForOrigin,
  ADMIN_COOKIE,
  CUSTOMER_COOKIE,
  ADMIN_ORIGIN,
  CUSTOMER_ORIGIN,
} = require('../controllers/auth.controller');

/**
 * Selects which JWT cookie to read based on the request's Origin header.
 *
 * Security model:
 *   - Origin determines WHICH cookie is selected (routing, not auth).
 *   - The JWT inside that cookie is then verified cryptographically.
 *   - The role in the verified JWT is what drives authorization — never the Origin.
 *
 * Fallback for internal / server-to-server requests (no Origin):
 *   Try admin_session first, then customer_session.
 *   This covers direct API calls (e.g. Postman, health checks).
 */
function resolveToken(req) {
  if (!req.cookies) return null;

  const origin = req.get('Origin') || req.get('Referer') || '';

  // Trusted frontend origins → deterministic cookie selection
  if (origin.startsWith(ADMIN_ORIGIN)) {
    return req.cookies[ADMIN_COOKIE] || null;
  }
  if (origin.startsWith(CUSTOMER_ORIGIN)) {
    return req.cookies[CUSTOMER_COOKIE] || null;
  }

  // Unknown or missing Origin (internal tooling / Postman) → try both, prefer admin
  return req.cookies[ADMIN_COOKIE] || req.cookies[CUSTOMER_COOKIE] || null;
}

/**
 * Authentication middleware.
 * Reads the appropriate role-specific cookie, verifies the JWT,
 * and attaches the full user object to req.user.
 *
 * Authorization (role checking) is still delegated to authz.middleware.
 */
const authenticate = async (req, res, next) => {
  const token = resolveToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Access denied.',
    });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: 'Authentication failed. Invalid or expired token.',
    });
  }

  try {
    const user = await getUserById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User associated with token no longer exists.',
      });
    }

    // Attach user to request — role is authoritative from the database, not from the JWT alone
    req.user = user;
    next();
  } catch (error) {
    console.error('Error in authentication middleware:', error);
    return res.status(500).json({
      success: false,
      message: 'An internal server error occurred during verification.',
    });
  }
};

module.exports = { authenticate };
