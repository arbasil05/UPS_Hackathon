const prisma = require('../config/db');
const { Prisma } = require('@prisma/client');

/**
 * Helper to generate a unique invoice number.
 */
const generateInvoiceNumber = () => {
  return `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
};

/**
 * Admin creates a new invoice.
 * Calculates all totals on the backend using Decimal to prevent floating point issues.
 */
const createInvoice = async ({ customerId, dueDate, items }) => {
  let subtotal = new Prisma.Decimal(0);
  let taxAmount = new Prisma.Decimal(0);

  const formattedItems = items.map(item => {
    const qty = new Prisma.Decimal(item.quantity);
    const price = new Prisma.Decimal(item.unitPrice);
    const rate = new Prisma.Decimal(item.taxRate);

    const itemTotal = qty.mul(price);
    const itemTax = itemTotal.mul(rate).div(100);

    subtotal = subtotal.add(itemTotal);
    taxAmount = taxAmount.add(itemTax);

    return {
      description: item.description,
      quantity: item.quantity,
      unitPrice: price,
      taxRate: rate
    };
  });

  const totalAmount = subtotal.add(taxAmount);
  const invoiceNumber = generateInvoiceNumber();

  // Transaction: Create Invoice and Items atomically
  const invoice = await prisma.$transaction(async (tx) => {
    return await tx.invoice.create({
      data: {
        invoiceNumber,
        customerId,
        issueDate: new Date(),
        dueDate: new Date(dueDate),
        status: 'PENDING',
        subtotal,
        taxAmount,
        totalAmount,
        items: {
          create: formattedItems
        }
      },
      include: {
        items: true,
        customer: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        }
      }
    });
  });

  return invoice;
};

/**
 * Gets invoices based on role, filtering, search, and pagination.
 */
const getInvoices = async ({ role, userId, page = 1, limit = 10, status, search, fromDate, toDate, dateType }) => {
  const skip = (page - 1) * limit;

  // Build the base query
  const where = {};

  // If CUSTOMER, enforce ownership!
  if (role === 'CUSTOMER') {
    where.customer = {
      userId: userId
    };
  }

  // Apply filters if provided
  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { invoiceNumber: { contains: search, mode: 'insensitive' } }
    ];

      // Allow admins to search by customer/company name as well
      if (role === 'ADMIN') {
        where.OR.push(
          { customer: { companyName: { contains: search, mode: 'insensitive' } } },
          { customer: { user: { name: { contains: search, mode: 'insensitive' } } } }
        );
      }
    }

    if (fromDate && toDate) {
      const from = new Date(fromDate);
      const to = new Date(toDate);
      
      if (!isNaN(from.getTime()) && !isNaN(to.getTime())) {
        to.setUTCHours(23, 59, 59, 999);
        
        const dateFilter = {
          gte: from,
          lte: to
        };

        if (dateType === 'dueDate') {
          where.dueDate = dateFilter;
        } else {
          where.issueDate = dateFilter;
        }
      }
    }

  const invoices = await prisma.invoice.findMany({
    where,
    skip,
    take: Number(limit),
    include: {
      customer: {
        include: {
          user: {
            select: { id: true, name: true, email: true }
          }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const total = await prisma.invoice.count({ where });

  return {
    data: invoices,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get an invoice by ID, strictly enforcing resource ownership.
 */
const getInvoiceById = async (id, role, userId) => {
  const where = { id: Number(id) };

  // Enforce ownership inside the Prisma query
  if (role === 'CUSTOMER') {
    where.customer = {
      userId: userId
    };
  }

  const invoice = await prisma.invoice.findFirst({
    where,
    include: {
      items: true,
      customer: {
        include: {
          user: {
            select: { id: true, name: true, email: true }
          }
        }
      }
    }
  });

  return invoice;
};

/**
 * Admin updates an invoice (MVP: dueDate, status).
 */
const updateInvoiceById = async (id, data) => {
  const { dueDate, status } = data;

  const invoice = await prisma.invoice.update({
    where: { id: Number(id) },
    data: {
      ...(dueDate && { dueDate: new Date(dueDate) }),
      ...(status && { status })
    },
    include: {
      items: true,
      customer: {
        include: {
          user: {
            select: { id: true, name: true, email: true }
          }
        }
      }
    }
  });

  return invoice;
};

module.exports = {
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoiceById
};
