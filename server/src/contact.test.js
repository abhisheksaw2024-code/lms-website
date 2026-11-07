import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';
import { contactController } from './controllers/contactController.js';
import { emailService } from './services/emailService.js';

test('Grofinity API - Contact Form & Email Service Suite', async (t) => {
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
    contactController.clearRateLimits();
  });

  t.beforeEach(() => {
    contactController.clearRateLimits();
  });

  await t.test('POST /api/contact - Successfully accepts valid inquiry', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jordan Lee',
        email: 'jordan@example.com',
        subject: 'Inquiry about curriculum syllabus',
        message: 'Hello, I would like to know if the DevOps course includes Kubernetes production setups.'
      })
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.match(data.message, /sent successfully|received/);
  });

  await t.test('POST /api/contact - Rejects missing required fields', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: '',
        email: 'jordan@example.com',
        subject: 'Test',
        message: 'Too short'
      })
    });

    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.ok(data.error?.message);
  });

  await t.test('POST /api/contact - Rejects invalid email format', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jordan Lee',
        email: 'not-an-email',
        subject: 'Valid subject line here',
        message: 'This is a long enough message to pass length validation.'
      })
    });

    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error.message, /valid email/i);
  });

  await t.test('POST /api/contact - Rejects message shorter than 15 characters', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jordan Lee',
        email: 'jordan@example.com',
        subject: 'Valid subject',
        message: 'Short msg'
      })
    });

    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error.message, /15 characters/i);
  });

  await t.test('POST /api/contact - Silently swallows bot submissions via honeypot', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bot Spammer',
        email: 'spammer@bot.com',
        subject: 'Buy cheap watches and luxury replicas',
        message: 'Visit our spam website now to get 90% discount on watches!',
        website: 'http://spam-link-here.com' // Honeypot filled!
      })
    });

    // Returns 200 without sending anything
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
  });

  await t.test('POST /api/contact - Rejects link flooding (more than 4 URLs)', async () => {
    const res = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Link Spammer',
        email: 'spammer@links.com',
        subject: 'Promotional Links Spamming',
        message: 'Check https://site1.com and https://site2.com and https://site3.com and https://site4.com and https://site5.com'
      })
    });

    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.match(data.error.message, /too many links/i);
  });

  await t.test('emailService - Reports configuration status based on RESEND_API_KEY', () => {
    const isConfigured = emailService.isConfigured();
    assert.equal(typeof isConfigured, 'boolean');
  });
});

