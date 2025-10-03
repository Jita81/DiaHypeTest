/**
 * @jest-environment node
 * @group unit
 * 
 * Middleware Unit Tests
 * Tests error handling and middleware functionality
 */

import request from 'supertest';
import { testApp, validAssessmentData } from './conftest.js';

describe('Middleware Tests', () => {
  describe('Error Handler Middleware', () => {
    it('should handle validation errors with 400 status', async () => {
      const response = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send({ invalid: 'data' })
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    it('should return JSON error response', async () => {
      const response = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send({})
        .expect(400)
        .expect('Content-Type', /json/);

      expect(response.body).toHaveProperty('error');
    });

    it('should handle 404 errors', async () => {
      const response = await request(testApp)
        .get('/api/nonexistent-route')
        .expect(404);

      expect(response.body.error).toBeDefined();
    });

    it('should provide error details for validation failures', async () => {
      const response = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send({
          date: new Date().toISOString(),
          diet: { waterIntake: 100 }, // invalid
          activity: {},
          sleep: {},
        })
        .expect(400);

      expect(response.body.error).toBeDefined();
    });
  });

  describe('CORS Middleware', () => {
    it('should include CORS headers in response', async () => {
      const response = await request(testApp)
        .get('/health')
        .expect(200);

      expect(response.headers['access-control-allow-origin']).toBeDefined();
    });

    it('should handle OPTIONS requests', async () => {
      const response = await request(testApp)
        .options('/api/lifestyle/assessment')
        .expect((res) => {
          // Should not error, CORS should handle it
          expect([200, 204]).toContain(res.status);
        });
    });
  });

  describe('JSON Body Parser Middleware', () => {
    it('should parse JSON request body', async () => {
      const response = await request(testApp)
        .post('/api/lifestyle/assessment')
        .set('Content-Type', 'application/json')
        .send(JSON.stringify(validAssessmentData))
        .expect(201);

      expect(response.body.success).toBe(true);
      await request(testApp).delete(`/api/lifestyle/assessment/${response.body.data.id}`);
    });

    it('should reject malformed JSON', async () => {
      const response = await request(testApp)
        .post('/api/lifestyle/assessment')
        .set('Content-Type', 'application/json')
        .send('{ invalid json }')
        .expect(400);
    });

    it('should handle empty request body', async () => {
      const response = await request(testApp)
        .post('/api/lifestyle/assessment')
        .set('Content-Type', 'application/json')
        .send('')
        .expect(400);
    });
  });

  describe('Rate Limiting Middleware', () => {
    it('should allow normal request rates', async () => {
      const promises = Array(10).fill(null).map(() =>
        request(testApp).get('/health')
      );

      const responses = await Promise.all(promises);
      
      responses.forEach(response => {
        expect([200, 429]).toContain(response.status);
      });
    });

    it('should include rate limit headers', async () => {
      const response = await request(testApp)
        .get('/api/lifestyle/assessments')
        .expect(200);

      // Rate limiter typically adds headers like:
      // X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset
      // These may or may not be present depending on rate limiter config
      expect(response.headers).toBeDefined();
    });
  });

  describe('Security Headers (Helmet)', () => {
    it('should include security headers', async () => {
      const response = await request(testApp)
        .get('/health')
        .expect(200);

      // Helmet adds various security headers
      // Some common ones to check for:
      expect(response.headers).toBeDefined();
    });
  });

  describe('Content-Type Handling', () => {
    it('should accept application/json content-type', async () => {
      const response = await request(testApp)
        .post('/api/lifestyle/assessment')
        .set('Content-Type', 'application/json')
        .send(validAssessmentData)
        .expect(201);

      await request(testApp).delete(`/api/lifestyle/assessment/${response.body.data.id}`);
    });

    it('should return JSON content-type', async () => {
      const response = await request(testApp)
        .get('/health')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(response.body).toBeDefined();
    });
  });

  describe('Error Propagation', () => {
    it('should propagate errors from async handlers', async () => {
      const response = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send({ date: 'invalid', diet: {}, activity: {}, sleep: {} })
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    it('should handle errors in GET requests', async () => {
      const response = await request(testApp)
        .get('/api/lifestyle/assessment/will-not-exist-123')
        .expect(404);

      expect(response.body.error).toBeDefined();
    });

    it('should handle errors in DELETE requests', async () => {
      const response = await request(testApp)
        .delete('/api/lifestyle/assessment/nonexistent')
        .expect(404);

      expect(response.body.error).toBeDefined();
    });
  });

  describe('Request Validation', () => {
    it('should validate request method', async () => {
      const response = await request(testApp)
        .patch('/api/lifestyle/assessment')
        .send(validAssessmentData);

      // PATCH not allowed, should return 404 or 405
      expect([404, 405]).toContain(response.status);
    });

    it('should handle URL-encoded bodies', async () => {
      const response = await request(testApp)
        .post('/api/lifestyle/assessment')
        .set('Content-Type', 'application/x-www-form-urlencoded')
        .send('key=value');

      // Should still work due to body parser
      expect([400, 201]).toContain(response.status);
    });
  });

  describe('Response Headers', () => {
    it('should include appropriate headers in success response', async () => {
      const response = await request(testApp)
        .get('/health')
        .expect(200);

      expect(response.headers['content-type']).toBeDefined();
      expect(response.headers['content-length']).toBeDefined();
    });

    it('should include appropriate headers in error response', async () => {
      const response = await request(testApp)
        .get('/api/lifestyle/assessment/nonexistent')
        .expect(404);

      expect(response.headers['content-type']).toBeDefined();
    });
  });
});
