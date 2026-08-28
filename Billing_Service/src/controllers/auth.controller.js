const authService = require('../services/auth.service');

// ─── Cookie configuration ────────────────────────────────────────────────────
// Each role gets its own dedicated HTTP-only cookie so Admin and Customer
// sessions coexist safely in the same browser without overwriting each other.

const ADMIN_COOKIE    = process.env.ADMIN_COOKIE_NAME    || 'admin_session';
const CUSTOMER_COOKIE = process.env.CUSTOMER_COOKIE_NAME || 'customer_session';

const ADMIN_ORIGIN    = process.env.ADMIN_FRONTEND_URL    || 'http://localhost:5173';
const CUSTOMER_ORIGIN = process.env.CUSTOMER_FRONTEND_URL || 'http://localhost:5174';

const COOKIE_OPTIONS = {
  httpOnly:  true,
  secure:    process.env.NODE_ENV === 'production',
  sameSite:  'lax',
  path:      '/',
  maxAge:    7 * 24 * 60 * 60 * 1000, // 7 days
};

/**
 * Returns the appropriate cookie name for a given role.
 * Only 'ADMIN' and 'CUSTOMER' are recognised; anything else is rejected.
 */
function cookieNameForRole(role) {
  if (role === 'ADMIN')    return ADMIN_COOKIE;
  if (role === 'CUSTOMER') return CUSTOMER_COOKIE;
  return null;
}

/**
 * Derives which cookie to read/clear based on the request's Origin header.
 * Only the two known frontend origins are trusted.
 * Falls back to null if the origin is unknown (internal / server-to-server).
 */
function cookieNameForOrigin(req) {
  const origin = req.get('Origin') || req.get('Referer') || '';
  if (origin.startsWith(ADMIN_ORIGIN))    return ADMIN_COOKIE;
  if (origin.startsWith(CUSTOMER_ORIGIN)) return CUSTOMER_COOKIE;
  return null;
}

// ─── Handlers ─────────────────────────────────────────────────────────────────

/**
 * POST /auth/register
 * Registers a new user and sets their role-specific session cookie.
 */
const register = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const user     = await authService.register({ name, email, password, role });
    const token    = authService.generateToken(user);
    const cookieName = cookieNameForRole(user.role);

    if (!cookieName) {
      return res.status(400).json({ success: false, message: 'Unknown user role.' });
    }

    // Set ONLY the role-appropriate cookie; leave the other role's cookie untouched
    res.cookie(cookieName, token, COOKIE_OPTIONS);

    return res.status(201).json({ success: true, message: 'Registration completed successfully.', user });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * POST /auth/login
 * Authenticates and sets the role-specific session cookie.
 * The other role's cookie is never touched.
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user     = await authService.login({ email, password });
    const token    = authService.generateToken(user);
    const cookieName = cookieNameForRole(user.role);

    if (!cookieName) {
      return res.status(400).json({ success: false, message: 'Unknown user role.' });
    }

    // Set ONLY the role-appropriate cookie
    res.cookie(cookieName, token, COOKIE_OPTIONS);

    return res.status(200).json({ success: true, message: 'Authentication successful.', user });
  } catch (error) {
    return res.status(401).json({ success: false, message: error.message || 'Invalid credentials.' });
  }
};

/**
 * POST /auth/logout
 * Clears ONLY the session cookie that belongs to the calling frontend.
 * The other role's cookie is left intact so both sessions can coexist.
 */
const logout = async (req, res) => {
  const cookieName = cookieNameForOrigin(req);

  if (cookieName) {
    res.clearCookie(cookieName, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path:     '/',
    });
  }

  return res.status(200).json({ success: true, message: 'Successfully logged out.' });
};

/**
 * GET /auth/me
 * Returns the currently authenticated user (set by authenticate middleware).
 */
const me = async (req, res) => {
  return res.status(200).json({ success: true, user: req.user });
};

module.exports = {
  register,
  login,
  logout,
  me,
  // Export helpers so auth.middleware can reuse them
  cookieNameForOrigin,
  ADMIN_COOKIE,
  CUSTOMER_COOKIE,
  ADMIN_ORIGIN,
  CUSTOMER_ORIGIN,
};
