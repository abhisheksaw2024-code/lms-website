import { paymentService } from '../services/paymentService.js';

export const paymentController = {
  /**
   * Create Razorpay order
   * POST /api/payments/create-order
   */
  async createOrder(req, res, next) {
    try {
      const { courseId } = req.body;
      if (!courseId) {
        return res.status(400).json({
          success: false,
          error: { message: 'Course ID is required to initiate purchase.' }
        });
      }

      const orderData = await paymentService.createOrder({
        userId: req.user.id,
        courseId
      });

      res.status(200).json({
        success: true,
        order: orderData,
        orderId: orderData.orderId,
        amount: orderData.amount,
        amountINR: orderData.amountINR,
        currency: orderData.currency,
        keyId: orderData.keyId,
        courseTitle: orderData.courseTitle,
        courseId: orderData.courseId
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Verify Razorpay payment signature & grant course entitlement
   * POST /api/payments/verify
   */
  async verifyPayment(req, res, next) {
    try {
      const { courseId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

      const verification = await paymentService.verifyPayment({
        userId: req.user.id,
        courseId,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
      });

      res.status(200).json({
        success: true,
        ...verification
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Handle Razorpay asynchronous webhooks
   * POST /api/payments/webhook
   */
  async handleWebhook(req, res, next) {
    try {
      const signature = req.headers['x-razorpay-signature'];
      await paymentService.handleWebhook({
        body: req.rawBody || req.body,
        signature
      });

      res.status(200).json({ status: 'ok' });
    } catch (error) {
      next(error);
    }
  }
};

