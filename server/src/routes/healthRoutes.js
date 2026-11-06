import { Router } from 'express';

export const healthRouter = Router();

// Health check endpoint
healthRouter.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Grofinity LMS API is healthy and operational',
    timestamp: new Date().toISOString(),
    uptime: `${process.uptime().toFixed(1)} seconds`
  });
});

