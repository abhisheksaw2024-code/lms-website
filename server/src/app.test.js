import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';

test('Grofinity API - Core Endpoints', async (t) => {
  const app = createApp();
  let server;
  let baseUrl;

  // Start temporary server for testing
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  t.after(() => {
    server.close();
  });

  await t.test('GET /api/health returns 200 and healthy status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.success, true);
    assert.match(data.message, /healthy and operational/);
    assert.ok(data.timestamp);
    assert.ok(data.uptime);
  });

  await t.test('GET /api/unknown-endpoint returns 404', async () => {
    const res = await fetch(`${baseUrl}/api/unknown-endpoint`);
    assert.equal(res.status, 404);

    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error.message, /Endpoint \/api\/unknown-endpoint not found/);
  });
});

