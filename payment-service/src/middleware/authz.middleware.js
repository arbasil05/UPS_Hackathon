/**
 * Authorization middleware.
 * Verifies that the authenticated user has one of the allowed roles.
 * Must be used AFTER the `authenticate` middleware.
 * 
 * @param {...string} allowedRoles - A list of allowed roles (e.g., 'ADMIN', 'CUSTOMER')
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // Ensure the user object exists (should be set by `authenticate` middleware)
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        message: 'User authentication required. Access denied.'
      });
    }

    // Check if the user's role is in the list of allowed roles
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. You do not have the required permissions.'
      });
    }

    // User is authorized, proceed to the next middleware or controller function
    next();
  };
};

module.exports = authorize;
