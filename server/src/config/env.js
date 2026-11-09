import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Load from current working directory
dotenv.config();
// 2. Load from server root (relative to this file) so it resolves regardless of invocation cwd
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

// 3. Parse CLOUDINARY_URL if individual vars are absent (Cloudinary add-ons use this format)
//    Format: cloudinary://API_KEY:API_SECRET@CLOUD_NAME
if (
  process.env.CLOUDINARY_URL &&
  (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET)
) {
  try {
    const match = process.env.CLOUDINARY_URL.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
    if (match) {
      process.env.CLOUDINARY_API_KEY     = process.env.CLOUDINARY_API_KEY     || match[1];
      process.env.CLOUDINARY_API_SECRET  = process.env.CLOUDINARY_API_SECRET  || match[2];
      process.env.CLOUDINARY_CLOUD_NAME  = process.env.CLOUDINARY_CLOUD_NAME  || match[3];
    }
  } catch {
    // Non-fatal — credentials will simply remain unconfigured
  }
}

// Fail safely in production if critical security secrets are using defaults
if (process.env.NODE_ENV === 'production') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'fallback_secret_change_in_production') {
    throw new Error('SECURITY CONFIGURATION ERROR: JWT_SECRET must be configured with a strong secret in production environment.');
  }
}

export const ENV = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET || 'fallback_secret_change_in_production',
  
  // Razorpay Gateway Configurations (Test / Production)
  RAZORPAY_KEY_ID: (process.env.RAZORPAY_KEY_ID || '').trim(),
  RAZORPAY_KEY_SECRET: (process.env.RAZORPAY_KEY_SECRET || '').trim(),
  RAZORPAY_WEBHOOK_SECRET: (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim(),

  // Resend / Transactional Email Configurations
  RESEND_API_KEY: (process.env.RESEND_API_KEY || '').trim(),
  EMAIL_FROM: process.env.EMAIL_FROM || 'Growfinty <onboarding@resend.dev>',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'abhisheksaw2024@gmail.com',

  // Cloudinary Configurations (Homepage Slider & Media Storage)
  // Can be supplied as three separate vars OR as a single CLOUDINARY_URL (parsed above)
  CLOUDINARY_CLOUD_NAME: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
  CLOUDINARY_API_KEY: (process.env.CLOUDINARY_API_KEY || '').trim(),
  CLOUDINARY_API_SECRET: (process.env.CLOUDINARY_API_SECRET || '').trim()
};
