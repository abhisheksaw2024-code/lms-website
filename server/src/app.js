import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { ENV } from './config/env.js';
import { healthRouter } from './routes/healthRoutes.js';
import { authRouter } from './routes/authRoutes.js';
import { courseRouter } from './routes/courseRoutes.js';
import { adminRouter } from './routes/adminRoutes.js';
import { studentRouter } from './routes/studentRoutes.js';
import { paymentRouter } from './routes/paymentRoutes.js';
import { contactRouter } from './routes/contactRoutes.js';
import { slideRouter } from './routes/slideRoutes.js';
import { digitalStoreRouter } from './routes/digitalStoreRoutes.js';
import { affiliateRouter } from './routes/affiliateRoutes.js';
import { blogRouter } from './routes/blogRoutes.js';
import { resourceRouter } from './routes/resourceRoutes.js';
import { platformRouter } from './routes/platformRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';

export const createApp = () => {
  const app = express();

  // 1. Trust proxy for Render/reverse-proxied SSL termination
  app.set('trust proxy', 1);

  // 2. Disable Express fingerprinting
  app.disable('x-powered-by');

  // 3. HTTP Security Headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '0');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (ENV.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // 4. CORS Configuration
  const configuredOrigins = (ENV.CLIENT_URL || '')
    .split(',')
    .map(url => url.trim().replace(/\/$/, ''))
    .filter(Boolean);
  const allowedOrigins = [
    ...configuredOrigins,
    'https://lms-website-gamma-nine.vercel.app',
    'https://www.growfinty.com',
    'http://localhost:5173',
    'http://127.0.0.1:5173'
  ];

  app.use(cors({
    origin: (origin, callback) => {
      // Allow non-browser requests or same-origin requests (e.g., cURL, server-side fetch)
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/$/, '');
      const isAllowed = allowedOrigins.some(o => o && o === normalizedOrigin) ||
        /^https:\/\/lms-website-[a-z0-9-]+\.vercel\.app$/.test(normalizedOrigin) ||
        normalizedOrigin.endsWith('.vercel.app');

      if (isAllowed || ENV.NODE_ENV === 'test') {
        callback(null, true);
      } else {
        callback(new Error(`CORS error: Origin ${origin} not permitted`));
      }
    },
    credentials: true
  }));

  // 4. Cookie parser & Body parsers (with rawBody capture for webhook signature verification)
  app.use(cookieParser());
  app.use(express.json({
    limit: '2mb',
    verify: (req, res, buf) => {
      req.rawBody = buf;
    }
  }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  if (ENV.NODE_ENV === 'development') {
    app.use(morgan('dev'));
  }

  // 5. API Routes
  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/courses', courseRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/student', studentRouter);
  app.use('/api/payments', paymentRouter);
  app.use('/api/contact', contactRouter);
  app.use('/api/slides', slideRouter);
  app.use('/api/digital-store', digitalStoreRouter);
  app.use('/api/affiliate', affiliateRouter);
  app.use('/api/blog', blogRouter);
  app.use('/api/resources', resourceRouter);
  app.use('/api/platform', platformRouter);


  // 6. 404 Handler
  app.use('*', (req, res) => {
    res.status(404).json({
      success: false,
      error: {
        message: `Endpoint ${req.originalUrl} not found`
      }
    });
  });

  // 7. Global Centralized Error Handler
  app.use(errorHandler);

  return app;
};
