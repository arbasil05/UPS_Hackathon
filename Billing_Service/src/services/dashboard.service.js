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

  // Overdue condition: status is OVERDUE OR (status is PENDING and dueDate has passed)
  const overdueWhere = {
    OR: [
      { status: 'OVERDUE' },
      { status: 'PENDING', dueDate: { lt: now } }
    ]
  };

  // Pending condition: status is PENDING and dueDate has not passed yet
  const pendingWhere = {
    status: 'PENDING',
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
 * Fetch Revenue Trend grouped by time period (6m, 30d, 1y).
 * 
 * @param {string} period '6m' | '30d' | '1y'
 */
const getRevenueTrend = async (period = '6m') => {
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
    // Last 6 months (chronological)
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, '0');
      buckets.push(`${yr}-${mo}`);
    }
    startDate = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  } else if (p === '1y') {
    // Last 12 months (chronological)
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, '0');
      buckets.push(`${yr}-${mo}`);
    }
    startDate = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  } else if (p === '30d') {
    // Last 30 days (chronological)
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, '0');
      const dy = String(d.getDate()).padStart(2, '0');
      buckets.push(`${yr}-${mo}-${dy}`);
    }
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29, 0, 0, 0);
  }

  // Fetch only paid invoices from the start date onwards
  const paidInvoices = await prisma.invoice.findMany({
    where: {
      status: 'PAID',
      createdAt: { gte: startDate }
    },
    select: {
      totalAmount: true,
      createdAt: true,
      issueDate: true
    }
  });

  // Map revenue sums to buckets
  const revenueMap = {};
  buckets.forEach(b => { revenueMap[b] = 0; });

  for (const inv of paidInvoices) {
    const dateObj = new Date(inv.createdAt || inv.issueDate);
    let key;
    if (p === '30d') {
      const yr = dateObj.getFullYear();
      const mo = String(dateObj.getMonth() + 1).padStart(2, '0');
      const dy = String(dateObj.getDate()).padStart(2, '0');
      key = `${yr}-${mo}-${dy}`;
    } else {
      const yr = dateObj.getFullYear();
      const mo = String(dateObj.getMonth() + 1).padStart(2, '0');
      key = `${yr}-${mo}`;
    }

    if (revenueMap[key] !== undefined) {
      revenueMap[key] += parseFloat(inv.totalAmount.toString());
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
  getRevenueTrend
};
