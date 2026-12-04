import crypto from 'crypto';
import Razorpay from 'razorpay';
import { ENV } from '../config/env.js';
import { digitalStoreService } from '../services/digitalStoreService.js';

const getRazorpayInstance = () => {
  if (!ENV.RAZORPAY_KEY_ID || !ENV.RAZORPAY_KEY_SECRET) return null;
  return new Razorpay({
    key_id: ENV.RAZORPAY_KEY_ID,
    key_secret: ENV.RAZORPAY_KEY_SECRET,
  });
};

export const digitalStoreController = {
  async getAll(req, res, next) {
    try {
      const { category, search, sort } = req.query;
      const products = await digitalStoreService.getPublished({ category, search, sort });
      res.json({ success: true, count: products.length, products });
    } catch (error) {
      next(error);
    }
  },

  async getBySlug(req, res, next) {
    try {
      const product = await digitalStoreService.getBySlug(req.params.slug);
      if (!product) {
        return res.status(404).json({ success: false, error: { message: 'Digital product not found.' } });
      }
      let purchased = false;
      if (req.user?.id) {
        purchased = await digitalStoreService.hasUserPurchased(req.user.id, product.id);
      }
      res.json({ success: true, product, purchased });
    } catch (error) {
      next(error);
    }
  },

  async createOrder(req, res, next) {
    try {
      const { productId } = req.body;
      const product = await digitalStoreService.getByIdInternal(productId);
      if (!product || !product.isPublished) {
        return res.status(404).json({ success: false, error: { message: 'Product not found.' } });
      }
      const alreadyPurchased = await digitalStoreService.hasUserPurchased(req.user.id, product.id);
      if (alreadyPurchased) {
        return res.status(400).json({ success: false, error: { message: 'You already own this product.' } });
      }

      const finalAmount = product.discountedPrice ?? product.price;
      if (finalAmount <= 0) {
        const purchase = await digitalStoreService.recordPurchase({
          userId: req.user.id,
          productId: product.id,
          amount: 0,
          gatewayOrderId: `FREE-${Date.now()}`,
          gatewayPaymentId: 'FREE_CHECKOUT'
        });
        return res.json({ success: true, free: true, purchase });
      }

      const razorpay = getRazorpayInstance();
      if (!razorpay) {
        return res.status(503).json({
          success: false,
          error: { message: 'Payment gateway is not configured on the server.' }
        });
      }

      const order = await razorpay.orders.create({
        amount: Math.round(finalAmount * 100),
        currency: 'INR',
        receipt: `dp_${product.id.slice(0, 8)}_${Date.now()}`
      });

      res.json({
        success: true,
        order: {
          orderId: order.id,
          amount: order.amount,
          currency: order.currency,
          keyId: ENV.RAZORPAY_KEY_ID,
          productTitle: product.title
        }
      });
    } catch (error) {
      next(error);
    }
  },

  async verifyPayment(req, res, next) {
    try {
      const { productId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
      if (!productId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return res.status(400).json({ success: false, error: { message: 'Missing payment verification fields.' } });
      }

      if (!ENV.RAZORPAY_KEY_SECRET) {
        return res.status(503).json({ success: false, error: { message: 'Payment gateway secret not configured.' } });
      }

      const expectedSignature = crypto
        .createHmac('sha256', ENV.RAZORPAY_KEY_SECRET)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        return res.status(400).json({ success: false, error: { message: 'Invalid payment signature.' } });
      }

      const product = await digitalStoreService.getByIdInternal(productId);
      if (!product) {
        return res.status(404).json({ success: false, error: { message: 'Product not found.' } });
      }

      const finalAmount = product.discountedPrice ?? product.price;
      const purchase = await digitalStoreService.recordPurchase({
        userId: req.user.id,
        productId: product.id,
        amount: finalAmount,
        gatewayOrderId: razorpayOrderId,
        gatewayPaymentId: razorpayPaymentId
      });

      res.json({ success: true, message: 'Purchase verified!', purchase });
    } catch (error) {
      next(error);
    }
  },

  async getMyDownloads(req, res, next) {
    try {
      const purchases = await digitalStoreService.getUserPurchases(req.user.id);
      res.json({ success: true, downloads: purchases });
    } catch (error) {
      next(error);
    }
  },

  async getSecureDownload(req, res, next) {
    try {
      const { productId } = req.params;
      const product = await digitalStoreService.getByIdInternal(productId);
      if (!product) {
        return res.status(404).json({ success: false, error: { message: 'Product not found.' } });
      }
      const isAdmin = req.user?.role === 'ADMIN';
      const purchased = await digitalStoreService.hasUserPurchased(req.user.id, productId);
      if (!isAdmin && !purchased && (product.discountedPrice ?? product.price) > 0) {
        return res.status(403).json({ success: false, error: { message: 'Purchase required to download this product.' } });
      }
      if (!product.fileUrl) {
        return res.status(404).json({ success: false, error: { message: 'Download file not yet attached.' } });
      }
      res.json({ success: true, downloadUrl: product.fileUrl, title: product.title, fileType: product.fileType });
    } catch (error) {
      next(error);
    }
  }
};
