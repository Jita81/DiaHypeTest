/**
 * @jest-environment node
 * @group unit
 * 
 * API Routes Unit Tests
 * Tests all API endpoints for success, error, and edge cases
 */

import request from 'supertest';
import {
  testApp,
  validAssessmentData,
  excellentAssessmentData,
  poorAssessmentData,
  invalidAssessmentSamples,
  createMultipleAssessments,
  generateUUID,
} from './conftest.js';

describe('Lifestyle API Routes', () => {
  let createdAssessmentId;

  describe('POST /api/lifestyle/assessment', () => {
    describe('Success Cases', () => {
      it('should create assessment with valid complete data', async () => {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(validAssessmentData)
          .expect(201)
          .expect('Content-Type', /json/);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toBeDefined();
        expect(response.body.data.id).toBeDefined();
        expect(response.body.data.scores).toBeDefined();
        expect(response.body.data.recommendations).toBeDefined();
        expect(response.body.data.createdAt).toBeDefined();

        createdAssessmentId = response.body.data.id;
      });

      it('should create assessment with excellent habits and high scores', async () => {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(excellentAssessmentData)
          .expect(201);

        expect(response.body.data.scores.overall).toBeGreaterThan(80);
        expect(response.body.data.scores.diet).toBeGreaterThan(80);
        expect(response.body.data.scores.activity).toBeGreaterThan(80);
        expect(response.body.data.scores.sleep).toBeGreaterThan(80);
      });

      it('should create assessment with poor habits and low scores', async () => {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(poorAssessmentData)
          .expect(201);

        expect(response.body.data.scores.overall).toBeLessThan(50);
      });

      it('should include recommendations in response', async () => {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(poorAssessmentData)
          .expect(201);

        expect(response.body.data.recommendations).toBeDefined();
        expect(response.body.data.recommendations.diet).toBeInstanceOf(Array);
        expect(response.body.data.recommendations.activity).toBeInstanceOf(Array);
        expect(response.body.data.recommendations.sleep).toBeInstanceOf(Array);
        
        // Poor habits should generate recommendations
        const totalRecommendations = 
          response.body.data.recommendations.diet.length +
          response.body.data.recommendations.activity.length +
          response.body.data.recommendations.sleep.length;
        
        expect(totalRecommendations).toBeGreaterThan(5);
      });

      it('should accept optional userId field', async () => {
        const dataWithUserId = {
          ...validAssessmentData,
          userId: generateUUID(),
        };

        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(dataWithUserId)
          .expect(201);

        expect(response.body.data.userId).toBe(dataWithUserId.userId);
      });

      it('should accept optional fields in diet data', async () => {
        const dataWithOptionalFields = {
          ...validAssessmentData,
          diet: {
            ...validAssessmentData.diet,
            meals: 3,
            calories: 2000,
            notes: 'Test notes',
          },
        };

        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(dataWithOptionalFields)
          .expect(201);

        expect(response.body.data.diet.meals).toBe(3);
        expect(response.body.data.diet.calories).toBe(2000);
        expect(response.body.data.diet.notes).toBe('Test notes');
      });

      it('should accept optional fields in activity data', async () => {
        const dataWithOptionalFields = {
          ...validAssessmentData,
          activity: {
            ...validAssessmentData.activity,
            exerciseType: 'cardio',
            sedentaryTime: 300,
            activeMinutes: 60,
            notes: 'Morning run',
          },
        };

        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(dataWithOptionalFields)
          .expect(201);

        expect(response.body.data.activity.exerciseType).toBe('cardio');
      });

      it('should accept optional fields in sleep data', async () => {
        const dataWithOptionalFields = {
          ...validAssessmentData,
          sleep: {
            ...validAssessmentData.sleep,
            bedtime: '22:30',
            wakeTime: '06:30',
            interruptions: 1,
            napDuration: 30,
            notes: 'Good sleep',
          },
        };

        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(dataWithOptionalFields)
          .expect(201);

        expect(response.body.data.sleep.bedtime).toBe('22:30');
        expect(response.body.data.sleep.wakeTime).toBe('06:30');
      });
    });

    describe('Error Cases', () => {
      it('should reject assessment with missing date', async () => {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(invalidAssessmentSamples.missingDate)
          .expect(400);

        expect(response.body.error).toBeDefined();
      });

      it('should reject assessment with invalid water intake', async () => {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(invalidAssessmentSamples.invalidWaterIntake)
          .expect(400);

        expect(response.body.error).toBeDefined();
      });

      it('should reject assessment with invalid sleep quality', async () => {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(invalidAssessmentSamples.invalidSleepQuality)
          .expect(400);

        expect(response.body.error).toBeDefined();
      });

      it('should reject assessment with negative values', async () => {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(invalidAssessmentSamples.negativeValues)
          .expect(400);

        expect(response.body.error).toBeDefined();
      });

      it('should reject assessment with invalid date format', async () => {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(invalidAssessmentSamples.invalidDateFormat)
          .expect(400);

        expect(response.body.error).toBeDefined();
      });

      it('should reject assessment with missing required fields', async () => {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(invalidAssessmentSamples.missingRequiredFields)
          .expect(400);

        expect(response.body.error).toBeDefined();
      });

      it('should reject empty request body', async () => {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send({})
          .expect(400);

        expect(response.body.error).toBeDefined();
      });

      it('should reject malformed JSON', async () => {
        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .set('Content-Type', 'application/json')
          .send('invalid-json')
          .expect(400);
      });
    });

    describe('Edge Cases', () => {
      it('should handle all zero values', async () => {
        const zeroData = {
          date: new Date().toISOString(),
          diet: {
            waterIntake: 0,
            fruits: 0,
            vegetables: 0,
            proteins: 0,
            grains: 0,
            dairy: 0,
            sugaryDrinks: 0,
            fastFood: 0,
          },
          activity: {
            exerciseDuration: 0,
          },
          sleep: {
            duration: 0,
            quality: 'poor',
          },
        };

        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(zeroData)
          .expect(201);

        expect(response.body.data.scores.overall).toBeGreaterThanOrEqual(0);
        expect(response.body.data.scores.overall).toBeLessThanOrEqual(100);
      });

      it('should handle maximum allowed values', async () => {
        const maxData = {
          date: new Date().toISOString(),
          diet: {
            waterIntake: 20,
            fruits: 20,
            vegetables: 20,
            proteins: 20,
            grains: 20,
            dairy: 20,
            sugaryDrinks: 0,
            fastFood: 0,
          },
          activity: {
            exerciseDuration: 1440,
            steps: 100000,
            intensity: 'high',
          },
          sleep: {
            duration: 24,
            quality: 'excellent',
          },
        };

        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(maxData)
          .expect(201);

        expect(response.body.data.scores.overall).toBeLessThanOrEqual(100);
      });

      it('should handle very long notes fields', async () => {
        const longNote = 'a'.repeat(500); // Max allowed
        const dataWithLongNotes = {
          ...validAssessmentData,
          diet: { ...validAssessmentData.diet, notes: longNote },
          activity: { ...validAssessmentData.activity, notes: longNote },
          sleep: { ...validAssessmentData.sleep, notes: longNote },
        };

        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(dataWithLongNotes)
          .expect(201);

        expect(response.body.success).toBe(true);
      });

      it('should reject notes exceeding max length', async () => {
        const tooLongNote = 'a'.repeat(501);
        const dataWithTooLongNotes = {
          ...validAssessmentData,
          diet: { ...validAssessmentData.diet, notes: tooLongNote },
        };

        const response = await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(dataWithTooLongNotes)
          .expect(400);

        expect(response.body.error).toBeDefined();
      });
    });
  });

  describe('GET /api/lifestyle/assessment/:id', () => {
    describe('Success Cases', () => {
      it('should retrieve an existing assessment', async () => {
        const response = await request(testApp)
          .get(`/api/lifestyle/assessment/${createdAssessmentId}`)
          .expect(200)
          .expect('Content-Type', /json/);

        expect(response.body.success).toBe(true);
        expect(response.body.data.id).toBe(createdAssessmentId);
        expect(response.body.data.scores).toBeDefined();
        expect(response.body.data.recommendations).toBeDefined();
      });

      it('should return complete assessment data structure', async () => {
        const response = await request(testApp)
          .get(`/api/lifestyle/assessment/${createdAssessmentId}`)
          .expect(200);

        const assessment = response.body.data;
        expect(assessment).toHaveProperty('id');
        expect(assessment).toHaveProperty('date');
        expect(assessment).toHaveProperty('diet');
        expect(assessment).toHaveProperty('activity');
        expect(assessment).toHaveProperty('sleep');
        expect(assessment).toHaveProperty('scores');
        expect(assessment).toHaveProperty('recommendations');
        expect(assessment).toHaveProperty('createdAt');
      });
    });

    describe('Error Cases', () => {
      it('should return 404 for non-existent assessment', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/assessment/nonexistent-id')
          .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.error).toBeDefined();
      });

      it('should return 404 for empty ID', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/assessment/')
          .expect(404);
      });
    });
  });

  describe('GET /api/lifestyle/assessments', () => {
    beforeAll(async () => {
      // Create multiple assessments for testing
      const assessments = createMultipleAssessments(10);
      for (const assessment of assessments) {
        await request(testApp)
          .post('/api/lifestyle/assessment')
          .send(assessment);
      }
    });

    describe('Success Cases', () => {
      it('should retrieve all assessments', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/assessments')
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toBeInstanceOf(Array);
        expect(response.body.count).toBeDefined();
        expect(response.body.data.length).toBeGreaterThan(0);
      });

      it('should return assessments sorted by date (newest first)', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/assessments')
          .expect(200);

        const dates = response.body.data.map(a => new Date(a.date));
        for (let i = 1; i < dates.length; i++) {
          expect(dates[i - 1] >= dates[i]).toBe(true);
        }
      });

      it('should filter assessments by limit', async () => {
        const limit = 3;
        const response = await request(testApp)
          .get(`/api/lifestyle/assessments?limit=${limit}`)
          .expect(200);

        expect(response.body.data.length).toBeLessThanOrEqual(limit);
      });

      it('should filter assessments by userId', async () => {
        const userId = generateUUID();
        // Create assessment with specific userId
        await request(testApp)
          .post('/api/lifestyle/assessment')
          .send({ ...validAssessmentData, userId });

        const response = await request(testApp)
          .get(`/api/lifestyle/assessments?userId=${userId}`)
          .expect(200);

        expect(response.body.data.every(a => a.userId === userId)).toBe(true);
      });

      it('should filter assessments by date range', async () => {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 5);
        const endDate = new Date();

        const response = await request(testApp)
          .get(`/api/lifestyle/assessments?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`)
          .expect(200);

        response.body.data.forEach(assessment => {
          const assessmentDate = new Date(assessment.date);
          expect(assessmentDate >= startDate).toBe(true);
          expect(assessmentDate <= endDate).toBe(true);
        });
      });

      it('should handle empty result set', async () => {
        const futureDate = new Date();
        futureDate.setFullYear(futureDate.getFullYear() + 1);

        const response = await request(testApp)
          .get(`/api/lifestyle/assessments?startDate=${futureDate.toISOString()}`)
          .expect(200);

        expect(response.body.data).toBeInstanceOf(Array);
        expect(response.body.data.length).toBe(0);
        expect(response.body.count).toBe(0);
      });
    });

    describe('Edge Cases', () => {
      it('should handle invalid limit gracefully', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/assessments?limit=invalid')
          .expect(200);

        expect(response.body.success).toBe(true);
      });

      it('should use default limit when not specified', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/assessments')
          .expect(200);

        expect(response.body.data.length).toBeLessThanOrEqual(100); // default limit
      });

      it('should handle very large limit values', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/assessments?limit=99999')
          .expect(200);

        expect(response.body.success).toBe(true);
      });
    });
  });

  describe('GET /api/lifestyle/trends', () => {
    describe('Success Cases', () => {
      it('should retrieve trends data', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/trends')
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toBeDefined();
        expect(response.body.data.dates).toBeInstanceOf(Array);
        expect(response.body.data.overallScores).toBeInstanceOf(Array);
        expect(response.body.data.dietScores).toBeInstanceOf(Array);
        expect(response.body.data.activityScores).toBeInstanceOf(Array);
        expect(response.body.data.sleepScores).toBeInstanceOf(Array);
        expect(response.body.data.averages).toBeDefined();
      });

      it('should include averages in trends data', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/trends')
          .expect(200);

        const { averages } = response.body.data;
        expect(averages).toHaveProperty('overall');
        expect(averages).toHaveProperty('diet');
        expect(averages).toHaveProperty('activity');
        expect(averages).toHaveProperty('sleep');
      });

      it('should filter trends by days parameter', async () => {
        const days = 7;
        const response = await request(testApp)
          .get(`/api/lifestyle/trends?days=${days}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data.dates.length).toBeLessThanOrEqual(days);
      });

      it('should filter trends by userId', async () => {
        const userId = generateUUID();
        // Create multiple assessments with specific userId
        const assessments = createMultipleAssessments(3, userId);
        for (const assessment of assessments) {
          await request(testApp)
            .post('/api/lifestyle/assessment')
            .send(assessment);
        }

        const response = await request(testApp)
          .get(`/api/lifestyle/trends?userId=${userId}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data.dates.length).toBeGreaterThanOrEqual(3);
      });

      it('should return sorted dates in chronological order', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/trends')
          .expect(200);

        const dates = response.body.data.dates.map(d => new Date(d));
        for (let i = 1; i < dates.length; i++) {
          expect(dates[i] >= dates[i - 1]).toBe(true);
        }
      });

      it('should handle trends with no data', async () => {
        const futureDate = new Date();
        futureDate.setFullYear(futureDate.getFullYear() + 1);
        const userId = 'nonexistent-user';

        const response = await request(testApp)
          .get(`/api/lifestyle/trends?userId=${userId}`)
          .expect(200);

        expect(response.body.data.dates.length).toBe(0);
      });
    });

    describe('Edge Cases', () => {
      it('should handle invalid days parameter', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/trends?days=invalid')
          .expect(200);

        expect(response.body.success).toBe(true);
      });

      it('should handle negative days parameter', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/trends?days=-10')
          .expect(200);

        expect(response.body.success).toBe(true);
      });

      it('should use default days when not specified', async () => {
        const response = await request(testApp)
          .get('/api/lifestyle/trends')
          .expect(200);

        expect(response.body.success).toBe(true);
      });
    });
  });

  describe('DELETE /api/lifestyle/assessment/:id', () => {
    let assessmentToDelete;

    beforeEach(async () => {
      // Create an assessment to delete
      const response = await request(testApp)
        .post('/api/lifestyle/assessment')
        .send(validAssessmentData);
      assessmentToDelete = response.body.data.id;
    });

    describe('Success Cases', () => {
      it('should delete an existing assessment', async () => {
        const response = await request(testApp)
          .delete(`/api/lifestyle/assessment/${assessmentToDelete}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBeDefined();
      });

      it('should make deleted assessment unretrievable', async () => {
        await request(testApp)
          .delete(`/api/lifestyle/assessment/${assessmentToDelete}`)
          .expect(200);

        // Try to retrieve deleted assessment
        const response = await request(testApp)
          .get(`/api/lifestyle/assessment/${assessmentToDelete}`)
          .expect(404);

        expect(response.body.success).toBe(false);
      });
    });

    describe('Error Cases', () => {
      it('should return 404 when deleting non-existent assessment', async () => {
        const response = await request(testApp)
          .delete('/api/lifestyle/assessment/nonexistent-id')
          .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.error).toBeDefined();
      });

      it('should return 404 when deleting already deleted assessment', async () => {
        // Delete once
        await request(testApp)
          .delete(`/api/lifestyle/assessment/${assessmentToDelete}`)
          .expect(200);

        // Try to delete again
        const response = await request(testApp)
          .delete(`/api/lifestyle/assessment/${assessmentToDelete}`)
          .expect(404);

        expect(response.body.success).toBe(false);
      });
    });
  });

  describe('GET /health', () => {
    it('should return healthy status', async () => {
      const response = await request(testApp)
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('healthy');
      expect(response.body.timestamp).toBeDefined();
    });

    it('should return valid ISO timestamp', async () => {
      const response = await request(testApp)
        .get('/health')
        .expect(200);

      const timestamp = new Date(response.body.timestamp);
      expect(timestamp.toString()).not.toBe('Invalid Date');
    });
  });

  describe('404 Handler', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await request(testApp)
        .get('/api/nonexistent')
        .expect(404);

      expect(response.body.error).toBeDefined();
    });

    it('should return 404 for invalid API paths', async () => {
      await request(testApp)
        .get('/api/lifestyle/invalid-endpoint')
        .expect(404);
    });
  });
});
