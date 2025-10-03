import {
  validateLifestyleAssessment,
  calculateLifestyleScore,
  generateRecommendations,
} from '../../server/models/lifestyleAssessment';

describe('Lifestyle Assessment Model', () => {
  describe('validateLifestyleAssessment', () => {
    it('should validate a correct assessment', () => {
      const validData = {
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
        },
        sleep: {
          duration: 8,
          quality: 'good',
        },
      };

      const result = validateLifestyleAssessment(validData);
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
    });

    it('should reject invalid water intake', () => {
      const invalidData = {
        date: new Date().toISOString(),
        diet: {
          waterIntake: 25, // exceeds max of 20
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

      const result = validateLifestyleAssessment(invalidData);
      expect(result.success).toBe(false);
      expect(result.errors).toBeDefined();
    });

    it('should reject invalid sleep quality', () => {
      const invalidData = {
        date: new Date().toISOString(),
        diet: {
          waterIntake: 2,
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
          quality: 'invalid', // not a valid enum value
        },
      };

      const result = validateLifestyleAssessment(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('calculateLifestyleScore', () => {
    it('should calculate high score for excellent habits', () => {
      const assessment = {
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
        activity: {
          steps: 12000,
          exerciseDuration: 45,
          intensity: 'high',
          sedentaryTime: 180,
        },
        sleep: {
          duration: 8,
          quality: 'excellent',
          interruptions: 0,
        },
      };

      const scores = calculateLifestyleScore(assessment);
      
      expect(scores.overall).toBeGreaterThan(70);
      expect(scores.diet).toBeGreaterThan(0);
      expect(scores.activity).toBeGreaterThan(0);
      expect(scores.sleep).toBeGreaterThan(0);
      expect(scores.overall).toBeLessThanOrEqual(100);
    });

    it('should calculate lower score for poor habits', () => {
      const assessment = {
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
          steps: 1000,
          exerciseDuration: 0,
          intensity: 'low',
          sedentaryTime: 600,
        },
        sleep: {
          duration: 4,
          quality: 'poor',
          interruptions: 5,
        },
      };

      const scores = calculateLifestyleScore(assessment);
      
      expect(scores.overall).toBeLessThan(50);
      expect(scores.diet).toBeLessThan(50);
      expect(scores.activity).toBeLessThan(50);
      expect(scores.sleep).toBeLessThan(50);
    });

    it('should handle edge cases', () => {
      const assessment = {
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

      const scores = calculateLifestyleScore(assessment);
      
      expect(scores.overall).toBeGreaterThanOrEqual(0);
      expect(scores.overall).toBeLessThanOrEqual(100);
    });
  });

  describe('generateRecommendations', () => {
    it('should generate diet recommendations for low water intake', () => {
      const assessment = {
        diet: {
          waterIntake: 1,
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
          steps: 10000,
        },
        sleep: {
          duration: 8,
          quality: 'good',
          interruptions: 0,
        },
      };

      const scores = { diet: 80, activity: 90, sleep: 90, overall: 87 };
      const recommendations = generateRecommendations(assessment, scores);
      
      expect(recommendations.diet).toContain('Increase water intake to at least 2 liters per day');
    });

    it('should generate activity recommendations for low exercise', () => {
      const assessment = {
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
          exerciseDuration: 10,
          steps: 3000,
        },
        sleep: {
          duration: 8,
          quality: 'good',
        },
      };

      const scores = { diet: 90, activity: 40, sleep: 90, overall: 73 };
      const recommendations = generateRecommendations(assessment, scores);
      
      expect(recommendations.activity.length).toBeGreaterThan(0);
      expect(recommendations.activity).toContain('Aim for at least 30 minutes of exercise daily');
    });

    it('should generate sleep recommendations for insufficient sleep', () => {
      const assessment = {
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
          steps: 10000,
        },
        sleep: {
          duration: 5,
          quality: 'poor',
          interruptions: 4,
        },
      };

      const scores = { diet: 90, activity: 90, sleep: 30, overall: 70 };
      const recommendations = generateRecommendations(assessment, scores);
      
      expect(recommendations.sleep.length).toBeGreaterThan(0);
    });

    it('should return empty recommendations for excellent habits', () => {
      const assessment = {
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
        activity: {
          exerciseDuration: 45,
          steps: 12000,
          intensity: 'high',
          sedentaryTime: 180,
        },
        sleep: {
          duration: 8,
          quality: 'excellent',
          interruptions: 0,
        },
      };

      const scores = { diet: 95, activity: 95, sleep: 95, overall: 95 };
      const recommendations = generateRecommendations(assessment, scores);
      
      expect(recommendations.diet.length).toBe(0);
      expect(recommendations.activity.length).toBe(0);
      expect(recommendations.sleep.length).toBe(0);
    });
  });
});
