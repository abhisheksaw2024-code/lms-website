import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';
import { userService } from './services/userService.js';
import { generateToken, hashPassword } from './utils/auth.js';

test('Grofinity API - Authentication & RBAC Suite', async (t) => {
  const app = createApp();
  let server;
  let baseUrl;

  // Start test server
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
  });

  // Clean up all test-fixture emails before the suite runs (live DB is shared across runs)
  t.before(async () => {
    const testEmails = [
      'alex@example.com',
      'duplicate@example.com',
      'login@example.com',
      'wrongpass@example.com',
      'protected@example.com',
      'student@example.com',
      'admin@grofinity.com'
    ];
    for (const email of testEmails) {
      await userService.deleteByEmail(email);
    }
  });

  t.beforeEach(() => {
    userService.clearMemoryStore();
  });

  await t.test('POST /api/auth/register - Successfully registers new student', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alex Johnson',
        email: 'alex@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!'
      })
    });

    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.user.name, 'Alex Johnson');
    assert.equal(data.user.email, 'alex@example.com');
    assert.equal(data.user.role, 'STUDENT'); // Must strictly be student
    assert.equal(data.user.passwordHash, undefined); // Never leak password hash
    assert.ok(data.token);
  });

  await t.test('POST /api/auth/register - Rejects duplicate email', async () => {
    // First registration
    await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'First User',
        email: 'duplicate@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!'
      })
    });

    // Second registration with same email
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Second User',
        email: 'DUPLICATE@example.com', // test case-insensitivity
        password: 'Password123!',
        confirmPassword: 'Password123!'
      })
    });

    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error.message, /already exists/);
  });

  await t.test('POST /api/auth/register - Rejects mismatched passwords', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Mismatch User',
        email: 'mismatch@example.com',
        password: 'Password123!',
        confirmPassword: 'DifferentPassword456!'
      })
    });

    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error.message, /do not match/);
  });

  await t.test('POST /api/auth/login - Successfully logs in with valid credentials', async () => {
    // Register user first
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Login Test',
        email: 'login@example.com',
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!'
      })
    });
    assert.equal(regRes.status, 201);

    // Perform Login
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'login@example.com',
        password: 'SecurePassword123!'
      })
    });

    assert.equal(loginRes.status, 200);
    const data = await loginRes.json();
    assert.equal(data.success, true);
    assert.equal(data.user.email, 'login@example.com');
    assert.ok(data.token);
  });

  await t.test('POST /api/auth/login - Rejects incorrect password', async () => {
    await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Wrong Pass User',
        email: 'wrongpass@example.com',
        password: 'CorrectPassword123!',
        confirmPassword: 'CorrectPassword123!'
      })
    });

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'wrongpass@example.com',
        password: 'WrongPassword456!'
      })
    });

    assert.equal(loginRes.status, 401);
    const data = await loginRes.json();
    assert.equal(data.success, false);
    assert.match(data.error.message, /Invalid email or password/);
  });

  await t.test('GET /api/auth/me - Access protected session with token', async () => {
    // Register
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Protected User',
        email: 'protected@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!'
      })
    });
    const regData = await regRes.json();
    const token = regData.token;

    // Fetch me
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    assert.equal(meRes.status, 200);
    const meData = await meRes.json();
    assert.equal(meData.success, true);
    assert.equal(meData.user.email, 'protected@example.com');
  });

  await t.test('GET /api/auth/me - Rejects request without token (401)', async () => {
    const meRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(meRes.status, 401);
  });

  await t.test('RBAC - Student is forbidden from accessing Admin routes (403)', async () => {
    // Student token
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Normal Student',
        email: 'student@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!'
      })
    });
    const { token } = await regRes.json();

    const adminCheckRes = await fetch(`${baseUrl}/api/auth/admin-check`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    assert.equal(adminCheckRes.status, 403);
    const data = await adminCheckRes.json();
    assert.match(data.error.message, /Administrator privileges required/);
  });

  await t.test('RBAC - Admin user successfully accesses Admin route (200)', async () => {
    // Create an explicit ADMIN user in service (server-side only)
    const passwordHash = await hashPassword('AdminPass123!');
    const adminUser = await userService.create({
      name: 'System Administrator',
      email: 'admin@grofinity.com',
      passwordHash,
      role: 'ADMIN',
      accountStatus: 'ACTIVE'
    });

    const adminToken = generateToken({
      id: adminUser.id,
      email: adminUser.email,
      role: adminUser.role
    });

    const adminCheckRes = await fetch(`${baseUrl}/api/auth/admin-check`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });

    assert.equal(adminCheckRes.status, 200);
    const data = await adminCheckRes.json();
    assert.equal(data.success, true);
    assert.match(data.message, /Admin authorization verified/);
    assert.equal(data.admin.role, 'ADMIN');
  });
});

