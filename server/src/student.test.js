import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';
import { userService } from './services/userService.js';
import { courseService } from './services/courseService.js';
import { generateToken, hashPassword } from './utils/auth.js';

test('Grofinity API - Student Dashboard & Learning Interface Suite', async (t) => {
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
  });

  t.before(async () => {
    // Clean up any leftover test users from previous runs (live DB is shared)
    await userService.deleteByEmail('rohan-student@example.com');

    const studentPass = await hashPassword('Student123!');
    const student = await userService.create({
      name: 'Rohan Sharma',
      email: 'rohan-student@example.com',
      passwordHash: studentPass,
      role: 'STUDENT',
      accountStatus: 'ACTIVE'
    });
    studentToken = generateToken({ id: student.id, email: student.email, role: student.role });

    const courses = await courseService.getPublishedCourses();
    testCourse = courses[0];
  });

  await t.test('GET /api/student/my-courses - Student views purchased courses with progress', async () => {
    const res = await fetch(`${baseUrl}/api/student/my-courses`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(Array.isArray(data.courses));
    assert.ok(data.courses[0].course.title);
    assert.ok(data.courses[0].course.progressPercent !== undefined);
  });

  await t.test('GET /api/student/courses/:courseId - Access course learning room', async () => {
    const res = await fetch(`${baseUrl}/api/student/courses/${testCourse.id}`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.course.id, testCourse.id);
    assert.ok(Array.isArray(data.completedLessonIds));
  });

  await t.test('POST /api/student/lessons/:lessonId/progress - Mark lesson as completed', async () => {
    const res = await fetch(`${baseUrl}/api/student/lessons/les-1/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({ completed: true })
    });
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.progress.completed, true);
    assert.equal(data.progress.lessonId, 'les-1');
  });

  await t.test('GET /api/student/profile - View profile details', async () => {
    const res = await fetch(`${baseUrl}/api/student/profile`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.user.email, 'rohan-student@example.com');
  });

  await t.test('PUT /api/student/profile - Update student name', async () => {
    const res = await fetch(`${baseUrl}/api/student/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({ name: 'Rohan S. Sharma' })
    });
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.user.name, 'Rohan S. Sharma');
  });

  await t.test('Unauthenticated access is blocked (401)', async () => {
    const res = await fetch(`${baseUrl}/api/student/my-courses`);
    assert.equal(res.status, 401);
  });
});

