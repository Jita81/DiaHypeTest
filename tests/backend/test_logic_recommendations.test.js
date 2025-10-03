/**
 * @jest-environment node
 * @group unit
 * 
 * Business Logic Unit Tests - Recommendations
 * Tests recommendation generation logic independently
 */

import { 
  generateRecommendations,
  calculateLifestyleScore,
} from '../../src/server/models/lifestyleAssessment.js';
import {
  validAssessmentData,
  excellentAssessmentData,
  poorAssessmentData,
} from './conftest.js';

describe('Recommendation Generation Logic', () => {
  describe('Diet Recommendations', () => {
    it('should recommend water intake for low water consumption', () => {
      const assessment = {
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, waterIntake: 1 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.diet).toContain('Increase water intake to at least 2 liters per day');
    });

    it('should not recommend water intake for adequate consumption', () => {
      const assessment = {
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, waterIntake: 3 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      const waterRec = recommendations.diet.find(r => r.includes('water'));
      expect(waterRec).toBeUndefined();
    });

    it('should recommend fruits for low consumption', () => {
      const assessment = {
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, fruits: 0 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.diet.some(r => r.includes('fruits'))).toBe(true);
    });

    it('should recommend vegetables for low consumption', () => {
      const assessment = {
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, vegetables: 1 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.diet.some(r => r.includes('vegetables'))).toBe(true);
    });

    it('should recommend reducing sugary drinks', () => {
      const assessment = {
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, sugaryDrinks: 3 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.diet.some(r => r.includes('sugary drink'))).toBe(true);
    });

    it('should recommend limiting fast food', () => {
      const assessment = {
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, fastFood: 2 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.diet.some(r => r.includes('fast food'))).toBe(true);
    });

    it('should provide no diet recommendations for excellent diet', () => {
      const assessment = {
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
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.diet.length).toBe(0);
    });
  });

  describe('Activity Recommendations', () => {
    it('should recommend steps for low step count', () => {
      const assessment = {
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, steps: 3000 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.activity.some(r => r.includes('10,000 steps'))).toBe(true);
    });

    it('should not recommend steps for adequate step count', () => {
      const assessment = {
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, steps: 10000 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      const stepsRec = recommendations.activity.find(r => r.includes('10,000 steps'));
      expect(stepsRec).toBeUndefined();
    });

    it('should recommend exercise duration for low activity', () => {
      const assessment = {
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, exerciseDuration: 10 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.activity.some(r => r.includes('30 minutes of exercise'))).toBe(true);
    });

    it('should recommend reducing sedentary time', () => {
      const assessment = {
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, sedentaryTime: 500 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.activity.some(r => r.includes('sedentary time'))).toBe(true);
    });

    it('should recommend higher intensity exercise', () => {
      const assessment = {
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, intensity: 'low' },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.activity.some(r => r.includes('intensity'))).toBe(true);
    });

    it('should recommend intensity when not specified', () => {
      const assessment = {
        ...validAssessmentData,
        activity: { exerciseDuration: 30 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.activity.some(r => r.includes('intensity'))).toBe(true);
    });

    it('should provide no activity recommendations for excellent activity', () => {
      const assessment = {
        ...validAssessmentData,
        activity: {
          steps: 12000,
          exerciseDuration: 60,
          intensity: 'high',
          sedentaryTime: 200,
        },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.activity.length).toBe(0);
    });
  });

  describe('Sleep Recommendations', () => {
    it('should recommend more sleep for insufficient duration', () => {
      const assessment = {
        ...validAssessmentData,
        sleep: { ...validAssessmentData.sleep, duration: 5 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.sleep.some(r => r.includes('7-9 hours'))).toBe(true);
    });

    it('should recommend less sleep for excessive duration', () => {
      const assessment = {
        ...validAssessmentData,
        sleep: { ...validAssessmentData.sleep, duration: 11 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.sleep.some(r => r.includes('reducing sleep duration'))).toBe(true);
    });

    it('should recommend improving sleep quality for poor quality', () => {
      const assessment = {
        ...validAssessmentData,
        sleep: { ...validAssessmentData.sleep, quality: 'poor' },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.sleep.some(r => r.includes('sleep quality'))).toBe(true);
    });

    it('should recommend improving sleep quality for fair quality', () => {
      const assessment = {
        ...validAssessmentData,
        sleep: { ...validAssessmentData.sleep, quality: 'fair' },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.sleep.some(r => r.includes('sleep quality'))).toBe(true);
    });

    it('should recommend reducing interruptions', () => {
      const assessment = {
        ...validAssessmentData,
        sleep: { ...validAssessmentData.sleep, interruptions: 5 },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.sleep.some(r => r.includes('interruptions'))).toBe(true);
    });

    it('should provide no sleep recommendations for excellent sleep', () => {
      const assessment = {
        ...validAssessmentData,
        sleep: {
          duration: 8,
          quality: 'excellent',
          interruptions: 0,
        },
      };
      const scores = calculateLifestyleScore(assessment);
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.sleep.length).toBe(0);
    });
  });

  describe('Comprehensive Recommendations', () => {
    it('should generate recommendations for poor assessment', () => {
      const scores = calculateLifestyleScore(poorAssessmentData);
      const recommendations = generateRecommendations(poorAssessmentData, scores);

      expect(recommendations.diet.length).toBeGreaterThan(0);
      expect(recommendations.activity.length).toBeGreaterThan(0);
      expect(recommendations.sleep.length).toBeGreaterThan(0);
    });

    it('should generate no recommendations for excellent assessment', () => {
      const scores = calculateLifestyleScore(excellentAssessmentData);
      const recommendations = generateRecommendations(excellentAssessmentData, scores);

      expect(recommendations.diet.length).toBe(0);
      expect(recommendations.activity.length).toBe(0);
      expect(recommendations.sleep.length).toBe(0);
    });

    it('should return recommendations object with all categories', () => {
      const scores = calculateLifestyleScore(validAssessmentData);
      const recommendations = generateRecommendations(validAssessmentData, scores);

      expect(recommendations).toHaveProperty('diet');
      expect(recommendations).toHaveProperty('activity');
      expect(recommendations).toHaveProperty('sleep');
      expect(Array.isArray(recommendations.diet)).toBe(true);
      expect(Array.isArray(recommendations.activity)).toBe(true);
      expect(Array.isArray(recommendations.sleep)).toBe(true);
    });

    it('should provide actionable recommendation text', () => {
      const scores = calculateLifestyleScore(poorAssessmentData);
      const recommendations = generateRecommendations(poorAssessmentData, scores);

      const allRecommendations = [
        ...recommendations.diet,
        ...recommendations.activity,
        ...recommendations.sleep,
      ];

      allRecommendations.forEach(rec => {
        expect(typeof rec).toBe('string');
        expect(rec.length).toBeGreaterThan(10);
      });
    });

    it('should handle edge case with all zeros', () => {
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
      const recommendations = generateRecommendations(assessment, scores);

      expect(recommendations.diet.length).toBeGreaterThan(0);
      expect(recommendations.activity.length).toBeGreaterThan(0);
      expect(recommendations.sleep.length).toBeGreaterThan(0);
    });

    it('should be deterministic (same input = same recommendations)', () => {
      const scores = calculateLifestyleScore(validAssessmentData);
      const recs1 = generateRecommendations(validAssessmentData, scores);
      const recs2 = generateRecommendations(validAssessmentData, scores);

      expect(recs1).toEqual(recs2);
    });
  });

  describe('Threshold Testing', () => {
    it('should trigger water recommendation at threshold', () => {
      const below = {
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, waterIntake: 1.9 },
      };
      const above = {
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, waterIntake: 2.1 },
      };

      const scoresBelow = calculateLifestyleScore(below);
      const scoresAbove = calculateLifestyleScore(above);
      const recsBelow = generateRecommendations(below, scoresBelow);
      const recsAbove = generateRecommendations(above, scoresAbove);

      expect(recsBelow.diet.some(r => r.includes('water'))).toBe(true);
      expect(recsAbove.diet.some(r => r.includes('water'))).toBe(false);
    });

    it('should trigger fruits recommendation at threshold', () => {
      const below = {
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, fruits: 1 },
      };
      const above = {
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, fruits: 2 },
      };

      const scoresBelow = calculateLifestyleScore(below);
      const scoresAbove = calculateLifestyleScore(above);
      const recsBelow = generateRecommendations(below, scoresBelow);
      const recsAbove = generateRecommendations(above, scoresAbove);

      expect(recsBelow.diet.some(r => r.includes('fruits'))).toBe(true);
      expect(recsAbove.diet.some(r => r.includes('fruits'))).toBe(false);
    });

    it('should trigger exercise recommendation at threshold', () => {
      const below = {
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, exerciseDuration: 29 },
      };
      const above = {
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, exerciseDuration: 30 },
      };

      const scoresBelow = calculateLifestyleScore(below);
      const scoresAbove = calculateLifestyleScore(above);
      const recsBelow = generateRecommendations(below, scoresBelow);
      const recsAbove = generateRecommendations(above, scoresAbove);

      expect(recsBelow.activity.some(r => r.includes('30 minutes'))).toBe(true);
      expect(recsAbove.activity.some(r => r.includes('30 minutes'))).toBe(false);
    });

    it('should trigger sleep recommendation at threshold', () => {
      const below = {
        ...validAssessmentData,
        sleep: { ...validAssessmentData.sleep, duration: 6 },
      };
      const above = {
        ...validAssessmentData,
        sleep: { ...validAssessmentData.sleep, duration: 7 },
      };

      const scoresBelow = calculateLifestyleScore(below);
      const scoresAbove = calculateLifestyleScore(above);
      const recsBelow = generateRecommendations(below, scoresBelow);
      const recsAbove = generateRecommendations(above, scoresAbove);

      expect(recsBelow.sleep.some(r => r.includes('7-9 hours'))).toBe(true);
      expect(recsAbove.sleep.some(r => r.includes('7-9 hours'))).toBe(false);
    });
  });
});
