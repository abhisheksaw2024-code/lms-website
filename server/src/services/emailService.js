import { ENV } from '../config/env.js';

/**
 * Resend Transactional Email Service
 * 
 * Uses the official Resend REST API (https://api.resend.com/emails) via native fetch.
 * When RESEND_API_KEY is configured in server/.env, actual emails are delivered.
 * When unconfigured, it logs formatted messages to the console for local development.
 */

// Helper to escape HTML to prevent injection in email templates
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Low-level dispatch to Resend REST API
 */
async function dispatchResend({ to, subject, html, text, replyTo }) {
  if (!ENV.RESEND_API_KEY) {
    throw new Error('Resend API key is not configured. Missing RESEND_API_KEY.');
  }

  const payload = {
    from: ENV.EMAIL_FROM || 'GrowFinity <onboarding@resend.dev>',
    to: Array.isArray(to) ? to : [to],
    subject,
    html,
    text
  };

  if (replyTo) {
    payload.reply_to = replyTo;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${ENV.RESEND_API_KEY.trim()}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.message || `Resend API returned status ${response.status}`;
    const error = new Error(`Failed to send email via Resend: ${errorMsg}`);
    error.statusCode = response.status >= 500 ? 502 : 400;
    error.resendError = data;
    throw error;
  }

  return data; // { id: "..." }
}

