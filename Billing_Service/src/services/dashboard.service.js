const prisma = require('../config/db');

/**
 * Helper to safely convert Prisma Decimal sum to formatted string.
 * @param {Object} agg 
 * @returns {string}
 */
const formatSum = (agg) => {
  if (!agg || !agg._sum || agg._sum.totalAmount === null || agg._sum.totalAmount === undefined) {
    return '0.00';
  }
  return parseFloat(agg._sum.totalAmount.toString()).toFixed(2);
};

/**
 * Fetch Admin Dashboard summary metrics.
 */
const getDashboardSummary = async () => {
  const now = new Date();

  // Overdue condition: status is not PAID and dueDate has passed
  const overdueWhere = {
    status: { not: 'PAID' },
    dueDate: { lt: now }
  };

  // Pending condition: status is not PAID and dueDate has not passed yet
  const pendingWhere = {
    status: { not: 'PAID' },
    dueDate: { gte: now }
  };

  // Paid condition: status is PAID
  const paidWhere = {
    status: 'PAID'
  };

  // Execute database-level counts and aggregations in parallel using Promise.all
  const [
    totalCount,
    paidCount,
    pendingCount,
    overdueCount,
    collectedAgg,
    pendingAgg,
    overdueAgg
  ] = await Promise.all([
    prisma.invoice.count(),
    prisma.invoice.count({ where: paidWhere }),
    prisma.invoice.count({ where: pendingWhere }),
    prisma.invoice.count({ where: overdueWhere }),
    prisma.invoice.aggregate({ _sum: { totalAmount: true }, where: paidWhere }),
    prisma.invoice.aggregate({ _sum: { totalAmount: true }, where: pendingWhere }),
    prisma.invoice.aggregate({ _sum: { totalAmount: true }, where: overdueWhere })
  ]);

  return {
    invoices: {
      total: totalCount,
      paid: paidCount,
      pending: pendingCount,
      overdue: overdueCount
    },
    collection: {
      collected: formatSum(collectedAgg),
      pending: formatSum(pendingAgg),
      overdue: formatSum(overdueAgg)
    }
  };
};

/**
 * Fetch Customer Dashboard summary metrics.
 */
const getCustomerDashboardSummary = async (userId) => {
  const customer = await prisma.customer.findUnique({ where: { userId } });
  if (!customer) throw new Error('Customer profile not found.');

  const now = new Date();
  const customerId = customer.id;

  // Overdue condition: status is not PAID and dueDate has passed
  const overdueWhere = {
    customerId,
    status: { not: 'PAID' },
    dueDate: { lt: now }
  };

  // Pending condition: status is not PAID and dueDate has not passed yet
  const pendingWhere = {
    customerId,
    status: { not: 'PAID' },
    dueDate: { gte: now }
  };

  // Paid condition: status is PAID
  const paidWhere = {
    customerId,
    status: 'PAID'
  };

  const totalWhere = { customerId };

  // Execute database-level counts and aggregations in parallel
  const [
    totalCount,
    paidCount,
    pendingCount,
    overdueCount,
    collectedAgg,
    pendingAgg,
    overdueAgg
  ] = await Promise.all([
    prisma.invoice.count({ where: totalWhere }),
    prisma.invoice.count({ where: paidWhere }),
    prisma.invoice.count({ where: pendingWhere }),
    prisma.invoice.count({ where: overdueWhere }),
    prisma.invoice.aggregate({ _sum: { totalAmount: true }, where: paidWhere }),
    prisma.invoice.aggregate({ _sum: { totalAmount: true }, where: pendingWhere }),
    prisma.invoice.aggregate({ _sum: { totalAmount: true }, where: overdueWhere })
  ]);

  return {
    invoices: {
      total: totalCount,
      paid: paidCount,
      pending: pendingCount,
      overdue: overdueCount
    },
    collection: {
      collected: formatSum(collectedAgg),
      pending: formatSum(pendingAgg),
      overdue: formatSum(overdueAgg)
    }
  };
};

/**
 * Fetch Revenue Trend grouped by time period (6m, 30d, 1y).
 * 
 * @param {string} period '6m' | '30d' | '1y'
 */
const getRevenueTrend = async (period = '6m', token = '') => {
  const validPeriods = ['6m', '30d', '1y'];
  const p = (period || '6m').toLowerCase();

  if (!validPeriods.includes(p)) {
    const error = new Error('Invalid period parameter. Supported values: 6m, 30d, 1y');
    error.statusCode = 400;
    throw error;
  }

  const now = new Date();
  const buckets = [];
  let startDate;

  if (p === '6m') {
    // Last 6 months (chronological) using UTC
    for (let i = 5; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      const yr = d.getUTCFullYear();
      const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
      buckets.push(`${yr}-${mo}`);
    }
    startDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));
  } else if (p === '1y') {
    // Last 12 months (chronological) using UTC
    for (let i = 11; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      const yr = d.getUTCFullYear();
      const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
      buckets.push(`${yr}-${mo}`);
    }
    startDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1));
  } else if (p === '30d') {
    // Last 30 days (chronological) using UTC
    for (let i = 29; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
      const yr = d.getUTCFullYear();
      const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
      const dy = String(d.getUTCDate()).padStart(2, '0');
      buckets.push(`${yr}-${mo}-${dy}`);
    }
    startDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29, 0, 0, 0));
  }

  // Fetch successful payments from Payment Service
  let paidPayments = [];
  try {
    const paymentServiceUrl = process.env.PAYMENT_SERVICE_URL || 'http://localhost:5001';
    const response = await fetch(`${paymentServiceUrl}/payments?status=SUCCESS&limit=10000`, {
      headers: {
        'Cookie': `admin_session=${token}`
      }
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success && result.payments) {
        paidPayments = result.payments.filter(p => new Date(p.createdAt) >= startDate);
      }
    } else {
      console.error('[DashboardService] Failed to fetch payments from Payment Service:', await response.text());
    }
  } catch (error) {
    console.error('[DashboardService] Error fetching from payment service:', error);
  }

  // Map revenue sums to buckets
  const revenueMap = {};
  buckets.forEach(b => { revenueMap[b] = 0; });

  for (const pmt of paidPayments) {
    const dateObj = new Date(pmt.createdAt);
    let key;
    if (p === '30d') {
      const yr = dateObj.getUTCFullYear();
      const mo = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
      const dy = String(dateObj.getUTCDate()).padStart(2, '0');
      key = `${yr}-${mo}-${dy}`;
    } else {
      const yr = dateObj.getUTCFullYear();
      const mo = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
      key = `${yr}-${mo}`;
    }

    if (revenueMap[key] !== undefined) {
      revenueMap[key] += parseFloat(pmt.amount);
    }
  }

  // Format array in exact chronological order
  return buckets.map(periodKey => ({
    period: periodKey,
    revenue: revenueMap[periodKey].toFixed(2)
  }));
};

module.exports = {
  getDashboardSummary,
  getCustomerDashboardSummary,
  getRevenueTrend
};
