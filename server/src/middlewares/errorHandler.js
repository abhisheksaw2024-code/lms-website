import { ENV } from '../config/env.js';

/**
 * Centralized Express Error Handler
 * Sanitizes internal error messages and stack traces in production to prevent information disclosure.
 * Always logs the full real error server-side for Render/observability.
 */
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const isServerFault = statusCode >= 500;

  // Always log the REAL error server-side so it appears in Render logs
  const errorLabel = isServerFault ? '[ServerError]' : '[ClientError]';
  console.error(
    `${errorLabel} ${req.method} ${req.originalUrl || req.url} — HTTP ${statusCode}: ${err.message}`
  );
  if (err.stack) {
    console.error(err.stack);
  }

  // Only mask the message sent to the browser in production for 5xx errors
  let clientMessage = err.message || 'Internal Server Error';
  if (isServerFault && ENV.NODE_ENV === 'production') {
    if (err.code === 'P2021' || err.code === 'P2022') {
      clientMessage = 'Database schema is out of sync (missing table or column). Run "npx prisma db push" against the production database.';
    } else {
      clientMessage = 'An unexpected internal error occurred. Please try again later.';
    }
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message: clientMessage,
      ...(ENV.NODE_ENV === 'development' ? { stack: err.stack } : {})
    }
  });
};
