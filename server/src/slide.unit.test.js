import test from 'node:test';
import assert from 'node:assert/strict';
import { slideService } from './services/slideService.js';
import { slideController, validateLinkUrl } from './controllers/slideController.js';
import { isCloudinaryConfigured, deleteImage } from './config/cloudinary.js';
import { ENV } from './config/env.js';

test('Homepage Slider - Service & Controller Unit Tests', async (t) => {
  t.beforeEach(() => {
    slideService.resetMemoryStore();
  });

  // ── Core Service Tests ────────────────────────────────────────────────────
  await t.test('1. slideService.getActiveSlides returns only active slides in order', async () => {
    const slides = await slideService.getActiveSlides();
    assert.ok(Array.isArray(slides));
    assert.ok(slides.length > 0);
    slides.forEach((s) => assert.equal(s.isActive, true));

    for (let i = 0; i < slides.length - 1; i++) {
      assert.ok(slides[i].order <= slides[i + 1].order);
    }
  });

  await t.test('2. slideService.createSlide adds a slide with auto-incremented order', async () => {
    const newSlide = await slideService.createSlide({
      imageUrl: 'https://images.unsplash.com/photo-sample.jpg',
      title: 'New AI Bootcamp',
      linkUrl: '/courses/ai',
      isActive: true
    });

    assert.ok(newSlide.id);
    assert.equal(newSlide.title, 'New AI Bootcamp');
    assert.equal(newSlide.linkUrl, '/courses/ai');
    assert.equal(newSlide.isActive, true);
    assert.ok(newSlide.order >= 2);
  });

  await t.test('3. slideService.updateSlide modifies title, link and status', async () => {
    const created = await slideService.createSlide({
      imageUrl: 'https://images.unsplash.com/sample.jpg',
      title: 'Initial Title',
      isActive: true
    });

    const updated = await slideService.updateSlide(created.id, {
      title: 'Updated Title',
      linkUrl: '/courses/new-link',
      isActive: false
    });

    assert.equal(updated.title, 'Updated Title');
    assert.equal(updated.linkUrl, '/courses/new-link');
    assert.equal(updated.isActive, false);

    // Verify it is excluded from getActiveSlides
    const active = await slideService.getActiveSlides();
    assert.equal(active.find((s) => s.id === created.id), undefined);
  });

  await t.test('4. slideService.toggleSlideStatus toggles active state', async () => {
    const created = await slideService.createSlide({
      imageUrl: 'https://images.unsplash.com/sample.jpg',
      isActive: true
    });

    const toggled1 = await slideService.toggleSlideStatus(created.id);
    assert.equal(toggled1.isActive, false);

    const toggled2 = await slideService.toggleSlideStatus(created.id);
    assert.equal(toggled2.isActive, true);
  });

  await t.test('5. slideService.reorderSlides reorders slides by given array of IDs', async () => {
    const all = await slideService.getAllSlides();
    assert.ok(all.length >= 2);

    const reversedIds = all.map((s) => s.id).reverse();
    const result = await slideService.reorderSlides(reversedIds);
    assert.equal(result.success, true);

    const reordered = await slideService.getAllSlides();
    assert.equal(reordered[0].id, reversedIds[0]);
    assert.equal(reordered[0].order, 1);
  });

  await t.test('6. slideService.deleteSlide removes slide successfully', async () => {
    const created = await slideService.createSlide({
      imageUrl: 'https://images.unsplash.com/to-delete.jpg',
      title: 'To Delete'
    });

    const delRes = await slideService.deleteSlide(created.id);
    assert.equal(delRes.success, true);

    const all = await slideService.getAllSlides();
    assert.equal(all.find((s) => s.id === created.id), undefined);
  });

  // ── Controller & Validation Tests ─────────────────────────────────────────
  await t.test('7. slideController.getActiveSlides returns HTTP 200 envelope', async () => {
    let responseStatus;
    let responseData;

    const mockRes = {
      status(code) {
        responseStatus = code;
        return this;
      },
      json(data) {
        responseData = data;
        return this;
      }
    };

    await slideController.getActiveSlides({}, mockRes, (err) => { throw err; });

    assert.equal(responseStatus, 200);
    assert.equal(responseData.success, true);
    assert.ok(Array.isArray(responseData.slides));
  });

  await t.test('8. slideController.createSlide rejects empty image', async () => {
    let responseStatus;
    let responseData;

    const mockReq = { body: { title: 'No Image' } };
    const mockRes = {
      status(code) {
        responseStatus = code;
        return this;
      },
      json(data) {
        responseData = data;
        return this;
      }
    };

    await slideController.createSlide(mockReq, mockRes, (err) => { throw err; });

    assert.equal(responseStatus, 400);
    assert.equal(responseData.success, false);
    assert.ok(responseData.error.message.includes('image'));
  });

  await t.test('9. uploadSlideImage middleware is initialized as function', async () => {
    const { uploadSlideImage } = await import('./middlewares/uploadMiddleware.js');
    const middleware = uploadSlideImage('image');
    assert.equal(typeof middleware, 'function');
  });

  await t.test('10. deleteImage handles null or empty publicId gracefully', async () => {
    const res = await deleteImage(null);
    assert.equal(res.success, true);
  });

  // ── Fix 1: URL Security Validation Tests ───────────────────────────────────
  await t.test('11. validateLinkUrl enforces strict URL security rules', () => {
    // Valid relative internal paths
    assert.equal(validateLinkUrl('/courses').isValid, true);
    assert.equal(validateLinkUrl('/courses/web-dev').isValid, true);
    assert.equal(validateLinkUrl('/about#team').isValid, true);

    // Valid external http and https URLs
    assert.equal(validateLinkUrl('https://growfinty.com/special').isValid, true);
    assert.equal(validateLinkUrl('http://example.com/demo').isValid, true);

    // Optional null / empty string
    assert.equal(validateLinkUrl(null).isValid, true);
    assert.equal(validateLinkUrl('').isValid, true);
    assert.equal(validateLinkUrl('   ').isValid, true);

    // REJECT: protocol-relative URLs (e.g. //attacker.com)
    assert.equal(validateLinkUrl('//attacker.com').isValid, false);
    assert.equal(validateLinkUrl('//attacker.com/malicious').isValid, false);

    // REJECT: dangerous schemes (XSS vectors)
    assert.equal(validateLinkUrl('javascript:alert(1)').isValid, false);
    assert.equal(validateLinkUrl('data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==').isValid, false);
    assert.equal(validateLinkUrl('vbscript:msgbox(1)').isValid, false);
    assert.equal(validateLinkUrl('ftp://files.example.com').isValid, false);
  });

  await t.test('12. slideController.createSlide rejects dangerous linkUrl with 400', async () => {
    let responseStatus;
    let responseData;

    const mockReq = {
      body: {
        imageUrl: 'https://images.unsplash.com/photo.jpg',
        title: 'Safe Title',
        linkUrl: 'javascript:stealCookies()'
      }
    };
    const mockRes = {
      status(code) {
        responseStatus = code;
        return this;
      },
      json(data) {
        responseData = data;
        return this;
      }
    };

    await slideController.createSlide(mockReq, mockRes, (err) => { throw err; });

    assert.equal(responseStatus, 400);
    assert.equal(responseData.success, false);
    assert.ok(responseData.error.message.includes('Only relative internal paths or http/https URLs are permitted'));
  });

  // ── Fix 2: Production Database Write Guard Test ───────────────────────────
  await t.test('13. slideService rejects write operations in production if database is unavailable', async () => {
    const originalEnv = ENV.NODE_ENV;
    ENV.NODE_ENV = 'production';

    try {
      // In this test environment, PostgreSQL hero_slides table is not reachable,
      // so checkDatabaseAvailability returns false. In production, write operations must reject.
      await assert.rejects(
        async () => {
          await slideService.createSlide({
            imageUrl: 'https://images.unsplash.com/photo.jpg',
            title: 'Should Fail In Production Without DB'
          });
        },
        (err) => {
          assert.equal(err.statusCode, 503);
          assert.ok(err.message.includes('Slide modifications are not permitted in production without an active database'));
          return true;
        }
      );
    } finally {
      ENV.NODE_ENV = originalEnv;
    }
  });

  // ── Fix 3: Input Validation Tests (Title Length & Reorder Array) ──────────
  await t.test('14. slideController.createSlide rejects title exceeding 150 characters with 400', async () => {
    let responseStatus;
    let responseData;

    const mockReq = {
      body: {
        imageUrl: 'https://images.unsplash.com/photo.jpg',
        title: 'A'.repeat(151)
      }
    };
    const mockRes = {
      status(code) {
        responseStatus = code;
        return this;
      },
      json(data) {
        responseData = data;
        return this;
      }
    };

    await slideController.createSlide(mockReq, mockRes, (err) => { throw err; });

    assert.equal(responseStatus, 400);
    assert.equal(responseData.success, false);
    assert.ok(responseData.error.message.includes('150 characters'));
  });

  await t.test('15. slideController.reorderSlides rejects empty or non-array slideIds with 400', async () => {
    let responseStatus;
    let responseData;

    const mockRes = {
      status(code) {
        responseStatus = code;
        return this;
      },
      json(data) {
        responseData = data;
        return this;
      }
    };

    // Case A: empty array
    await slideController.reorderSlides({ body: { slideIds: [] } }, mockRes, (err) => { throw err; });
    assert.equal(responseStatus, 400);
    assert.equal(responseData.success, false);
    assert.ok(responseData.error.message.includes('non-empty'));

    // Case B: array with non-strings
    await slideController.reorderSlides({ body: { slideIds: [123, null] } }, mockRes, (err) => { throw err; });
    assert.equal(responseStatus, 400);
    assert.equal(responseData.success, false);
    assert.ok(responseData.error.message.includes('valid non-empty string IDs'));
  });
});
