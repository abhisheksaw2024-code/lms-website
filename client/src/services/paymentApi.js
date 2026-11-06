import { api } from './api';

/**
 * paymentApi.js
 *
 * Handles all payment-related API calls between the React frontend
 * and the Node.js backend.
 *
 * SECURITY NOTE:
 * - The price is NEVER sent from the frontend.
 * - The backend fetches the verified price from the database.
 * - Only the courseId is sent; the backend does the rest.
 */

/**
 * Step 1 of payment: Ask the backend to create a Razorpay order.
 * Returns { orderId, amount, currency, keyId } from the server.
 *
 * @param {string} courseId - The ID of the course being purchased
 */
export const createOrder = async (courseId) => {
  const { data } = await api.post('/payments/create-order', { courseId });
  return data; // { orderId, amount, currency, keyId }
};

/**
 * Step 2 of payment: After Razorpay modal succeeds, verify the payment
 * on the backend. Backend checks HMAC-SHA256 signature and creates the
 * Purchase record in the database.
 *
 * @param {object} payload
 * @param {string} payload.courseId
 * @param {string} payload.razorpayOrderId
 * @param {string} payload.razorpayPaymentId
 * @param {string} payload.razorpaySignature
 */
export const verifyPayment = async (payload) => {
  const { data } = await api.post('/payments/verify', payload);
  return data; // { success: true, message, purchase }
};

