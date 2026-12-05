import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createApp } from './app.js';
import { ENV } from './config/env.js';
import { userService } from './services/userService.js';
import { generateToken, hashPassword } from './utils/auth.js';

test('Growfinty 2.0 API - Digital Store, Affiliate, Blog, Resources, Platform & Admin CMS', async (t) => {
  const app = createApp();
  let server;
  let baseUrl;
  let adminToken;
  let studentToken;
  let secondStudentToken;

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  t.after(() => {
    server.close();
    userService.clearMemoryStore();
  });

  t.before(async () => {
    userService.clearMemoryStore();
    const adminPass = await hashPassword('AdminCms123!');
    const admin = await userService.create({
      name: 'CMS Admin',
      email: 'cms-admin@growfinty.com',
      passwordHash: adminPass,
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
    });
    adminToken = generateToken({ id: admin.id, email: admin.email, role: admin.role });

    const studentPass = await hashPassword('StudentCms123!');
    const student = await userService.create({
      name: 'CMS Student',
      email: 'cms-student@growfinty.com',
      passwordHash: studentPass,
      role: 'STUDENT',
      accountStatus: 'ACTIVE',
    });
    studentToken = generateToken({ id: student.id, email: student.email, role: student.role });

    const student2 = await userService.create({
      name: 'Other Student',
      email: 'cms-student2@growfinty.com',
      passwordHash: studentPass,
      role: 'STUDENT',
      accountStatus: 'ACTIVE',
    });
    secondStudentToken = generateToken({ id: student2.id, email: student2.email, role: student2.role });
  });

  // ── 1. DIGITAL STORE ────────────────────────────────────────────────────────
  await t.test('GET /api/digital-store - Lists published products and redacts fileUrl', async () => {
    const res = await fetch(`${baseUrl}/api/digital-store`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.products.length >= 1);
    assert.equal(data.products[0].fileUrl, undefined);
  });

  await t.test('GET /api/digital-store/:slug - Returns product or 404', async () => {
    const res404 = await fetch(`${baseUrl}/api/digital-store/non-existent-product-xyz`);
    assert.equal(res404.status, 404);

    const listRes = await fetch(`${baseUrl}/api/digital-store`);
    const listData = await listRes.json();
    const first = listData.products[0];

    const res = await fetch(`${baseUrl}/api/digital-store/${first.slug}`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.product.id, first.id);
    assert.equal(data.product.fileUrl, undefined);
  });

  await t.test('Digital Store checkout, HMAC verification & secure download authorization', async () => {
    // Unauthenticated download & checkout are blocked
    const unauthOrder = await fetch(`${baseUrl}/api/digital-store/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 'dp-1' }),
    });
    assert.equal(unauthOrder.status, 401);

    const unauthDownload = await fetch(`${baseUrl}/api/digital-store/download/dp-1`);
    assert.equal(unauthDownload.status, 401);

    // Non-purchaser is blocked from downloading paid product (dp-1)
    const forbiddenDownload = await fetch(`${baseUrl}/api/digital-store/download/dp-1`, {
      headers: { Authorization: `Bearer ${secondStudentToken}` },
    });
    assert.equal(forbiddenDownload.status, 403);

    // Admin creates a free digital product to test free checkout
    const freeProdRes = await fetch(`${baseUrl}/api/admin/digital-products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Free Cheat Sheet Test',
        category: 'cheatsheets',
        description: 'Free downloadable cheat sheet for testing.',
        price: 0,
        fileUrl: 'https://www.growfinty.com/free-resources',
      }),
    });
    assert.equal(freeProdRes.status, 201);
    const freeProd = await freeProdRes.json();

    // Free product checkout
    const freeOrder = await fetch(`${baseUrl}/api/digital-store/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({ productId: freeProd.product.id }),
    });
    assert.equal(freeOrder.status, 200);
    const freeData = await freeOrder.json();
    assert.equal(freeData.free, true);

    // Payment verification rejects forged HMAC signature
    const prevSecret = ENV.RAZORPAY_KEY_SECRET;
    ENV.RAZORPAY_KEY_SECRET = 'test_secret_key_for_hmac_123';
    try {
      const badVerify = await fetch(`${baseUrl}/api/digital-store/verify-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
        },
        body: JSON.stringify({
          productId: 'dp-1',
          razorpayOrderId: 'order_test_1',
          razorpayPaymentId: 'pay_test_1',
          razorpaySignature: 'forged_signature',
        }),
      });
      assert.equal(badVerify.status, 400);

      // Valid HMAC signature grants purchase & download access
      const validSig = crypto
        .createHmac('sha256', ENV.RAZORPAY_KEY_SECRET)
        .update('order_test_1|pay_test_1')
        .digest('hex');

      const goodVerify = await fetch(`${baseUrl}/api/digital-store/verify-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
        },
        body: JSON.stringify({
          productId: 'dp-1',
          razorpayOrderId: 'order_test_1',
          razorpayPaymentId: 'pay_test_1',
          razorpaySignature: validSig,
        }),
      });
      assert.equal(goodVerify.status, 200);

      // Purchaser can now securely download dp-1
      const okDownload = await fetch(`${baseUrl}/api/digital-store/download/dp-1`, {
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      assert.equal(okDownload.status, 200);
      const dlData = await okDownload.json();
      assert.ok(dlData.downloadUrl);

      // My Downloads includes purchased products
      const myDlRes = await fetch(`${baseUrl}/api/digital-store/my-downloads`, {
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      assert.equal(myDlRes.status, 200);
      const myDlData = await myDlRes.json();
      assert.ok(myDlData.downloads.some((d) => d.productId === 'dp-1'));
    } finally {
      ENV.RAZORPAY_KEY_SECRET = prevSecret;
    }
  });

  // ── 2. AFFILIATE HUB ────────────────────────────────────────────────────────
  await t.test('Affiliate Hub - List, detail & outbound click tracking', async () => {
    const listRes = await fetch(`${baseUrl}/api/affiliate`);
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.ok(listData.products.length >= 1);
    const tool = listData.products[0];

    const detailRes = await fetch(`${baseUrl}/api/affiliate/${tool.slug}`);
    assert.equal(detailRes.status, 200);
    const detailData = await detailRes.json();
    assert.equal(detailData.product.id, tool.id);

    const clickRes = await fetch(`${baseUrl}/api/affiliate/${tool.id}/click`, { method: 'POST' });
    assert.equal(clickRes.status, 200);
    const clickData = await clickRes.json();
    assert.equal(clickData.success, true);
    assert.ok(clickData.affiliateUrl);
  });

  // ── 3. BLOG & SEO ───────────────────────────────────────────────────────────
  await t.test('Blog - List, slug lookup & 404 handling', async () => {
    const listRes = await fetch(`${baseUrl}/api/blog`);
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.ok(listData.posts.length >= 1);

    const post = listData.posts[0];
    const postRes = await fetch(`${baseUrl}/api/blog/${post.slug}`);
    assert.equal(postRes.status, 200);
    const postData = await postRes.json();
    assert.equal(postData.post.slug, post.slug);

    const notFoundRes = await fetch(`${baseUrl}/api/blog/no-such-article`);
    assert.equal(notFoundRes.status, 404);
  });

  // ── 4. FREE RESOURCES ───────────────────────────────────────────────────────
  await t.test('Free Resources - List & download tracking', async () => {
    const listRes = await fetch(`${baseUrl}/api/resources`);
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.ok(listData.resources.length >= 1);

    const resource = listData.resources[0];
    const dlRes = await fetch(`${baseUrl}/api/resources/${resource.id}/download`, { method: 'POST' });
    assert.equal(dlRes.status, 200);
    const dlData = await dlRes.json();
    assert.equal(dlData.success, true);
    assert.ok(dlData.downloadUrl);
  });

  // ── 5. PLATFORM (SEARCH, NEWSLETTER, WISHLIST) ──────────────────────────────
  await t.test('Platform - Global search, newsletter & persistent wishlist', async () => {
    const searchRes = await fetch(`${baseUrl}/api/platform/search?q=Excel`);
    assert.equal(searchRes.status, 200);
    const searchData = await searchRes.json();
    assert.equal(searchData.success, true);
    assert.ok(searchData.results);

    // Newsletter rejects invalid email
    const badNews = await fetch(`${baseUrl}/api/platform/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email' }),
    });
    assert.equal(badNews.status, 400);

    // Newsletter subscribes valid email
    const goodNews = await fetch(`${baseUrl}/api/platform/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'subscriber@growfinty.com' }),
    });
    assert.equal(goodNews.status, 201);
    const goodData = await goodNews.json();
    assert.equal(goodData.alreadySubscribed, false);

    // Duplicate email subscription is prevented cleanly
    const dupNews = await fetch(`${baseUrl}/api/platform/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'SUBSCRIBER@growfinty.com' }),
    });
    assert.equal(dupNews.status, 200);
    const dupData = await dupNews.json();
    assert.equal(dupData.success, true);
    assert.equal(dupData.alreadySubscribed, true);

    // Wishlist requires auth
    const unauthWl = await fetch(`${baseUrl}/api/platform/wishlist`);
    assert.equal(unauthWl.status, 401);

    // Wishlist add -> list -> remove
    const addWl = await fetch(`${baseUrl}/api/platform/wishlist`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        itemType: 'COURSE',
        itemId: 'course-1',
        title: 'Full-Stack Web Development Bootcamp',
        slug: 'fullstack-web-development-bootcamp',
      }),
    });
    assert.equal(addWl.status, 201);
    const added = await addWl.json();

    const getWl = await fetch(`${baseUrl}/api/platform/wishlist`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(getWl.status, 200);
    const wlList = await getWl.json();
    assert.ok(wlList.items.some((w) => w.id === added.item.id));

    const delWl = await fetch(`${baseUrl}/api/platform/wishlist/${added.item.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(delWl.status, 200);
  });

  // ── 6. ADMIN CMS (RBAC, VALIDATION, CREATE/EDIT/PUBLISH/DELETE) ─────────────
  await t.test('Admin CMS - RBAC, validation & full CRUD lifecycle', async () => {
    // Student is blocked (403)
    const studentTry = await fetch(`${baseUrl}/api/admin/digital-products`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(studentTry.status, 403);

    // Validation rejects missing fields & negative price (400)
    const badCreate = await fetch(`${baseUrl}/api/admin/digital-products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ title: 'Incomplete', price: -5 }),
    });
    assert.equal(badCreate.status, 400);

    // Blog CMS Create -> Update (with SEO fields) -> Unpublish -> Delete
    const createBlog = await fetch(`${baseUrl}/api/admin/blog-posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Integration Test SEO Article',
        category: 'Technology',
        excerpt: 'Testing blog creation and editing.',
        content: 'Full body content for testing.',
        seoTitle: 'Initial SEO Title',
        metaDescription: 'Initial meta description.',
        tags: ['Test', 'SEO'],
      }),
    });
    assert.equal(createBlog.status, 201);
    const createdBlog = await createBlog.json();
    const postId = createdBlog.post.id;

    const updateBlog = await fetch(`${baseUrl}/api/admin/blog-posts/${postId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        seoTitle: 'Updated SEO Title',
        metaDescription: 'Updated meta description for search engines.',
        isPublished: false,
      }),
    });
    assert.equal(updateBlog.status, 200);
    const updatedBlog = await updateBlog.json();
    assert.equal(updatedBlog.post.seoTitle, 'Updated SEO Title');
    assert.equal(updatedBlog.post.metaDescription, 'Updated meta description for search engines.');
    assert.equal(updatedBlog.post.isPublished, false);

    const deleteBlog = await fetch(`${baseUrl}/api/admin/blog-posts/${postId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(deleteBlog.status, 200);

    // Newsletter subscribers visible to admin
    const subsRes = await fetch(`${baseUrl}/api/admin/newsletter-subscribers`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(subsRes.status, 200);
    const subsData = await subsRes.json();
    assert.ok(subsData.subscribers.some((s) => s.email === 'subscriber@growfinty.com'));
  });
});
