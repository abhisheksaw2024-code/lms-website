import { userService } from '../services/userService.js';
import { passwordResetService } from '../services/passwordResetService.js';
import { emailVerificationService } from '../services/emailVerificationService.js';
import { emailService } from '../services/emailService.js';
import { ENV } from '../config/env.js';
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

      const trimmedName = String(name).trim();
      if (trimmedName.length < 2 || trimmedName.length > 100) {
        return res.status(400).json({
          success: false,
          error: { message: 'Full name must be between 2 and 100 characters long.' }
        });
      }

      // 2. Validate password confirmation
      if (confirmPassword && password !== confirmPassword) {
        return res.status(400).json({
          success: false,
          error: { message: 'Passwords do not match. Please verify your password.' }
        });
      }

      // 3. Validate password strength and bounded length (DoS prevention against long inputs)
      if (typeof password !== 'string' || password.length < 6) {
        return res.status(400).json({
          success: false,
          error: { message: 'Password must be at least 6 characters long.' }
        });
      }

      if (password.length > 128) {
        return res.status(400).json({
          success: false,
          error: { message: 'Password cannot exceed 128 characters.' }
        });
      }

      // 4. Validate email format & length
      const trimmedEmail = String(email).trim().toLowerCase();
      if (trimmedEmail.length > 255) {
        return res.status(400).json({
          success: false,
          error: { message: 'Email address cannot exceed 255 characters.' }
        });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) {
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

      // 8. Generate email verification token and send link
      const { rawToken: verifyRawToken } = await emailVerificationService.createToken(newUser.id, newUser.email);
      const clientUrl = ENV.CLIENT_URL || 'http://localhost:5173';
      const verifyUrl = `${clientUrl}/verify-email?token=${verifyRawToken}`;

      const verifyEmailResult = await emailService.sendVerificationEmail({
        email: newUser.email,
        name: newUser.name,
        verifyUrl
      });

      // 9. Generate JWT token (session starts but email not yet verified)
      const token = generateToken({
        id: newUser.id,
        email: newUser.email,
        role: newUser.role
      });

      // 10. Set HttpOnly session cookie
      res.cookie(COOKIE_NAME, token, COOKIE_OPTIONS);

      // 11. Return user info (excluding password hash and excluding security tokens)
      res.status(201).json({
        success: true,
        message: 'Account registered successfully. Please verify your email address to unlock course access.',
        emailVerificationRequired: true,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          accountStatus: newUser.accountStatus,
          isEmailVerified: false,
          createdAt: newUser.createdAt
        },
        token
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

      if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
        return res.status(400).json({
          success: false,
          error: { message: 'Email and password are required.' }
        });
      }

      if (email.length > 255 || password.length > 128) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid credentials format.' }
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
          isEmailVerified: user.isEmailVerified ?? false,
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
  },

  /**
   * Request password reset link
   * POST /api/auth/forgot-password
   */
  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          success: false,
          error: { message: 'Email address is required.' }
        });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        return res.status(400).json({
          success: false,
          error: { message: 'Please provide a valid email address.' }
        });
      }

      const normalizedEmail = email.toLowerCase().trim();
      const user = await userService.findByEmail(normalizedEmail);

      if (user) {
        // Generate secure 32-byte single-use token and store ONLY hash
        const { rawToken } = await passwordResetService.createResetToken(user.id, user.email);

        const clientUrl = ENV.CLIENT_URL || 'http://localhost:5173';
        const resetUrl = `${clientUrl}/reset-password?token=${rawToken}`;

        // Dispatch or log email
        await emailService.sendPasswordResetEmail({
          email: user.email,
          name: user.name,
          resetUrl
        });
      }

      // Consistent message to prevent email enumeration attacks (tokens are NEVER returned in response)
      return res.status(200).json({
        success: true,
        message: 'If an account is associated with this email, a password reset link has been generated.'
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Verify whether a password reset token is active
   * GET /api/auth/verify-reset-token?token=...
   */
  async verifyResetToken(req, res, next) {
    try {
      const token = req.query.token || req.body.token;

      if (!token) {
        return res.status(400).json({
          success: false,
          error: { message: 'Password reset token is required.' }
        });
      }

      const verification = await passwordResetService.verifyToken(token);

      if (!verification.valid) {
        return res.status(400).json({
          success: false,
          error: { message: verification.message }
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Password reset token is valid.',
        email: verification.record.email
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Set new password using reset token
   * POST /api/auth/reset-password
   */
  async resetPassword(req, res, next) {
    try {
      const { token, password, confirmPassword } = req.body;

      if (!token) {
        return res.status(400).json({
          success: false,
          error: { message: 'Reset token is required.' }
        });
      }

      if (!password) {
        return res.status(400).json({
          success: false,
          error: { message: 'New password is required.' }
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          error: { message: 'Password must be at least 6 characters long.' }
        });
      }

      if (confirmPassword && password !== confirmPassword) {
        return res.status(400).json({
          success: false,
          error: { message: 'Passwords do not match. Please verify your new password.' }
        });
      }

      // Consume token (single-use: verifies and deletes token from store)
      const consumeResult = await passwordResetService.consumeToken(token);

      if (!consumeResult.valid) {
        return res.status(400).json({
          success: false,
          error: { message: consumeResult.message || 'Invalid or expired password reset link.' }
        });
      }

      const { record } = consumeResult;

      // Hash the new password securely
      const hashedPassword = await hashPassword(password);

      // Update password in database / in-memory store
      await userService.updatePassword(record.userId, hashedPassword);

      return res.status(200).json({
        success: true,
        message: 'Your password has been reset successfully. You can now log in with your new credentials.'
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Verify an email address using a single-use token from the verification link.
   * GET /api/auth/verify-email?token=...
   */
  async verifyEmail(req, res, next) {
    try {
      const token = req.query.token || req.body.token;

      if (!token) {
        return res.status(400).json({
          success: false,
          error: { code: 'MISSING_TOKEN', message: 'Verification token is required.' }
        });
      }

      const result = await emailVerificationService.consumeToken(token);

      if (!result.valid) {
        return res.status(400).json({
          success: false,
          error: {
            code: result.expired ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID',
            message: result.message
          }
        });
      }

      const { record } = result;

      // Check if already verified (edge case: parallel requests)
      const user = await userService.findById(record.userId);
      if (user?.isEmailVerified) {
        return res.status(200).json({
          success: true,
          alreadyVerified: true,
          message: 'Your email address is already verified.'
        });
      }

      // Mark verified in DB / in-memory
      await userService.setEmailVerified(record.userId);

      return res.status(200).json({
        success: true,
        alreadyVerified: false,
        message: 'Email address verified successfully! You now have full access to your courses.'
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Resend a fresh email verification link.
   * POST /api/auth/resend-verification
   * Requires the user to be logged in (requireAuth) but NOT requireVerified.
   */
  async resendVerification(req, res, next) {
    try {
      const userId = req.user?.id;
      const userEmail = req.user?.email;

      if (!userId || !userEmail) {
        return res.status(401).json({
          success: false,
          error: { message: 'Authentication required to resend a verification link.' }
        });
      }

      // Admin accounts are always verified — no-op
      if (req.user.role === 'ADMIN') {
        return res.status(200).json({
          success: true,
          message: 'Admin accounts do not require email verification.'
        });
      }

      // Already verified — no-op
      if (req.user.isEmailVerified) {
        return res.status(200).json({
          success: true,
          message: 'Your email address is already verified.'
        });
      }

      // Rate limiting: if a valid token was recently sent, do not spam
      if (await emailVerificationService.hasPendingToken(userId)) {
        return res.status(429).json({
          success: false,
          error: {
            message: 'A verification link was recently sent. Please check your inbox or wait a few minutes before requesting another.'
          }
        });
      }

      // Generate fresh token
      const user = await userService.findById(userId);
      const name = user?.name || 'Student';
      const { rawToken } = await emailVerificationService.createToken(userId, userEmail);

      const clientUrl = ENV.CLIENT_URL || 'http://localhost:5173';
      const verifyUrl = `${clientUrl}/verify-email?token=${rawToken}`;

      const emailResult = await emailService.sendVerificationEmail({
        email: userEmail,
        name,
        verifyUrl
      });

      return res.status(200).json({
        success: true,
        message: 'A fresh verification link has been generated. Please check your inbox.'
      });
    } catch (error) {
      next(error);
    }
  }
};

