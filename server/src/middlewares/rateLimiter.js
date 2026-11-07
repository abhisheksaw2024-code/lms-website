/**
 * In-memory sliding-window rate limiter middleware
 * Protects authentication and payment endpoints against brute-force and DDoS attacks.
 * Zero external dependencies.
 */

export const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  max = 10,
  message = 'Too many requests. Please try again later.',
  keyGenerator = (req) => req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1'
}) => {
  const hits = new Map(); // key -> Array of timestamps

  // Periodic cleanup of expired entries
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, timestamps] of hits.entries()) {
      const active = timestamps.filter(ts => now - ts < windowMs);
      if (active.length === 0) {
        hits.delete(key);
      } else {
        hits.set(key, active);
      }
    }
  }, Math.min(windowMs, 5 * 60 * 1000));

  cleanupInterval.unref?.();

  const middleware = (req, res, next) => {
    // Skip throttling during automated test runs unless explicitly requested
    if (process.env.NODE_ENV === 'test' && !req.headers['x-test-rate-limit']) {
      return next();
    }

    const key = keyGenerator(req);
    const now = Date.now();
    const timestamps = hits.get(key) || [];
    const valid = timestamps.filter(ts => now - ts < windowMs);

    if (valid.length >= max) {
      const retryAfterSeconds = Math.ceil((valid[0] + windowMs - now) / 1000);
      res.setHeader('Retry-After', String(Math.max(1, retryAfterSeconds)));
      return res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message,
          retryAfter: retryAfterSeconds
        }
      });
    }

    valid.push(now);
    hits.set(key, valid);

    // Standard rate limit headers
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - valid.length)));

    next();
  };

  middleware.reset = () => {
    hits.clear();
  };

  return middleware;
};

// 1. Login rate limiter (protects against credential brute-forcing)
export const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 10,
  message: 'Too many login attempts. Please wait 15 minutes before trying again.',
  keyGenerator: (req) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';
    const email = req.body?.email ? String(req.body.email).toLowerCase().trim() : '';
    return `login_${ip}_${email}`;
  }
});

// 2. Registration rate limiter (protects against account creation spam)
export const registerLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: 'Too many accounts registered from this network. Please try again later.'
});

// 3. Password reset rate limiter (protects against email flooding and enumeration)
export const passwordResetLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 5,
  message: 'Too many password reset requests. Please check your inbox or wait 15 minutes.'
});

// 4. Payment endpoint rate limiter (protects gateway order generation and verification)
export const paymentLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000, // 10 mins
  max: 20,
  message: 'Too many payment requests. Please wait a few minutes before trying again.',
  keyGenerator: (req) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';
    const userId = req.user?.id || '';
    return `payment_${ip}_${userId}`;
  }
});

