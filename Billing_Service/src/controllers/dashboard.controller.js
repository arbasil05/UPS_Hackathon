const dashboardService = require('../services/dashboard.service');

/**
 * Get Admin Dashboard Summary (Invoice counts and collection metrics).
 */
const getDashboardSummary = async (req, res) => {
  try {
    const data = await dashboardService.getDashboardSummary();
    return res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get Customer Dashboard Summary (Invoice counts and collection metrics).
 */
const getCustomerDashboardSummary = async (req, res) => {
  try {
    const userId = req.user.id; // From authenticate middleware
    const data = await dashboardService.getCustomerDashboardSummary(userId);
    return res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error fetching customer dashboard summary:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get Revenue Trend over time (grouped by 6m, 30d, or 1y).
 */
const getRevenueTrend = async (req, res) => {
  try {
    const period = req.query.period || '6m';
    const token = req.cookies.admin_session || req.cookies.customer_session;
    const data = await dashboardService.getRevenueTrend(period, token);
    return res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error fetching revenue trend:', error);
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getDashboardSummary,
  getCustomerDashboardSummary,
  getRevenueTrend
};
