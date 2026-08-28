const prisma = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.SECRET_KEY || 'your-default-development-jwt-secret-key-at-least-32-chars';
const JWT_EXPIRES_IN = '7d';

/**
 * Securely hashes password.
 */
const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

/**
 * Compares password against stored hash.
 */
const comparePassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

/**
 * Generates signed JWT for authenticated user.
 */
const generateToken = (user) => {
  return jwt.sign(
    { userId: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

/**
 * Verifies the validity of the JWT token.
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

/**
 * Registers a new user. If the role is CUSTOMER, a corresponding Customer profile is created.
 */
const register = async ({ name, email, password, role = 'CUSTOMER' }) => {
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error('An account with this email address already exists.');
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
      },
    });

    if (role === 'CUSTOMER') {
      await tx.customer.create({
        data: {
          userId: newUser.id,
        },
      });
    }

    return newUser;
  });

  const { passwordHash: _, ...sanitizedUser } = user;
  return sanitizedUser;
};

/**
 * Authenticates a user by validating their credentials.
 */
const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { customer: true },
  });

  if (!user) {
    // Avoid leaking account existence directly
    throw new Error('Invalid email or password.');
  }

  const isPasswordValid = await comparePassword(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new Error('Invalid email or password.');
  }

  const { passwordHash: _, ...sanitizedUser } = user;
  return sanitizedUser;
};

/**
 * Retrieves the user profile by ID.
 */
const getUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    include: { customer: true },
  });

  if (!user) return null;

  const { passwordHash: _, ...sanitizedUser } = user;
  return sanitizedUser;
};

module.exports = {
  register,
  login,
  getUserById,
  generateToken,
  verifyToken,
};
