const express = require('express');
const { getDashboardSummary, getCustomerDashboardSummary, getRevenueTrend } = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth.middleware');
const authorize = require('../middleware/authz.middleware');

const router = express.Router();

// Both endpoints are strictly restricted to ADMIN role only
router.get('/summary', authenticate, authorize('ADMIN'), getDashboardSummary);
router.get('/revenue-trend', authenticate, authorize('ADMIN'), getRevenueTrend);

// Customer Dashboard Summary
router.get('/customer-summary', authenticate, authorize('CUSTOMER'), getCustomerDashboardSummary);

module.exports = router;
