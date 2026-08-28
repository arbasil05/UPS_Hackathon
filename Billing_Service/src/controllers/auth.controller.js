const authService = require('../services/auth.service');

const COOKIE_NAME = 'token';

// Configuration options for HTTP-only cookies
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
};

/**
 * Handles user registration.
 */
const register = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const user = await authService.register({ name, email, password, role });
    const token = authService.generateToken(user);

    // Store JWT securely in HTTP-only cookie
    res.cookie(COOKIE_NAME, token, COOKIE_OPTIONS);

    return res.status(201).json({
      success: true,
      message: 'Registration completed successfully.',
      user,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Handles user login and session creation.
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await authService.login({ email, password });
    const token = authService.generateToken(user);

    // Store JWT securely in HTTP-only cookie
    res.cookie(COOKIE_NAME, token, COOKIE_OPTIONS);

    return res.status(200).json({
      success: true,
      message: 'Authentication successful.',
      user,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message || 'Invalid credentials.',
    });
  }
};

/**
 * Clears the user's authentication cookie to log them out.
 */
const logout = async (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });

  return res.status(200).json({
    success: true,
    message: 'Successfully logged out.',
  });
};

/**
 * Retrieves the current user's profile context.
 */
const me = async (req, res) => {
  // req.user is set by the authenticate middleware
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};

module.exports = {
  register,
  login,
  logout,
  me,
};
