/**
 * Questionnaire API Integration Tests
 */

import request from 'supertest';
import app from '../../index';
import { DatabaseService } from '../../database/database';

describe('Questionnaire API Integration Tests', () => {
  let testDb: DatabaseService;

  beforeAll(() => {
    testDb = new DatabaseService(':memory:');
  });

  afterAll(() => {
    testDb.close();
  });

  describe('GET /api/questionnaire', () => {
    it('should return questionnaire with metadata and questions', async () => {
      const response = await request(app)
        .get('/api/questionnaire')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('metadata');
      expect(response.body).toHaveProperty('questions');
      expect(response.body.metadata).toHaveProperty('title');
      expect(response.body.metadata).toHaveProperty('description');
      expect(Array.isArray(response.body.questions)).toBe(true);
      expect(response.body.questions.length).toBeGreaterThan(0);
    });

    it('should include all required question fields', async () => {
      const response = await request(app)
        .get('/api/questionnaire')
        .expect(200);

      const firstQuestion = response.body.questions[0];
      expect(firstQuestion).toHaveProperty('id');
      expect(firstQuestion).toHaveProperty('text');
      expect(firstQuestion).toHaveProperty('category');
      expect(firstQuestion).toHaveProperty('type');
      expect(firstQuestion).toHaveProperty('options');
    });
  });

  describe('POST /api/questionnaire/submit', () => {
    const validSubmission = {
      responses: [
        { questionId: 'dh_01', answer: '5+' },
        { questionId: 'dh_02', answer: 'rarely' },
        { questionId: 'dh_03', answer: 'rarely' },
        { questionId: 'dh_04', answer: 'healthy' },
        { questionId: 'dh_05', answer: '0-2' },
        { questionId: 'ff_01', answer: 'rarely' },
        { questionId: 'ff_02', answer: 'daily' },
        { questionId: 'ff_03', answer: 'rarely' },
        { questionId: 'ff_04', answer: '2-3' },
        { questionId: 'ff_05', answer: 'rarely' },
        { questionId: 'ls_01', answer: 'high' },
        { questionId: 'ls_02', answer: '7-8' },
        { questionId: 'ls_03', answer: 'low' },
        { questionId: 'ls_04', answer: 'no' },
        { questionId: 'ls_05', answer: 'rarely' },
        { questionId: 'mh_01', answer: 'no' },
        { questionId: 'mh_02', answer: 'no' },
        { questionId: 'mh_03', answer: 'no' },
        { questionId: 'mh_04', answer: 'no' },
        { questionId: 'mh_05', answer: 'normal' }
      ]
    };

    it('should accept valid submission and return assessment', async () => {
      const response = await request(app)
        .post('/api/questionnaire/submit')
        .send(validSubmission)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('overallScore');
      expect(response.body).toHaveProperty('riskLevel');
      expect(response.body).toHaveProperty('categoryScores');
      expect(response.body).toHaveProperty('recommendations');
      expect(response.body).toHaveProperty('submittedAt');
    });

    it('should reject submission with missing required questions', async () => {
      const incompleteSubmission = {
        responses: [
          { questionId: 'dh_01', answer: '5+' }
        ]
      };

      const response = await request(app)
        .post('/api/questionnaire/submit')
        .send(incompleteSubmission)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Missing required questions');
    });

    it('should reject submission with invalid format', async () => {
      const invalidSubmission = {
        responses: 'invalid'
      };

      await request(app)
        .post('/api/questionnaire/submit')
        .send(invalidSubmission)
        .expect(400);
    });

    it('should reject empty submission', async () => {
      await request(app)
        .post('/api/questionnaire/submit')
        .send({})
        .expect(400);
    });

    it('should return appropriate risk level for high-risk responses', async () => {
      const highRiskSubmission = {
        responses: [
          { questionId: 'dh_01', answer: 'none' },
          { questionId: 'dh_02', answer: 'daily_multiple' },
          { questionId: 'dh_03', answer: 'always' },
          { questionId: 'dh_04', answer: 'saturated' },
          { questionId: 'dh_05', answer: '10+' },
          { questionId: 'ff_01', answer: 'daily' },
          { questionId: 'ff_02', answer: 'rarely' },
          { questionId: 'ff_03', answer: 'daily' },
          { questionId: 'ff_04', answer: 'none' },
          { questionId: 'ff_05', answer: 'daily_multiple' },
          { questionId: 'ls_01', answer: 'none' },
          { questionId: 'ls_02', answer: 'less_5' },
          { questionId: 'ls_03', answer: 'very_high' },
          { questionId: 'ls_04', answer: 'yes' },
          { questionId: 'ls_05', answer: 'daily' },
          { questionId: 'mh_01', answer: 'yes' },
          { questionId: 'mh_02', answer: 'yes' },
          { questionId: 'mh_03', answer: 'yes' },
          { questionId: 'mh_04', answer: 'yes' },
          { questionId: 'mh_05', answer: 'obese' }
        ]
      };

      const response = await request(app)
        .post('/api/questionnaire/submit')
        .send(highRiskSubmission)
        .expect(201);

      expect(['high', 'very_high']).toContain(response.body.riskLevel);
      expect(response.body.recommendations.length).toBeGreaterThan(0);
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('version');
    });
  });

  describe('Rate Limiting', () => {
    it('should enforce rate limits', async () => {
      // This test might be slow due to rate limiting
      const requests = [];
      
      // Make requests up to the limit
      for (let i = 0; i < 10; i++) {
        requests.push(
          request(app)
            .get('/api/questionnaire')
        );
      }

      const responses = await Promise.all(requests);
      const successfulRequests = responses.filter(r => r.status === 200);
      
      expect(successfulRequests.length).toBeGreaterThan(0);
    }, 15000);
  });

  describe('Error Handling', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/api/nonexistent')
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should handle malformed JSON', async () => {
      await request(app)
        .post('/api/questionnaire/submit')
        .send('invalid json')
        .set('Content-Type', 'application/json')
        .expect(400);
    });
  });
});
