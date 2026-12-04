import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';
import { userService } from './services/userService.js';
import { generateToken, hashPassword } from './utils/auth.js';

test('Grofinity API - Video Hosting & Secure Streaming Suite', async (t) => {
  const app = createApp();
  let server;
  let baseUrl;
  let adminToken;
  let studentToken;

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

  t.before(async () => {
    // Clean up any leftover test users from previous runs (live DB is shared)
    await userService.deleteByEmail('video-admin@grofinity.com');
    await userService.deleteByEmail('unenrolled@example.com');

    // Admin user
    const adminPass = await hashPassword('AdminPass123!');
    const admin = await userService.create({
      name: 'Video Admin',
      email: 'video-admin@grofinity.com',
      passwordHash: adminPass,
      role: 'ADMIN',
      accountStatus: 'ACTIVE'
    });
    adminToken = generateToken({ id: admin.id, email: admin.email, role: admin.role });

    // Regular student (not purchased)
    const studentPass = await hashPassword('StudentPass123!');
    const student = await userService.create({
      name: 'Unenrolled Student',
      email: 'unenrolled@example.com',
      passwordHash: studentPass,
      role: 'STUDENT',
      accountStatus: 'ACTIVE'
    });
    studentToken = generateToken({ id: student.id, email: student.email, role: student.role });
  });

  await t.test('POST /api/admin/videos/upload-authorisation - Admin obtains direct upload ticket', async () => {
    const res = await fetch(`${baseUrl}/api/admin/videos/upload-authorisation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        title: 'Mastering Docker Containers',
        moduleId: 'mod-1'
      })
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.authorization.uploadUrl);
    assert.ok(data.authorization.instructions);
    assert.equal(data.authorization.provider, 'VIMEO');
  });

  await t.test('POST /api/admin/videos/upload-authorisation - Student is blocked (403)', async () => {
    const res = await fetch(`${baseUrl}/api/admin/videos/upload-authorisation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        title: 'Hacked Video',
        moduleId: 'mod-1'
      })
    });

    assert.equal(res.status, 403);
    const data = await res.json();
    assert.match(data.error.message, /Administrator privileges required/);
  });

  await t.test('GET /api/student/lessons/:id/playback - Guest visitor can stream Free Preview lesson', async () => {
    // Lesson 1 is marked isPreview: true in initial seed
    const res = await fetch(`${baseUrl}/api/student/lessons/les-1/playback`);
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.playback.isPreview, true);
    assert.equal(data.playback.videoProvider, 'VIMEO');
    assert.equal(typeof data.playback.hasVideo, 'boolean');
  });

  await t.test('GET /api/student/lessons/:id/playback - Non-enrolled student is blocked from paid lesson (403)', async () => {
    // Lesson 3 is marked isPreview: false in initial seed
    const res = await fetch(`${baseUrl}/api/student/lessons/les-3/playback`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });

    assert.equal(res.status, 403);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error.message, /purchase the course/);
  });

  await t.test('GET /api/student/lessons/:id/playback - Administrator can preview paid lessons (200)', async () => {
    const res = await fetch(`${baseUrl}/api/student/lessons/les-3/playback`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.playback.videoProvider, 'VIMEO');
    assert.equal(data.playback.lessonId, 'les-3');
  });
});

