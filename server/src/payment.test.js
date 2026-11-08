import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import { createApp } from './app.js';
import { userService } from './services/userService.js';
import { courseService } from './services/courseService.js';
import { paymentService } from './services/paymentService.js';
import { ENV } from './config/env.js';
import { generateToken, hashPassword } from './utils/auth.js';

test('Grofinity API - Razorpay Payment System Suite', async (t) => {
  // Set test mock credentials if not in environment
  ENV.RAZORPAY_KEY_ID = ENV.RAZORPAY_KEY_ID || 'rzp_test_mock_key';
  ENV.RAZORPAY_KEY_SECRET = ENV.RAZORPAY_KEY_SECRET || 'test_mock_secret_123';
  ENV.RAZORPAY_WEBHOOK_SECRET = ENV.RAZORPAY_WEBHOOK_SECRET || 'test_mock_whsec_456';

  const app = createApp();
  let server;
  let baseUrl;
  let studentToken;
  let testCourse;

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  t.after(() => {
    server.close();
    userService.clearMemoryStore();
    paymentService.clearMemoryStore();
  });

  t.before(async () => {
    // Clean up any leftover test users from previous runs (live DB is shared)
    await userService.deleteByEmail('paying-student@example.com');

    const studentPass = await hashPassword('StudentPay123!');
    const student = await userService.create({
      name: 'Paying Student',
      email: 'paying-student@example.com',
      passwordHash: studentPass,
      role: 'STUDENT',
      accountStatus: 'ACTIVE',
      isEmailVerified: true
    });
    studentToken = generateToken({ id: student.id, email: student.email, role: student.role });

    const courses = await courseService.getPublishedCourses();
    testCourse = courses[0];
  });

  await t.test('POST /api/payments/create-order - Generates order with backend verified price', async () => {
    const res = await fetch(`${baseUrl}/api/payments/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({ courseId: testCourse.id })
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.order.orderId);
    assert.equal(data.order.currency, 'INR');
    // Verify amount in paise matches discounted price
    assert.equal(data.order.amount, (testCourse.discountedPrice || testCourse.price) * 100);
  });

  await t.test('POST /api/payments/create-order - Blocks unauthenticated user (401)', async () => {
    const res = await fetch(`${baseUrl}/api/payments/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: testCourse.id })
    });

    assert.equal(res.status, 401);
  });

  await t.test('POST /api/payments/create-order - Authenticated student (regardless of email verification) can initiate order', async () => {
    // Email verification is no longer required — any authenticated student can purchase
    await userService.deleteByEmail('unverified-student@example.com');
    const unverifiedPass = await hashPassword('Unverified123!');
    const unverifiedStudent = await userService.create({
      name: 'Unverified Student',
      email: 'unverified-student@example.com',
      passwordHash: unverifiedPass,
      role: 'STUDENT',
      accountStatus: 'ACTIVE',
      isEmailVerified: false
    });
    const unverifiedToken = generateToken({ id: unverifiedStudent.id, email: unverifiedStudent.email, role: unverifiedStudent.role });

    const res = await fetch(`${baseUrl}/api/payments/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${unverifiedToken}`
      },
      body: JSON.stringify({ courseId: testCourse.id })
    });

    // Should not be blocked by email verification (was 403 EMAIL_NOT_VERIFIED, now allowed through)
    assert.notEqual(res.status, 403);
    const data = await res.json();
    assert.notEqual(data.error?.code, 'EMAIL_NOT_VERIFIED');
  });

  await t.test('POST /api/payments/verify - Rejects forged/invalid HMAC signature (400)', async () => {
    const res = await fetch(`${baseUrl}/api/payments/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        courseId: testCourse.id,
        razorpayOrderId: 'order_test_fake_123',
        razorpayPaymentId: 'pay_test_fake_456',
        razorpaySignature: 'forged_fake_signature_hash'
      })
    });

    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error.message, /verification failed/);
  });

  await t.test('POST /api/payments/verify - Verifies valid HMAC signature and grants access', async () => {
    const razorpayOrderId = 'order_valid_sample_789';
    const razorpayPaymentId = 'pay_valid_sample_987';

    // Generate valid HMAC signature matching server key
    const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
    const validSignature = crypto
      .createHmac('sha256', ENV.RAZORPAY_KEY_SECRET)
      .update(payload)
      .digest('hex');

    const res = await fetch(`${baseUrl}/api/payments/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        courseId: testCourse.id,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature: validSignature
      })
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.match(data.message, /access granted/);
    assert.ok(data.purchaseId);
    const firstPurchaseId = data.purchaseId;

    // Idempotent retry: verify with the exact same credentials succeeds idempotently
    const retryRes = await fetch(`${baseUrl}/api/payments/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        courseId: testCourse.id,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature: validSignature
      })
    });

    assert.equal(retryRes.status, 200);
    const retryData = await retryRes.json();
    assert.equal(retryData.success, true);
    assert.equal(retryData.purchaseId, firstPurchaseId);

    // Prevent duplicate orders: trying to create another order for already purchased course is blocked
    const dupOrderRes = await fetch(`${baseUrl}/api/payments/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({ courseId: testCourse.id })
    });

    assert.equal(dupOrderRes.status, 400);
    const dupOrderData = await dupOrderRes.json();
    assert.match(dupOrderData.error.message, /already own this course/);
  });

  await t.test('POST /api/payments/webhook - Rejects webhook with invalid signature (400)', async () => {
    const res = await fetch(`${baseUrl}/api/payments/webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-razorpay-signature': 'invalid_signature_header'
      },
      body: JSON.stringify({ event: 'payment.captured' })
    });

    assert.equal(res.status, 400);
  });

  await t.test('POST /api/payments/webhook - Accepts valid webhook signature idempotently (200)', async () => {
    const eventPayload = {
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_webhook_999',
            order_id: 'order_webhook_888',
            notes: {
              userId: 'student-sample-id',
              courseId: testCourse.id
            }
          }
        }
      }
    };

    const raw = JSON.stringify(eventPayload);
    const validWebhookSig = crypto
      .createHmac('sha256', ENV.RAZORPAY_WEBHOOK_SECRET)
      .update(raw)
      .digest('hex');

    const res = await fetch(`${baseUrl}/api/payments/webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-razorpay-signature': validWebhookSig
      },
      body: raw
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'ok');
  });
});

