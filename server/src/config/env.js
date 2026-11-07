import dotenv from 'dotenv';
dotenv.config();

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
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || '',
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || '',
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET || '',

  // Resend / Transactional Email Configurations
  RESEND_API_KEY: process.env.RESEND_API_KEY || '',
  EMAIL_FROM: process.env.EMAIL_FROM || 'GrowFinity <onboarding@resend.dev>',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'support@grofinity.com'
};
