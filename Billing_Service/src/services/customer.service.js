const prisma = require('../config/db');
const bcrypt = require('bcrypt');

/**
 * Get a customer profile based on their User ID.
 * Used for the CUSTOMER role accessing their own profile.
 */
const getCustomerProfile = async (userId) => {
  const customer = await prisma.customer.findUnique({
    where: { userId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        }
      }
    }
  });

  return customer;
};

/**
 * Update a customer profile based on their User ID.
 * Used for the CUSTOMER role updating their own profile.
 */
const updateCustomerProfile = async (userId, data) => {
  // Extract only allowed fields
  const { companyName, address, phone } = data;

  const updatedCustomer = await prisma.customer.update({
    where: { userId },
    data: {
      companyName,
      address,
      phone
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        }
      }
    }
  });

  return updatedCustomer;
};

/**
 * Admin creates a new customer.
 * Creates User and Customer records in a transaction.
 */
const createCustomerAdmin = async ({ name, email, password, companyName, address, phone }) => {
  // Check if email is already in use
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error('An account with this email address already exists.');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);

  // Execute in transaction
  const result = await prisma.$transaction(async (tx) => {
    // 1. Create User
    const newUser = await tx.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: 'CUSTOMER'
      }
    });

    // 2. Create Customer
    const newCustomer = await tx.customer.create({
      data: {
        userId: newUser.id,
        companyName,
        address,
        phone
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true
          }
        }
      }
    });

    return newCustomer;
  });

  return result;
};

/**
 * Admin gets all customers with pagination.
 */
const getAllCustomers = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const customers = await prisma.customer.findMany({
    skip,
    take: Number(limit),
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        }
      }
    },
    orderBy: { id: 'desc' }
  });

  const total = await prisma.customer.count();

  return {
    data: customers,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Admin gets a customer by Customer ID.
 */
const getCustomerById = async (id) => {
  const customer = await prisma.customer.findUnique({
    where: { id: Number(id) },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        }
      }
    }
  });

  return customer;
};

/**
 * Admin updates a customer by Customer ID.
 * Can update both Customer and User information.
 */
const updateCustomerAdmin = async (id, data) => {
  const customerId = Number(id);
  
  // Verify customer exists first
  const existingCustomer = await prisma.customer.findUnique({
    where: { id: customerId }
  });

  if (!existingCustomer) {
    throw new Error('Customer not found');
  }

  const { name, email, companyName, address, phone } = data;

  // If updating email, check for conflicts
  if (email) {
    const emailConflict = await prisma.user.findFirst({
      where: {
        email,
        id: { not: existingCustomer.userId }
      }
    });
    if (emailConflict) {
      throw new Error('Email address is already in use by another user.');
    }
  }

  const result = await prisma.$transaction(async (tx) => {
    // Update User if necessary
    if (name || email) {
      await tx.user.update({
        where: { id: existingCustomer.userId },
        data: {
          ...(name && { name }),
          ...(email && { email })
        }
      });
    }

    // Update Customer
    const updatedCustomer = await tx.customer.update({
      where: { id: customerId },
      data: {
        ...(companyName !== undefined && { companyName }),
        ...(address !== undefined && { address }),
        ...(phone !== undefined && { phone })
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true
          }
        }
      }
    });

    return updatedCustomer;
  });

  return result;
};

module.exports = {
  getCustomerProfile,
  updateCustomerProfile,
  createCustomerAdmin,
  getAllCustomers,
  getCustomerById,
  updateCustomerAdmin
};
