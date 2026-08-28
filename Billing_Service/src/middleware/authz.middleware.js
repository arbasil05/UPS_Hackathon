/**
 * Role-based authorization middleware.
 * Ensures the authenticated user has one of the allowed roles.
 * Must be used AFTER the authenticate middleware.
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Forbidden'
      });
    }

    next();
  };
};

module.exports = authorize;
