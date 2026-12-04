import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';
import { courseService } from './services/courseService.js';
import { userService } from './services/userService.js';
import { generateToken, hashPassword } from './utils/auth.js';

test('Grofinity API - Course Catalog & Management Suite', async (t) => {
  const app = createApp();
  let server;
  let baseUrl;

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

  // Clean up test-fixture emails before the suite runs (live DB is shared across runs)
  t.before(async () => {
    await userService.deleteByEmail('student-course@example.com');
    await userService.deleteByEmail('admin-course@example.com');
  });

  t.beforeEach(() => {
    courseService.resetMemoryStore();
    userService.clearMemoryStore();
  });

  await t.test('GET /api/courses - Returns published courses list', async () => {
    const res = await fetch(`${baseUrl}/api/courses`);
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.count >= 1);
    assert.ok(Array.isArray(data.courses));
    assert.equal(data.courses[0].status, 'PUBLISHED');
  });

  await t.test('GET /api/courses?search=Python - Filters courses by keyword', async () => {
    const res = await fetch(`${baseUrl}/api/courses?search=Python`);
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.courses.every(c => c.title.includes('Python') || c.description.includes('Python')));
  });

  await t.test('GET /api/courses?category=Cloud%20%26%20DevOps - Filters by category', async () => {
    const res = await fetch(`${baseUrl}/api/courses?category=Cloud%20%26%20DevOps`);
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.courses.every(c => c.category === 'Cloud & DevOps'));
  });

  await t.test('GET /api/courses/:slug - Returns individual course with syllabus', async () => {
    const res = await fetch(`${baseUrl}/api/courses/fullstack-web-development-bootcamp`);
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.course.slug, 'fullstack-web-development-bootcamp');
    assert.ok(data.course.modules.length > 0);

    // Verify first lesson is free preview (videoId property is not redacted)
    const firstLesson = data.course.modules[0].lessons[0];
    assert.equal(firstLesson.isPreview, true);
    assert.notEqual(firstLesson.videoId, undefined); // preview lesson video field is accessible

    // Verify non-preview lesson videoId is redacted for public visitors
    const thirdLesson = data.course.modules[0].lessons[2];
    assert.equal(thirdLesson.isPreview, false);
    assert.equal(thirdLesson.videoId, undefined); // non-preview video ID is protected
  });

  await t.test('GET /api/courses/non-existent-course-slug - Returns 404', async () => {
    const res = await fetch(`${baseUrl}/api/courses/non-existent-course-slug`);
    assert.equal(res.status, 404);

    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error.message, /not found/);
  });

  await t.test('POST /api/courses - Rejects unauthorized student creation (403)', async () => {
    // Student token
    const passwordHash = await hashPassword('StudentPass123!');
    const student = await userService.create({
      name: 'Test Student',
      email: 'student-course@example.com',
      passwordHash,
      role: 'STUDENT',
      accountStatus: 'ACTIVE'
    });
    const token = generateToken({ id: student.id, email: student.email, role: student.role });

    const res = await fetch(`${baseUrl}/api/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        title: 'Unauthorized Course',
        description: 'Should fail',
        price: 1999,
        category: 'Web Development'
      })
    });

    assert.equal(res.status, 403);
  });

  await t.test('POST /api/courses - Admin successfully creates a new course (201)', async () => {
    // Admin token
    const passwordHash = await hashPassword('AdminPass123!');
    const admin = await userService.create({
      name: 'System Admin',
      email: 'admin-course@example.com',
      passwordHash,
      role: 'ADMIN',
      accountStatus: 'ACTIVE'
    });
    const adminToken = generateToken({ id: admin.id, email: admin.email, role: admin.role });

    const res = await fetch(`${baseUrl}/api/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        title: 'Advanced System Design Masterclass',
        description: 'Master high-throughput distributed systems, event-driven architectures, and caching.',
        price: 5999,
        discountedPrice: 3499,
        category: 'System Design',
        duration: '25 Hours',
        status: 'PUBLISHED'
      })
    });

    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.course.title, 'Advanced System Design Masterclass');
    assert.equal(data.course.slug, 'advanced-system-design-masterclass');
  });
});
