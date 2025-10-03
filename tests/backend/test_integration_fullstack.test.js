/**
 * @jest-environment node
 * @group integration
 * 
 * Full Stack Integration Tests
 * Tests complete flows from API to business logic
 */

import request from 'supertest';
import {
  testApp,
  validAssessmentData,
  excellentAssessmentData,
  createMultipleAssessments,
  generateUUID,
} from './conftest.js';

describe('Full Stack Integration Tests', () => {
  describe('Complete Assessment Flow', () => {
    it('should complete full assessment creation and retrieval flow', async () => {
      // Step 1: Create assessment
      const createResponse = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(validAssessmentData)
        .expect(201);

      const assessmentId = createResponse.body.data.id;
      expect(assessmentId).toBeDefined();

      // Step 2: Retrieve assessment
      const getResponse = await request(testApp)
        .get(`/api/lifestyle/assessment/${assessmentId}`)
        .expect(200);

      expect(getResponse.body.data.id).toBe(assessmentId);
      expect(getResponse.body.data.scores).toBeDefined();
      expect(getResponse.body.data.recommendations).toBeDefined();

      // Step 3: Verify assessment appears in list
      const listResponse = await request(testApp)
        .get('/api/lifestyle/assessments')
        .expect(200);

      const foundAssessment = listResponse.body.data.find(a => a.id === assessmentId);
      expect(foundAssessment).toBeDefined();

      // Step 4: Delete assessment
      await request(testApp)
        .delete(`/api/lifestyle/assessment/${assessmentId}`)
        .expect(200);

      // Step 5: Verify deletion
      await request(testApp)
        .get(`/api/lifestyle/assessment/${assessmentId}`)
        .expect(404);
    });

    it('should maintain data integrity throughout lifecycle', async () => {
      const testData = {
        ...validAssessmentData,
        userId: generateUUID(),
        diet: {
          ...validAssessmentData.diet,
          notes: 'Integration test notes',
        },
      };

      // Create
      const createResponse = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(testData)
        .expect(201);

      const assessmentId = createResponse.body.data.id;

      // Retrieve and verify data integrity
      const getResponse = await request(testApp)
        .get(`/api/lifestyle/assessment/${assessmentId}`)
        .expect(200);

      expect(getResponse.body.data.userId).toBe(testData.userId);
      expect(getResponse.body.data.diet.waterIntake).toBe(testData.diet.waterIntake);
      expect(getResponse.body.data.diet.notes).toBe(testData.diet.notes);
      expect(getResponse.body.data.activity.exerciseDuration).toBe(testData.activity.exerciseDuration);
      expect(getResponse.body.data.sleep.duration).toBe(testData.sleep.duration);

      // Cleanup
      await request(testApp).delete(`/api/lifestyle/assessment/${assessmentId}`);
    });
  });

  describe('Multiple Assessments Flow', () => {
    let userId;
    let assessmentIds = [];

    beforeAll(async () => {
      userId = generateUUID();
      const assessments = createMultipleAssessments(5, userId);

      for (const assessment of assessments) {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(assessment);
        assessmentIds.push(response.body.data.id);
      }
    });

    afterAll(async () => {
      for (const id of assessmentIds) {
        await request(testApp).delete(`/api/lifestyle/assessment/${id}`);
      }
    });

    it('should retrieve all user assessments', async () => {
      const response = await request(testApp)
        .get(`/api/lifestyle/assessments?userId=${userId}`)
        .expect(200);

      expect(response.body.data.length).toBeGreaterThanOrEqual(5);
      expect(response.body.data.every(a => a.userId === userId)).toBe(true);
    });

    it('should provide trends for user over time', async () => {
      const response = await request(testApp)
        .get(`/api/lifestyle/trends?userId=${userId}`)
        .expect(200);

      expect(response.body.data.dates.length).toBeGreaterThanOrEqual(5);
      expect(response.body.data.overallScores.length).toBeGreaterThanOrEqual(5);
      expect(response.body.data.averages).toBeDefined();
      expect(response.body.data.averages.overall).toBeGreaterThan(0);
    });

    it('should filter assessments by date range', async () => {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 3);

      const response = await request(testApp)
        .get(`/api/lifestyle/assessments?userId=${userId}&startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`)
        .expect(200);

      response.body.data.forEach(assessment => {
        const assessmentDate = new Date(assessment.date);
        expect(assessmentDate >= startDate).toBe(true);
        expect(assessmentDate <= endDate).toBe(true);
      });
    });

    it('should respect limit parameter', async () => {
      const limit = 2;
      const response = await request(testApp)
        .get(`/api/lifestyle/assessments?userId=${userId}&limit=${limit}`)
        .expect(200);

      expect(response.body.data.length).toBeLessThanOrEqual(limit);
    });
  });

  describe('Score and Recommendation Consistency', () => {
    it('should generate consistent scores for identical inputs', async () => {
      const response1 = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(validAssessmentData)
        .expect(201);

      const response2 = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(validAssessmentData)
        .expect(201);

      expect(response1.body.data.scores).toEqual(response2.body.data.scores);
      expect(response1.body.data.recommendations).toEqual(response2.body.data.recommendations);

      // Cleanup
      await request(testApp).delete(`/api/lifestyle/assessment/${response1.body.data.id}`);
      await request(testApp).delete(`/api/lifestyle/assessment/${response2.body.data.id}`);
    });

    it('should generate different scores for different inputs', async () => {
      const response1 = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(validAssessmentData)
        .expect(201);

      const response2 = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(excellentAssessmentData)
        .expect(201);

      expect(response1.body.data.scores.overall).not.toEqual(response2.body.data.scores.overall);
      expect(response2.body.data.scores.overall).toBeGreaterThan(response1.body.data.scores.overall);

      // Cleanup
      await request(testApp).delete(`/api/lifestyle/assessment/${response1.body.data.id}`);
      await request(testApp).delete(`/api/lifestyle/assessment/${response2.body.data.id}`);
    });

    it('should generate more recommendations for poor habits', async () => {
      const poorHabits = {
        date: new Date().toISOString(),
        diet: {
          waterIntake: 0.5,
          fruits: 0,
          vegetables: 0,
          proteins: 1,
          grains: 2,
          dairy: 0,
          sugaryDrinks: 5,
          fastFood: 3,
        },
        activity: {
          exerciseDuration: 0,
          steps: 1000,
        },
        sleep: {
          duration: 4,
          quality: 'poor',
        },
      };

      const goodHabits = {
        ...validAssessmentData,
        diet: {
          waterIntake: 3,
          fruits: 4,
          vegetables: 5,
          proteins: 3,
          grains: 3,
          dairy: 2,
          sugaryDrinks: 0,
          fastFood: 0,
        },
      };

      const poorResponse = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(poorHabits)
        .expect(201);

      const goodResponse = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(goodHabits)
        .expect(201);

      const poorRecsCount = 
        poorResponse.body.data.recommendations.diet.length +
        poorResponse.body.data.recommendations.activity.length +
        poorResponse.body.data.recommendations.sleep.length;

      const goodRecsCount = 
        goodResponse.body.data.recommendations.diet.length +
        goodResponse.body.data.recommendations.activity.length +
        goodResponse.body.data.recommendations.sleep.length;

      expect(poorRecsCount).toBeGreaterThan(goodRecsCount);

      // Cleanup
      await request(testApp).delete(`/api/lifestyle/assessment/${poorResponse.body.data.id}`);
      await request(testApp).delete(`/api/lifestyle/assessment/${goodResponse.body.data.id}`);
    });
  });

  describe('Concurrent Operations', () => {
    it('should handle multiple simultaneous creations', async () => {
      const promises = Array(5).fill(null).map(() =>
        request(testApp)
          .post('/api/lifestyle/assessment')
          .send(validAssessmentData)
      );

      const responses = await Promise.all(promises);

      responses.forEach(response => {
        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
      });

      // All should have unique IDs
      const ids = responses.map(r => r.body.data.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(5);

      // Cleanup
      for (const id of ids) {
        await request(testApp).delete(`/api/lifestyle/assessment/${id}`);
      }
    });

    it('should handle simultaneous read operations', async () => {
      // Create an assessment first
      const createResponse = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(validAssessmentData);

      const assessmentId = createResponse.body.data.id;

      // Simultaneous reads
      const promises = Array(5).fill(null).map(() =>
        request(testApp).get(`/api/lifestyle/assessment/${assessmentId}`)
      );

      const responses = await Promise.all(promises);

      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.data.id).toBe(assessmentId);
      });

      // Cleanup
      await request(testApp).delete(`/api/lifestyle/assessment/${assessmentId}`);
    });
  });

  describe('Error Recovery', () => {
    it('should recover from validation errors', async () => {
      // Send invalid data
      const invalidResponse = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send({ invalid: 'data' })
        .expect(400);

      expect(invalidResponse.body.error).toBeDefined();

      // Send valid data immediately after
      const validResponse = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(validAssessmentData)
        .expect(201);

      expect(validResponse.body.success).toBe(true);

      // Cleanup
      await request(testApp).delete(`/api/lifestyle/assessment/${validResponse.body.data.id}`);
    });

    it('should handle 404 gracefully and continue', async () => {
      // Try to get non-existent assessment
      await request(testApp)
        .get('/api/lifestyle/assessment/nonexistent')
        .expect(404);

      // System should still work
      const createResponse = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(validAssessmentData)
        .expect(201);

      expect(createResponse.body.success).toBe(true);

      // Cleanup
      await request(testApp).delete(`/api/lifestyle/assessment/${createResponse.body.data.id}`);
    });
  });

  describe('Data Persistence', () => {
    it('should persist assessment data across operations', async () => {
      const userId = generateUUID();
      const assessments = [];

      // Create multiple assessments
      for (let i = 0; i < 3; i++) {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send({ ...validAssessmentData, userId })
          .expect(201);
        assessments.push(response.body.data.id);
      }

      // Verify all exist
      for (const id of assessments) {
        const response = await request(testApp)
          .get(`/api/lifestyle/assessment/${id}`)
          .expect(200);
        expect(response.body.data.userId).toBe(userId);
      }

      // Delete one
      await request(testApp)
        .delete(`/api/lifestyle/assessment/${assessments[1]}`)
        .expect(200);

      // Verify others still exist
      await request(testApp)
        .get(`/api/lifestyle/assessment/${assessments[0]}`)
        .expect(200);
      await request(testApp)
        .get(`/api/lifestyle/assessment/${assessments[2]}`)
        .expect(200);

      // Verify deleted one is gone
      await request(testApp)
        .get(`/api/lifestyle/assessment/${assessments[1]}`)
        .expect(404);

      // Cleanup
      await request(testApp).delete(`/api/lifestyle/assessment/${assessments[0]}`);
      await request(testApp).delete(`/api/lifestyle/assessment/${assessments[2]}`);
    });
  });

  describe('Health Check Integration', () => {
    it('should confirm system health before operations', async () => {
      // Check health
      const healthResponse = await request(testApp)
        .get('/health')
        .expect(200);

      expect(healthResponse.body.status).toBe('healthy');

      // Perform operation
      const createResponse = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(validAssessmentData)
        .expect(201);

      expect(createResponse.body.success).toBe(true);

      // Cleanup
      await request(testApp).delete(`/api/lifestyle/assessment/${createResponse.body.data.id}`);
    });
  });
});
