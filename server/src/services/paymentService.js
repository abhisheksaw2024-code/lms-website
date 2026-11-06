import crypto from 'crypto';
import Razorpay from 'razorpay';
import { prisma } from '../config/db.js';
import { ENV } from '../config/env.js';
import { courseService } from './courseService.js';

let isPrismaAvailable = null;

async function checkDatabaseAvailability() {
  if (isPrismaAvailable !== null) return isPrismaAvailable;
  try {
    await prisma.$queryRaw`SELECT 1`;
    isPrismaAvailable = true;
  } catch (err) {
    isPrismaAvailable = false;
  }
  return isPrismaAvailable;
}

// In-memory fallback purchases store for dev/testing
const memoryPurchases = new Map();

// Initialize Razorpay SDK instance
let razorpayInstance = null;
try {
  razorpayInstance = new Razorpay({
    key_id: ENV.RAZORPAY_KEY_ID,
    key_secret: ENV.RAZORPAY_KEY_SECRET
  });
} catch (err) {
  console.warn('⚠️ Razorpay client initialized with mock/fallback mode');
}

export const paymentService = {
  /**
   * 1. Create a Razorpay Order
   * Calculates actual price on the backend - NEVER trusts frontend prices!
   */
  async createOrder({ userId, courseId }) {
    const usePrisma = await checkDatabaseAvailability();
    let course;

    if (usePrisma) {
      // Check if student already owns this course
      const existingPurchase = await prisma.purchase.findUnique({
        where: {
          userId_courseId: {
            userId,
            courseId
          }
        }
      });

      if (existingPurchase && existingPurchase.status === 'COMPLETED') {
        const error = new Error('You already own this course! You have lifetime access.');
        error.statusCode = 400;
        throw error;
      }

      course = await prisma.course.findUnique({ where: { id: courseId } });
    } else {
      // In-memory fallback check
      if (memoryPurchases.has(`${userId}_${courseId}`)) {
        const error = new Error('You already own this course! You have lifetime access.');
        error.statusCode = 400;
        throw error;
      }
      course = await courseService.getById(courseId);
    }

    if (!course) {
      const error = new Error('Course not found.');
      error.statusCode = 404;
      throw error;
    }

    // Backend-verified price in INR and paise
    const finalPriceINR = course.discountedPrice || course.price;
    const amountInPaise = Math.round(finalPriceINR * 100);

    let razorpayOrderId;

    try {
      if (razorpayInstance && !ENV.RAZORPAY_KEY_ID.includes('dummy')) {
        const order = await razorpayInstance.orders.create({
          amount: amountInPaise,
          currency: 'INR',
          receipt: `rcpt_${Date.now()}_${courseId.slice(0, 6)}`,
          notes: {
            userId,
            courseId,
            courseTitle: course.title
          }
        });
        razorpayOrderId = order.id;
      } else {
        // Deterministic test mode order generation
        razorpayOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;
      }
    } catch (err) {
      // Fallback deterministic order ID for test environments
      razorpayOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;
    }

    return {
      orderId: razorpayOrderId,
      amount: amountInPaise, // in paise for Razorpay Checkout
      amountINR: finalPriceINR,
      currency: 'INR',
      keyId: ENV.RAZORPAY_KEY_ID,
      courseTitle: course.title,
      courseId: course.id
    };
  },

  /**
   * 2. Verify Payment Signature & Grant Course Access
   * Cryptographically verifies HMAC-SHA256 signature
   */
  async verifyPayment({ userId, courseId, razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      const error = new Error('Missing payment verification parameters.');
      error.statusCode = 400;
      throw error;
    }

    // Cryptographic HMAC-SHA256 verification
    const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', ENV.RAZORPAY_KEY_SECRET)
      .update(payload)
      .digest('hex');

    if (razorpaySignature !== expectedSignature) {
      const error = new Error('Payment signature verification failed. Untrusted payment payload.');
      error.statusCode = 400;
      throw error;
    }

    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      // Fetch verified course price
      const course = await prisma.course.findUnique({ where: { id: courseId } });
      if (!course) {
        const error = new Error('Course not found.');
        error.statusCode = 404;
        throw error;
      }

      const finalPrice = course.discountedPrice || course.price;

      // Idempotent Transaction: Create Purchase + Linked Payment record
      const result = await prisma.$transaction(async (tx) => {
        // Check if purchase already created (e.g. via webhook race condition)
        let purchase = await tx.purchase.findUnique({
          where: {
            userId_courseId: {
              userId,
              courseId
            }
          }
        });

        if (!purchase) {
          purchase = await tx.purchase.create({
            data: {
              userId,
              courseId,
              amount: finalPrice,
              status: 'COMPLETED'
            }
          });

          await tx.payment.create({
            data: {
              purchaseId: purchase.id,
              gateway: 'RAZORPAY',
              gatewayOrderId: razorpayOrderId,
              gatewayPaymentId: razorpayPaymentId,
              amount: finalPrice,
              currency: 'INR',
              status: 'SUCCESS'
            }
          });
        }

        return purchase;
      });

      return {
        success: true,
        message: 'Payment verified successfully. Full course access granted!',
        purchaseId: result.id,
        courseId
      };
    }

    // In-memory fallback
    const course = await courseService.getById(courseId);
    const purchaseId = `pur_${crypto.randomUUID()}`;
    memoryPurchases.set(`${userId}_${courseId}`, {
      id: purchaseId,
      userId,
      courseId,
      amount: course?.discountedPrice || course?.price || 1999,
      status: 'COMPLETED',
      razorpayOrderId,
      razorpayPaymentId
    });

    return {
      success: true,
      message: 'Payment verified successfully. Full course access granted!',
      purchaseId,
      courseId
    };
  },

  /**
   * 3. Handle Razorpay Webhooks idempotently
   */
  async handleWebhook({ body, signature }) {
    if (!signature) {
      const error = new Error('Missing webhook signature.');
      error.statusCode = 400;
      throw error;
    }

    const rawBody = typeof body === 'string' ? body : JSON.stringify(body);
    const expectedSignature = crypto
      .createHmac('sha256', ENV.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest('hex');

    if (signature !== expectedSignature) {
      const error = new Error('Invalid webhook signature.');
      error.statusCode = 400;
      throw error;
    }

    const event = typeof body === 'string' ? JSON.parse(body) : body;

    // Handle payment capture or order completion
    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      const paymentEntity = event.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id;
      const paymentId = paymentEntity?.id;
      const notes = paymentEntity?.notes || {};
      const { userId, courseId } = notes;

      if (userId && courseId) {
        // Idempotently ensure purchase is granted
        await this.verifyPayment({
          userId,
          courseId,
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          razorpaySignature: crypto
            .createHmac('sha256', ENV.RAZORPAY_KEY_SECRET)
            .update(`${orderId}|${paymentId}`)
            .digest('hex')
        });
      }
    }

    return { received: true };
  }
};

