const jwt = require('jsonwebtoken');

const authenticate = async (req, res, next) => {
  const token = req.cookies && req.cookies.token;

  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Authentication required. Access denied.' 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    
    // Set basic user context from the decoded token
    req.user = {
      id: decoded.userId,
      role: decoded.role
    };

    // If the user is a CUSTOMER, we MUST resolve their customerId via the Billing Service
    if (decoded.role === 'CUSTOMER') {
      const BILLING_URL = process.env.BILLING_SERVICE_URL || 'http://localhost:5000';
      
      const response = await fetch(`${BILLING_URL}/customers/me`, {
        method: 'GET',
        headers: {
          'Cookie': `token=${token}` // Pass the existing JWT natively
        }
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 404) {
          return res.status(401).json({
            success: false,
            message: 'Customer identity could not be resolved or does not exist.'
          });
        }
        throw new Error(`Billing Service returned status: ${response.status}`);
      }

      const responseData = await response.json();
      
      if (!responseData.success || !responseData.data || !responseData.data.id) {
         return res.status(401).json({
           success: false,
           message: 'Customer identity resolution failed. Invalid data format.'
         });
      }

      // Attach the securely fetched customerId
      req.user.customerId = responseData.data.id;
    }

    next();
  } catch (error) {
    console.error('Error in authentication middleware (Payment Service):', error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication failed. Invalid or expired token.' 
      });
    }
    return res.status(500).json({ 
      success: false, 
      message: 'An internal server error occurred during verification.' 
    });
  }
};

module.exports = {
  authenticate,
};
