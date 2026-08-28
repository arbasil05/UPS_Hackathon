const prisma = require('../config/db');

/**
 * Get multiple payments based on query filters and authorization rules.
 */
const getPayments = async (query, user) => {
  const { page = 1, limit = 10, status, search, customerId } = query;
  
  // Pagination defaults and constraints
  const pageNum = parseInt(page, 10) || 1;
  const limitNum = Math.min(parseInt(limit, 10) || 10, 100);
  const skip = (pageNum - 1) * limitNum;

  const where = {};

  // Validate customerId if supplied
  let parsedCustomerId;
  if (customerId !== undefined) {
    parsedCustomerId = parseInt(customerId, 10);
    if (isNaN(parsedCustomerId) || parsedCustomerId <= 0) {
      const error = new Error('Invalid customerId');
      error.statusCode = 400;
      throw error;
    }
  }

  // Ownership Enforcement
  if (user.role === 'CUSTOMER') {
    if (parsedCustomerId !== undefined && parsedCustomerId !== user.customerId) {
      const error = new Error('Customers can only access their own payment history');
      error.statusCode = 403;
      throw error;
    }
    where.customerId = user.customerId;
  } else if (user.role === 'ADMIN') {
    if (parsedCustomerId !== undefined) {
      where.customerId = parsedCustomerId;
    }
  }

  // Status filtering
  if (status) {
    if (!['PROCESSING', 'SUCCESS', 'FAILED'].includes(status)) {
      const error = new Error('Invalid status filter');
      error.statusCode = 400;
      throw error;
    }
    where.status = status;
  }

  // Search by transactionId or numeric invoiceId
  if (search) {
    const searchConditions = [];
    
    // transactionId is a string
    searchConditions.push({ transactionId: { contains: search } });
    
    // invoiceId is numeric, safely parse before adding to OR condition
    const parsedSearch = parseInt(search, 10);
    if (!isNaN(parsedSearch)) {
       searchConditions.push({ invoiceId: parsedSearch });
    }
    
    where.OR = searchConditions;
  }

  // Execute database queries safely
  const [payments, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      orderBy: { createdAt: 'desc' }, // default sort
      skip,
      take: limitNum,
      select: {
        id: true,
        invoiceId: true,
        customerId: true,
        amount: true,
        currency: true,
        status: true,
        transactionId: true,
        createdAt: true,
        updatedAt: true
        // Specifically excluding requestEventId as instructed
      }
    }),
    prisma.payment.count({ where })
  ]);

  // Format Decimal safely to string
  const formattedPayments = payments.map(p => ({
    ...p,
    amount: p.amount.toString()
  }));

  return {
    payments: formattedPayments,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum)
    }
  };
};

/**
 * Get a single payment enforcing ownership at the database query level.
 */
const getPaymentById = async (paymentId, user) => {
  const where = { id: parseInt(paymentId, 10) };
  
  if (isNaN(where.id)) {
    const error = new Error('Invalid payment ID');
    error.statusCode = 400;
    throw error;
  }

  if (user.role === 'CUSTOMER') {
    // Database-level enforcement of ownership
    where.customerId = user.customerId;
  }

  const payment = await prisma.payment.findFirst({
    where,
    select: {
      id: true,
      invoiceId: true,
      customerId: true,
      amount: true,
      currency: true,
      status: true,
      transactionId: true,
      createdAt: true,
      updatedAt: true
    }
  });

  if (!payment) {
    const error = new Error('Payment not found');
    error.statusCode = 404;
    throw error;
  }

  payment.amount = payment.amount.toString();
  return payment;
};

module.exports = {
  getPayments,
  getPaymentById
};
