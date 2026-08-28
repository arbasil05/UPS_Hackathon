const { verifyToken, getUserById } = require('../services/auth.service');

/**
 * Express middleware to authenticate requests using JWT stored in HTTP-only cookies.
 */
const authenticate = async (req, res, next) => {
  // Read token from the 'token' cookie parsed by cookie-parser
  const token = req.cookies && req.cookies.token;

  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Authentication required. Access denied.' 
    });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ 
      success: false, 
      message: 'Authentication failed. Invalid or expired token.' 
    });
  }

  try {
    const user = await getUserById(decoded.userId);
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'User associated with token no longer exists.' 
      });
    }

    // Attach user to the request context
    req.user = user;
    next();
  } catch (error) {
    console.error('Error in authentication middleware:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'An internal server error occurred during verification.' 
    });
  }
};

module.exports = {
  authenticate,
};
