import { verifyToken } from '../utils/auth.js';
import { userService } from '../services/userService.js';

/**
 * Middleware: Requires a valid JWT token
 * Checks HttpOnly cookie first, then Authorization header as fallback
 */
export const requireAuth = async (req, res, next) => {
  try {
    let token = req.cookies?.token;

    // Optional Bearer token fallback for API consumers/testing
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: { message: 'Authentication required. Please log in to continue.' }
      });
    }

    // Verify token
    const decoded = verifyToken(token);
    if (!decoded || !decoded.id) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid or expired session. Please log in again.' }
      });
    }

    // Fetch user from DB
    const user = await userService.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { message: 'User account not found.' }
      });
    }

    if (user.accountStatus === 'SUSPENDED') {
      return res.status(403).json({
        success: false,
        error: { message: 'Your account has been suspended. Please contact support.' }
      });
    }

    // Attach user to request (omit passwordHash for security)
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      accountStatus: user.accountStatus,
      isEmailVerified: user.isEmailVerified ?? false,
      createdAt: user.createdAt
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { message: 'Session validation failed. Please log in again.' }
    });
  }
};

/**
 * Middleware: Role-Based Access Control (Admin only)
 * Ensures only users with the ADMIN role can proceed
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      error: { message: 'Access denied. Administrator privileges required.' }
    });
  }
  next();
};

/**
 * Middleware: Email Verification Guard
 * Previously blocked unverified users. Email verification is now optional/non-blocking
 * so all authenticated students can immediately access courses and dashboard.
 */
export const requireVerified = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: { message: 'Authentication required.' }
    });
  }

  // Non-blocking pass-through
  next();
};

/**
 * Middleware: Optional Authentication
 * Attaches req.user if a valid token is present, otherwise proceeds as guest.
 */
export const optionalAuth = async (req, res, next) => {
  try {
    let token = req.cookies?.token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (token) {
      const decoded = verifyToken(token);
      if (decoded?.id) {
        const user = await userService.findById(decoded.id);
        if (user && user.accountStatus !== 'SUSPENDED') {
          req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            accountStatus: user.accountStatus,
            isEmailVerified: user.isEmailVerified ?? false,
          };
        }
      }
    }
  } catch {
    // Ignore invalid tokens for optional auth
  }
  next();
};


