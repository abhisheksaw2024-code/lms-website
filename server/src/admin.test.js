import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';
import { userService } from './services/userService.js';
import { courseService } from './services/courseService.js';
import { generateToken, hashPassword } from './utils/auth.js';

test('Grofinity API - Admin Dashboard & Management Suite', async (t) => {
  const app = createApp();
  let server;
  let baseUrl;
  let adminToken;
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
    courseService.resetMemoryStore();
    userService.clearMemoryStore();
  });

  t.before(async () => {
    // Create an Admin user
    const adminPass = await hashPassword('AdminPass123!');
    const admin = await userService.create({
      name: 'System Administrator',
      email: 'admin-panel@grofinity.com',
      passwordHash: adminPass,
      role: 'ADMIN',
      accountStatus: 'ACTIVE'
    });
    adminToken = generateToken({ id: admin.id, email: admin.email, role: admin.role });

    // Create a regular Student user
    const studentPass = await hashPassword('StudentPass123!');
    const student = await userService.create({
      name: 'Regular Student',
      email: 'student-panel@example.com',
      passwordHash: studentPass,
      role: 'STUDENT',
      accountStatus: 'ACTIVE'
    });
    studentToken = generateToken({ id: student.id, email: student.email, role: student.role });

    // Get a sample course
    const courses = await courseService.getPublishedCourses();
    testCourse = courses[0];
  });

  await t.test('GET /api/admin/dashboard - Blocks student with 403 Forbidden', async () => {
    const res = await fetch(`${baseUrl}/api/admin/dashboard`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    assert.equal(res.status, 403);
    const data = await res.json();
    assert.match(data.error.message, /Administrator privileges required/);
  });

  await t.test('GET /api/admin/dashboard - Admin receives verified KPI metrics (200)', async () => {
    const res = await fetch(`${baseUrl}/api/admin/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.stats);
    assert.ok(data.stats.totalCourses !== undefined);
    assert.ok(data.stats.totalRevenue !== undefined);
    assert.ok(Array.isArray(data.stats.recentPurchases));
  });

  await t.test('GET /api/admin/users - Admin views registered users (passwords omitted)', async () => {
    const res = await fetch(`${baseUrl}/api/admin/users`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.users.length > 0);
    // Crucial security check: Password hashes must NEVER be exposed to admin view
    assert.equal(data.users[0].passwordHash, undefined);
  });

  await t.test('PATCH /api/admin/users/:id/status - Admin toggles user account status', async () => {
    const usersRes = await fetch(`${baseUrl}/api/admin/users`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const { users } = await usersRes.json();
    const targetUser = users[0];

    const patchRes = await fetch(`${baseUrl}/api/admin/users/${targetUser.id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(patchRes.status, 200);
    const data = await patchRes.json();
    assert.equal(data.success, true);
    assert.ok(data.user.accountStatus);
  });

  await t.test('GET /api/admin/purchases - Admin views verified purchase logs', async () => {
    const res = await fetch(`${baseUrl}/api/admin/purchases`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(Array.isArray(data.purchases));
    if (data.purchases.length > 0) {
      assert.ok(data.purchases[0].payment);
      assert.equal(data.purchases[0].payment.gateway, 'RAZORPAY');
    }
  });

  await t.test('POST /api/admin/courses/:courseId/modules - Admin adds a module', async () => {
    const res = await fetch(`${baseUrl}/api/admin/courses/${testCourse.id}/modules`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        title: 'Module 3: Production Deployment & Docker',
        description: 'Building multi-stage Dockerfiles and containerizing web services.',
        order: 3
      })
    });

    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.module.title, 'Module 3: Production Deployment & Docker');
  });

  await t.test('POST /api/admin/modules/:moduleId/lessons - Admin adds a lesson to module', async () => {
    const res = await fetch(`${baseUrl}/api/admin/modules/mod-1/lessons`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        title: 'CI/CD Pipeline Setup with GitHub Actions',
        description: 'Automated test execution and preview branch deployments.',
        duration: 800,
        isPreview: false,
        videoId: 'demo-cicd-video',
        videoProvider: 'BUNNY_STREAM',
        order: 4
      })
    });

    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.lesson.title, 'CI/CD Pipeline Setup with GitHub Actions');
  });
});

