import request from 'supertest';
import app from '../../server/index';

describe('Lifestyle API Integration Tests', () => {
  let assessmentId;

  describe('POST /api/lifestyle/assessment', () => {
    it('should create a new assessment with valid data', async () => {
      const assessmentData = {
        date: new Date().toISOString(),
        diet: {
          waterIntake: 2.5,
          fruits: 3,
          vegetables: 4,
          proteins: 2,
          grains: 3,
          dairy: 2,
          sugaryDrinks: 0,
          fastFood: 0,
        },
        activity: {
          exerciseDuration: 30,
          intensity: 'moderate',
          steps: 8000,
        },
        sleep: {
          duration: 8,
          quality: 'good',
        },
      };

      const response = await request(app)
        .post('/api/lifestyle/assessment')
        .send(assessmentData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('scores');
      expect(response.body.data).toHaveProperty('recommendations');
      expect(response.body.data.scores).toHaveProperty('overall');
      expect(response.body.data.scores).toHaveProperty('diet');
      expect(response.body.data.scores).toHaveProperty('activity');
      expect(response.body.data.scores).toHaveProperty('sleep');

      assessmentId = response.body.data.id;
    });

    it('should reject assessment with invalid data', async () => {
      const invalidData = {
        date: new Date().toISOString(),
        diet: {
          waterIntake: 25, // exceeds max
          fruits: 3,
          vegetables: 4,
          proteins: 2,
          grains: 3,
          dairy: 2,
          sugaryDrinks: 0,
          fastFood: 0,
        },
        activity: {
          exerciseDuration: 30,
        },
        sleep: {
          duration: 8,
          quality: 'good',
        },
      };

      const response = await request(app)
        .post('/api/lifestyle/assessment')
        .send(invalidData)
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    it('should reject assessment with missing required fields', async () => {
      const incompleteData = {
        date: new Date().toISOString(),
        diet: {
          waterIntake: 2,
        },
        // missing activity and sleep
      };

      const response = await request(app)
        .post('/api/lifestyle/assessment')
        .send(incompleteData)
        .expect(400);

      expect(response.body.error).toBeDefined();
    });
  });

  describe('GET /api/lifestyle/assessment/:id', () => {
    it('should retrieve an existing assessment', async () => {
      const response = await request(app)
        .get(`/api/lifestyle/assessment/${assessmentId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id', assessmentId);
      expect(response.body.data).toHaveProperty('scores');
    });

    it('should return 404 for non-existent assessment', async () => {
      const response = await request(app)
        .get('/api/lifestyle/assessment/nonexistent')
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/lifestyle/assessments', () => {
    it('should retrieve all assessments', async () => {
      const response = await request(app)
        .get('/api/lifestyle/assessments')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.count).toBeGreaterThan(0);
    });

    it('should filter assessments by limit', async () => {
      const response = await request(app)
        .get('/api/lifestyle/assessments?limit=1')
        .expect(200);

      expect(response.body.data.length).toBeLessThanOrEqual(1);
    });
  });

  describe('GET /api/lifestyle/trends', () => {
    it('should retrieve trends data', async () => {
      const response = await request(app)
        .get('/api/lifestyle/trends?days=30')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('dates');
      expect(response.body.data).toHaveProperty('overallScores');
      expect(response.body.data).toHaveProperty('averages');
    });
  });

  describe('DELETE /api/lifestyle/assessment/:id', () => {
    it('should delete an existing assessment', async () => {
      const response = await request(app)
        .delete(`/api/lifestyle/assessment/${assessmentId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should return 404 when deleting non-existent assessment', async () => {
      const response = await request(app)
        .delete('/api/lifestyle/assessment/nonexistent')
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('healthy');
      expect(response.body.timestamp).toBeDefined();
    });
  });
});
