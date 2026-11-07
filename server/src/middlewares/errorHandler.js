import { ENV } from '../config/env.js';

/**
 * Centralized Express Error Handler
 * Sanitizes internal error messages and stack traces in production to prevent information disclosure.
 */
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const isServerFault = statusCode >= 500;

  // Mask sensitive database errors and internal details in production
  let clientMessage = err.message || 'Internal Server Error';
  if (isServerFault && ENV.NODE_ENV === 'production') {
    clientMessage = 'An unexpected internal error occurred. Please try again later.';
  }

  // Server-side logging for observability
  console.error(`[Error] ${req.method} ${req.originalUrl || req.url} - Status ${statusCode}: ${err.message}`);
  if (err.stack && ENV.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message: clientMessage,
      ...(ENV.NODE_ENV === 'development' ? { stack: err.stack } : {})
    }
  });
};