export const emailService = {
  /**
   * Checks whether a live Resend email service is configured.
   */
  isConfigured() {
    return Boolean(ENV.RESEND_API_KEY && ENV.RESEND_API_KEY.trim() !== '');
  },

  /**
   * Dispatches or simulates a password reset email.
   *
   * @param {object} params
   * @param {string} params.email - Recipient email address
   * @param {string} params.name - User's name
   * @param {string} params.resetUrl - Full URL to frontend reset page with raw token
   * @returns {Promise<{ sent: boolean, simulated: boolean, message: string, id?: string, resetUrl?: string }>}
   */
  async sendPasswordResetEmail({ email, name = 'Student', resetUrl }) {
    const configured = this.isConfigured();

    if (!configured) {
      console.info('\n============================================================');
      console.info('[GROWFINITY EMAIL SERVICE] (Delivery Unconfigured - Development Mode)');
      console.info(`To: ${email} (${name})`);
      console.info('Subject: Reset Your GrowFinity Password');
      console.info(`Reset Link: ${resetUrl}`);
      console.info('Token Validity: 20 Minutes (Single-Use)');
      console.info('To enable real email dispatch, set RESEND_API_KEY in server/.env');
      console.info('============================================================\n');

      return {
        sent: false,
        simulated: true,
        message: 'Email service unconfigured. Reset link logged to server console.',
        resetUrl: process.env.NODE_ENV !== 'production' ? resetUrl : undefined
      };
    }

    const safeName = escapeHtml(name);
    const subject = 'Reset Your GrowFinity Password';

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b1120; color: #f1f5f9; margin: 0; padding: 20px; }
    .container { max-width: 560px; margin: 0 auto; background-color: #0f172a; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #0284c7 0%, #2563eb 50%, #4f46e5 100%); padding: 32px 24px; text-align: center; }
    .brand { font-size: 24px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; }
    .tagline { font-size: 12px; color: #e2e8f0; margin-top: 4px; font-weight: 500; }
    .content { padding: 32px 28px; line-height: 1.6; }
    .greeting { font-size: 18px; font-weight: 700; color: #ffffff; margin-bottom: 12px; }
    .text { font-size: 14px; color: #cbd5e1; margin-bottom: 24px; }
    .button-container { text-align: center; margin: 32px 0; }
    .button { display: inline-block; background: #0284c7; color: #ffffff !important; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 700; font-size: 15px; box-shadow: 0 4px 14px rgba(2, 132, 199, 0.4); }
    .notice { background-color: #1e293b; border-left: 4px solid #38bdf8; padding: 14px 16px; border-radius: 8px; font-size: 13px; color: #94a3b8; margin: 24px 0; }
    .link-fallback { font-size: 12px; color: #64748b; word-break: break-all; margin-top: 24px; padding-top: 16px; border-top: 1px solid #1e293b; }
    .link-fallback a { color: #38bdf8; text-decoration: underline; }
    .footer { padding: 20px 24px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #1e293b; background-color: #0b1120; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="brand">Grow<span style="color: #4ade80;">Finity</span></div>
      <div class="tagline">Learn • Build • Grow</div>
    </div>
    <div class="content">
      <div class="greeting">Hello, ${safeName}!</div>
      <p class="text">We received a request to reset your password for your GrowFinity account. Click the button below to choose a new password:</p>
      
      <div class="button-container">
        <a href="${resetUrl}" class="button" target="_blank" rel="noopener noreferrer">Reset Password</a>
      </div>

      <div class="notice">
        <strong>Security Notice:</strong> This link is single-use and will expire in <strong>20 minutes</strong>. If you did not request a password reset, please ignore this email or reach out to support if you have concerns.
      </div>

      <div class="link-fallback">
        If the button above doesn't work, copy and paste this URL into your browser:<br>
        <a href="${resetUrl}">${resetUrl}</a>
      </div>
    </div>
    <div class="footer">
      © ${new Date().getFullYear()} GrowFinity LMS. All rights reserved.<br>
      Empowering curious minds to build real software.
    </div>
  </div>
</body>
</html>
`;

    const text = `Hello ${name},\n\nWe received a request to reset your password for your GrowFinity account.\n\nUse the link below to set a new password:\n${resetUrl}\n\nThis link will expire in 20 minutes and can only be used once.\n\nIf you did not request this, you can safely ignore this email.\n\nBest regards,\nGrowFinity Team`;

    const result = await dispatchResend({
      to: email,
      subject,
      html,
      text
    });

    return {
      sent: true,
      simulated: false,
      id: result.id,
      message: 'Password reset email sent successfully.'
    };
  },

  /**
   * Dispatches or simulates an email verification email.
   *
   * @param {object} params
   * @param {string} params.email - Recipient address
   * @param {string} params.name  - User's display name
   * @param {string} params.verifyUrl - Full frontend URL containing raw token
   * @returns {Promise<{ sent: boolean, simulated: boolean, message: string, id?: string, verifyUrl?: string }>}
   */
  async sendVerificationEmail({ email, name = 'Student', verifyUrl }) {
    const configured = this.isConfigured();

    if (!configured) {
      console.info('\n============================================================');
      console.info('[GROWFINITY EMAIL SERVICE] (Delivery Unconfigured - Development Mode)');
      console.info(`To: ${email} (${name})`);
      console.info('Subject: Verify Your GrowFinity Account');
      console.info(`Verification Link: ${verifyUrl}`);
      console.info('Token Validity: 24 Hours (Single-Use)');
      console.info('To enable real email dispatch, set RESEND_API_KEY in server/.env');
      console.info('============================================================\n');

      return {
        sent: false,
        simulated: true,
        message: 'Email service unconfigured. Verification link logged to server console.',
        verifyUrl: process.env.NODE_ENV !== 'production' ? verifyUrl : undefined
      };
    }

    const safeName = escapeHtml(name);
    const subject = 'Verify Your GrowFinity Account';

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b1120; color: #f1f5f9; margin: 0; padding: 20px; }
    .container { max-width: 560px; margin: 0 auto; background-color: #0f172a; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #059669 0%, #0284c7 50%, #4f46e5 100%); padding: 32px 24px; text-align: center; }
    .brand { font-size: 24px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; }
    .tagline { font-size: 12px; color: #e2e8f0; margin-top: 4px; font-weight: 500; }
    .content { padding: 32px 28px; line-height: 1.6; }
    .greeting { font-size: 18px; font-weight: 700; color: #ffffff; margin-bottom: 12px; }
    .text { font-size: 14px; color: #cbd5e1; margin-bottom: 24px; }
    .button-container { text-align: center; margin: 32px 0; }
    .button { display: inline-block; background: #059669; color: #ffffff !important; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 700; font-size: 15px; box-shadow: 0 4px 14px rgba(5, 150, 105, 0.4); }
    .notice { background-color: #1e293b; border-left: 4px solid #10b981; padding: 14px 16px; border-radius: 8px; font-size: 13px; color: #94a3b8; margin: 24px 0; }
    .link-fallback { font-size: 12px; color: #64748b; word-break: break-all; margin-top: 24px; padding-top: 16px; border-top: 1px solid #1e293b; }
    .link-fallback a { color: #38bdf8; text-decoration: underline; }
    .footer { padding: 20px 24px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #1e293b; background-color: #0b1120; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="brand">Grow<span style="color: #4ade80;">Finity</span></div>
      <div class="tagline">Learn • Build • Grow</div>
    </div>
    <div class="content">
      <div class="greeting">Welcome to GrowFinity, ${safeName}!</div>
      <p class="text">Thank you for joining our community of builders. To unlock full access to your student dashboard, purchased courses, and verified certificates, please confirm your email address:</p>
      
      <div class="button-container">
        <a href="${verifyUrl}" class="button" target="_blank" rel="noopener noreferrer">Verify Email Address</a>
      </div>

      <div class="notice">
        <strong>Validity:</strong> This verification link is valid for <strong>24 hours</strong>. If you did not create a GrowFinity account, you can disregard this email.
      </div>

      <div class="link-fallback">
        If the button above doesn't work, copy and paste this URL into your browser:<br>
        <a href="${verifyUrl}">${verifyUrl}</a>
      </div>
    </div>
    <div class="footer">
      © ${new Date().getFullYear()} GrowFinity LMS. All rights reserved.<br>
      Empowering curious minds to build real software.
    </div>
  </div>
</body>
</html>
`;

    const text = `Welcome to GrowFinity, ${name}!\n\nPlease verify your email address to unlock course access and learning features:\n${verifyUrl}\n\nThis link is valid for 24 hours.\n\nBest regards,\nGrowFinity Team`;

    const result = await dispatchResend({
      to: email,
      subject,
      html,
      text
    });

    return {
      sent: true,
      simulated: false,
      id: result.id,
      message: 'Verification email sent successfully.'
    };
  },

  /**
   * Dispatches a contact form submission to the configured admin email.
   *
   * @param {object} params
   * @param {string} params.name - Inquirer's full name
   * @param {string} params.email - Inquirer's email address
   * @param {string} params.subject - Message subject
   * @param {string} params.message - Message body
   * @param {string} [params.ip] - Optional client IP for audit context
   * @returns {Promise<{ sent: boolean, simulated: boolean, message: string, id?: string }>}
   */
  async sendContactInquiryEmail({ name, email, subject, message, ip }) {
    const adminEmail = ENV.ADMIN_EMAIL || 'support@grofinity.com';
    const configured = this.isConfigured();

    if (!configured) {
      console.info('\n============================================================');
      console.info('[GROWFINITY CONTACT SERVICE] (Delivery Unconfigured - Development Mode)');
      console.info(`From: ${name} <${email}>`);
      console.info(`To (Admin): ${adminEmail}`);
      console.info(`Subject: [Inquiry] ${subject}`);
      console.info(`Message:\n${message}`);
      if (ip) console.info(`IP: ${ip}`);
      console.info('To enable live email dispatch to admin, set RESEND_API_KEY in server/.env');
      console.info('============================================================\n');

      return {
        sent: false,
        simulated: true,
        message: 'Inquiry received. Email service unconfigured in development mode.'
      };
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');
    const emailSubject = `[GrowFinity Contact] ${subject}`;

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${emailSubject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b1120; color: #f1f5f9; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background-color: #0f172a; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden; }
    .header { background: #1e293b; padding: 24px; border-bottom: 2px solid #0284c7; }
    .badge { display: inline-block; background: rgba(2, 132, 199, 0.2); border: 1px solid rgba(2, 132, 199, 0.4); color: #38bdf8; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
    .title { font-size: 20px; font-weight: 800; color: #ffffff; margin-top: 8px; }
    .content { padding: 28px; line-height: 1.6; }
    .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    .meta-table td { padding: 8px 12px; font-size: 13px; border-bottom: 1px solid #1e293b; }
    .meta-table .label { color: #94a3b8; font-weight: 600; width: 110px; }
    .meta-table .value { color: #f1f5f9; font-weight: 500; }
    .message-box { background-color: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 20px; font-size: 14px; color: #e2e8f0; line-height: 1.7; white-space: pre-wrap; word-break: break-word; }
    .footer { padding: 16px 24px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #1e293b; background-color: #0b1120; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <span class="badge">New Contact Inquiry</span>
      <div class="title">${safeSubject}</div>
    </div>
    <div class="content">
      <table class="meta-table">
        <tr>
          <td class="label">From Name:</td>
          <td class="value"><strong>${safeName}</strong></td>
        </tr>
        <tr>
          <td class="label">From Email:</td>
          <td class="value"><a href="mailto:${safeEmail}" style="color: #38bdf8; text-decoration: none;">${safeEmail}</a></td>
        </tr>
        <tr>
          <td class="label">Date:</td>
          <td class="value">${new Date().toUTCString()}</td>
        </tr>
        ${ip ? `<tr><td class="label">Origin IP:</td><td class="value"><code>${escapeHtml(ip)}</code></td></tr>` : ''}
      </table>

      <div style="font-size: 12px; font-weight: 700; color: #94a3b8; text-transform: uppercase; margin-bottom: 8px;">Message Content:</div>
      <div class="message-box">${safeMessage}</div>
    </div>
    <div class="footer">
      This inquiry was submitted via the public GrowFinity contact form.<br>
      Reply directly to this email to respond to ${safeName} (${safeEmail}).
    </div>
  </div>
</body>
</html>
`;

    const text = `New Contact Inquiry from GrowFinity:\n\nFrom: ${name} (${email})\nSubject: ${subject}\nDate: ${new Date().toISOString()}\n\nMessage:\n${message}\n\n(Reply directly to this email to reach the inquirer)`;

    const result = await dispatchResend({
      to: adminEmail,
      subject: emailSubject,
      html,
      text,
      replyTo: email // Clicking Reply in email client replies directly to the inquirer!
    });

    return {
      sent: true,
      simulated: false,
      id: result.id,
      message: 'Inquiry delivered to platform administration.'
    };
  }
};
