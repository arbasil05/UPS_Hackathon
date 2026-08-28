const express = require('express');
const { register, login, logout, me } = require('../controllers/auth.controller');
const { validateRegister, validateLogin } = require('../middleware/auth.validation');
const { authenticate } = require('../middleware/auth.middleware');
const authorize = require('../middleware/authz.middleware');

const router = express.Router();

// Auth Endpoints
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/logout', logout);

// Protected Auth Endpoints
// Example 1: Accessible by both ADMIN and CUSTOMER
router.get('/me', authenticate, authorize('ADMIN', 'CUSTOMER'), me);

// Example 2: Accessible ONLY by ADMIN
router.get('/admin-only', authenticate, authorize('ADMIN'), (req, res) => {
  res.json({ message: "Welcome Admin!" });
});

module.exports = router;
