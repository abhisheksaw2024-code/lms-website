import { userService } from '../services/userService.js';
import { hashPassword, comparePassword, generateToken } from '../utils/auth.js';

const COOKIE_NAME = 'token';
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

export const authController = {
  /**
   * Register a new student
   * POST /api/auth/register
   */
  async register(req, res, next) {
    try {
      const { name, email, password, confirmPassword } = req.body;

      // 1. Validate required fields
      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          error: { message: 'Full name, email, and password are required.' }
        });
      }

      // 2. Validate password confirmation
      if (confirmPassword && password !== confirmPassword) {
        return res.status(400).json({
          success: false,
          error: { message: 'Passwords do not match. Please verify your password.' }
        });
      }

      // 3. Validate password strength
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          error: { message: 'Password must be at least 6 characters long.' }
        });
      }

      // 4. Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          error: { message: 'Please provide a valid email address.' }
        });
      }

      // 5. Prevent duplicate registrations
      const existingUser = await userService.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: { message: 'An account with this email address already exists. Please log in.' }
        });
      }

      // 6. Hash password securely
      const hashedPassword = await hashPassword(password);

      // 7. Create user with role strictly forced to STUDENT
      const newUser = await userService.create({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        passwordHash: hashedPassword,
        role: 'STUDENT',
        accountStatus: 'ACTIVE'
      });

      // 8. Generate JWT token
      const token = generateToken({
        id: newUser.id,
        email: newUser.email,
        role: newUser.role
      });

      // 9. Set HttpOnly session cookie
      res.cookie(COOKIE_NAME, token, COOKIE_OPTIONS);

      // 10. Return user info (excluding password hash)
      res.status(201).json({
        success: true,
        message: 'Account successfully registered.',
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          accountStatus: newUser.accountStatus,
          createdAt: newUser.createdAt
        },
        token // Provided for API testing / authorization header fallback
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Log in an existing user
   * POST /api/auth/login
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: { message: 'Email and password are required.' }
        });
      }

      // Find user by email
      const user = await userService.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          error: { message: 'Invalid email or password.' }
        });
      }

      // Check account status
      if (user.accountStatus === 'SUSPENDED') {
        return res.status(403).json({
          success: false,
          error: { message: 'Your account has been suspended. Please contact support.' }
        });
      }

      // Compare password
      const isMatch = await comparePassword(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          error: { message: 'Invalid email or password.' }
        });
      }

      // Generate JWT
      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role
      });

      // Set cookie
      res.cookie(COOKIE_NAME, token, COOKIE_OPTIONS);

      res.status(200).json({
        success: true,
        message: 'Login successful.',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          accountStatus: user.accountStatus,
          createdAt: user.createdAt
        },
        token
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Log out user
   * POST /api/auth/logout
   */
  async logout(req, res) {
    res.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
    });

    res.status(200).json({
      success: true,
      message: 'Successfully logged out.'
    });
  },

  /**
   * Get current authenticated user session
   * GET /api/auth/me
   */
  async getMe(req, res) {
    res.status(200).json({
      success: true,
      user: req.user
    });
  }
};

