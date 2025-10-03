/**
 * @jest-environment node
 * @group unit
 * 
 * Business Logic Unit Tests - Scoring Algorithm
 * Tests scoring calculation logic independently
 */

import { calculateLifestyleScore } from '../../src/server/models/lifestyleAssessment.js';
import {
  validAssessmentData,
  excellentAssessmentData,
  poorAssessmentData,
  edgeCaseAssessmentData,
} from './conftest.js';

describe('Lifestyle Score Calculation Logic', () => {
  describe('Overall Score Calculation', () => {
    it('should calculate scores for valid assessment', () => {
      const scores = calculateLifestyleScore(validAssessmentData);

      expect(scores).toHaveProperty('overall');
      expect(scores).toHaveProperty('diet');
      expect(scores).toHaveProperty('activity');
      expect(scores).toHaveProperty('sleep');
    });

    it('should return integer scores', () => {
      const scores = calculateLifestyleScore(validAssessmentData);

      expect(Number.isInteger(scores.overall)).toBe(true);
      expect(Number.isInteger(scores.diet)).toBe(true);
      expect(Number.isInteger(scores.activity)).toBe(true);
      expect(Number.isInteger(scores.sleep)).toBe(true);
    });

    it('should return scores within 0-100 range', () => {
      const scores = calculateLifestyleScore(validAssessmentData);

      expect(scores.overall).toBeGreaterThanOrEqual(0);
      expect(scores.overall).toBeLessThanOrEqual(100);
      expect(scores.diet).toBeGreaterThanOrEqual(0);
      expect(scores.diet).toBeLessThanOrEqual(100);
      expect(scores.activity).toBeGreaterThanOrEqual(0);
      expect(scores.activity).toBeLessThanOrEqual(100);
      expect(scores.sleep).toBeGreaterThanOrEqual(0);
      expect(scores.sleep).toBeLessThanOrEqual(100);
    });

    it('should calculate high scores for excellent habits', () => {
      const scores = calculateLifestyleScore(excellentAssessmentData);

      expect(scores.overall).toBeGreaterThan(80);
      expect(scores.diet).toBeGreaterThan(80);
      expect(scores.activity).toBeGreaterThan(80);
      expect(scores.sleep).toBeGreaterThan(80);
    });

    it('should calculate low scores for poor habits', () => {
      const scores = calculateLifestyleScore(poorAssessmentData);

      expect(scores.overall).toBeLessThan(50);
      expect(scores.diet).toBeLessThan(50);
      expect(scores.activity).toBeLessThan(50);
      expect(scores.sleep).toBeLessThan(50);
    });

    it('should use weighted average for overall score', () => {
      const scores = calculateLifestyleScore(validAssessmentData);

      // Overall = diet(35%) + activity(35%) + sleep(30%)
      const expectedOverall = Math.round(
        scores.diet * 0.35 + scores.activity * 0.35 + scores.sleep * 0.30
      );

      expect(scores.overall).toBe(expectedOverall);
    });
  });

  describe('Diet Score Calculation', () => {
    it('should reward adequate water intake', () => {
      const lowWater = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, waterIntake: 0.5 },
      });

      const highWater = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, waterIntake: 3 },
      });

      expect(highWater.diet).toBeGreaterThan(lowWater.diet);
    });

    it('should reward fruit consumption', () => {
      const noFruits = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, fruits: 0 },
      });

      const manyFruits = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, fruits: 5 },
      });

      expect(manyFruits.diet).toBeGreaterThan(noFruits.diet);
    });

    it('should reward vegetable consumption', () => {
      const noVeggies = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, vegetables: 0 },
      });

      const manyVeggies = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, vegetables: 6 },
      });

      expect(manyVeggies.diet).toBeGreaterThan(noVeggies.diet);
    });

    it('should reward protein consumption', () => {
      const lowProtein = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, proteins: 0 },
      });

      const highProtein = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, proteins: 3 },
      });

      expect(highProtein.diet).toBeGreaterThan(lowProtein.diet);
    });

    it('should penalize sugary drinks', () => {
      const noSugar = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, sugaryDrinks: 0 },
      });

      const manySugar = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, sugaryDrinks: 5 },
      });

      expect(noSugar.diet).toBeGreaterThan(manySugar.diet);
    });

    it('should penalize fast food', () => {
      const noFastFood = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, fastFood: 0 },
      });

      const muchFastFood = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, fastFood: 5 },
      });

      expect(noFastFood.diet).toBeGreaterThan(muchFastFood.diet);
    });

    it('should cap sugary drinks penalty', () => {
      const someSugar = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, sugaryDrinks: 3 },
      });

      const massiveSugar = calculateLifestyleScore({
        ...validAssessmentData,
        diet: { ...validAssessmentData.diet, sugaryDrinks: 20 },
      });

      // Both should have penalty, but capped
      expect(massiveSugar.diet).toBeGreaterThanOrEqual(0);
    });

    it('should never return negative diet score', () => {
      const worstDiet = calculateLifestyleScore({
        ...validAssessmentData,
        diet: {
          waterIntake: 0,
          fruits: 0,
          vegetables: 0,
          proteins: 0,
          grains: 0,
          dairy: 0,
          sugaryDrinks: 20,
          fastFood: 20,
        },
      });

      expect(worstDiet.diet).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Activity Score Calculation', () => {
    it('should reward high step count', () => {
      const lowSteps = calculateLifestyleScore({
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, steps: 1000 },
      });

      const highSteps = calculateLifestyleScore({
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, steps: 15000 },
      });

      expect(highSteps.activity).toBeGreaterThan(lowSteps.activity);
    });

    it('should reward exercise duration', () => {
      const noExercise = calculateLifestyleScore({
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, exerciseDuration: 0 },
      });

      const muchExercise = calculateLifestyleScore({
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, exerciseDuration: 60 },
      });

      expect(muchExercise.activity).toBeGreaterThan(noExercise.activity);
    });

    it('should reward high intensity exercise', () => {
      const lowIntensity = calculateLifestyleScore({
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, intensity: 'low' },
      });

      const highIntensity = calculateLifestyleScore({
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, intensity: 'high' },
      });

      expect(highIntensity.activity).toBeGreaterThan(lowIntensity.activity);
    });

    it('should penalize sedentary time', () => {
      const lowSedentary = calculateLifestyleScore({
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, sedentaryTime: 180 },
      });

      const highSedentary = calculateLifestyleScore({
        ...validAssessmentData,
        activity: { ...validAssessmentData.activity, sedentaryTime: 600 },
      });

      expect(lowSedentary.activity).toBeGreaterThan(highSedentary.activity);
    });

    it('should handle missing optional activity fields', () => {
      const minimalActivity = calculateLifestyleScore({
        ...validAssessmentData,
        activity: { exerciseDuration: 30 },
      });

      expect(minimalActivity.activity).toBeGreaterThanOrEqual(0);
      expect(minimalActivity.activity).toBeLessThanOrEqual(100);
    });

    it('should reward 10,000 steps appropriately', () => {
      const score10k = calculateLifestyleScore({
        ...validAssessmentData,
        activity: { exerciseDuration: 0, steps: 10000 },
      });

      expect(score10k.activity).toBeGreaterThan(30); // Should get points for 10k steps
    });

    it('should reward 30+ minutes of exercise', () => {
      const score30min = calculateLifestyleScore({
        ...validAssessmentData,
        activity: { exerciseDuration: 30 },
      });

      const score60min = calculateLifestyleScore({
        ...validAssessmentData,
        activity: { exerciseDuration: 60 },
      });

      expect(score60min.activity).toBeGreaterThanOrEqual(score30min.activity);
    });
  });

  describe('Sleep Score Calculation', () => {
    it('should reward optimal sleep duration (8 hours)', () => {
      const score8h = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 8, quality: 'good' },
      });

      const score4h = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 4, quality: 'good' },
      });

      expect(score8h.sleep).toBeGreaterThan(score4h.sleep);
    });

    it('should penalize very short sleep', () => {
      const shortSleep = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 4, quality: 'poor' },
      });

      const normalSleep = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 8, quality: 'good' },
      });

      expect(normalSleep.sleep).toBeGreaterThan(shortSleep.sleep);
    });

    it('should penalize excessively long sleep', () => {
      const longSleep = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 12, quality: 'good' },
      });

      const normalSleep = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 8, quality: 'good' },
      });

      expect(normalSleep.sleep).toBeGreaterThan(longSleep.sleep);
    });

    it('should reward excellent sleep quality', () => {
      const excellent = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 8, quality: 'excellent' },
      });

      const poor = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 8, quality: 'poor' },
      });

      expect(excellent.sleep).toBeGreaterThan(poor.sleep);
    });

    it('should differentiate between all quality levels', () => {
      const poor = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 8, quality: 'poor' },
      });

      const fair = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 8, quality: 'fair' },
      });

      const good = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 8, quality: 'good' },
      });

      const excellent = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 8, quality: 'excellent' },
      });

      expect(fair.sleep).toBeGreaterThan(poor.sleep);
      expect(good.sleep).toBeGreaterThan(fair.sleep);
      expect(excellent.sleep).toBeGreaterThan(good.sleep);
    });

    it('should penalize sleep interruptions', () => {
      const noInterruptions = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 8, quality: 'good', interruptions: 0 },
      });

      const manyInterruptions = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 8, quality: 'good', interruptions: 5 },
      });

      expect(noInterruptions.sleep).toBeGreaterThan(manyInterruptions.sleep);
    });

    it('should handle optional sleep fields', () => {
      const minimalSleep = calculateLifestyleScore({
        ...validAssessmentData,
        sleep: { duration: 8, quality: 'good' },
      });

      expect(minimalSleep.sleep).toBeGreaterThanOrEqual(0);
      expect(minimalSleep.sleep).toBeLessThanOrEqual(100);
    });
  });

  describe('Edge Cases', () => {
    it('should handle all zero values', () => {
      const scores = calculateLifestyleScore(edgeCaseAssessmentData);

      expect(scores.overall).toBeGreaterThanOrEqual(0);
      expect(scores.overall).toBeLessThanOrEqual(100);
      expect(scores.diet).toBeGreaterThanOrEqual(0);
      expect(scores.activity).toBeGreaterThanOrEqual(0);
      expect(scores.sleep).toBeGreaterThanOrEqual(0);
    });

    it('should handle maximum values without exceeding 100', () => {
      const maxAssessment = {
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
          steps: 100000,
          exerciseDuration: 1440,
          intensity: 'high',
          sedentaryTime: 0,
        },
        sleep: {
          duration: 8,
          quality: 'excellent',
          interruptions: 0,
        },
      };

      const scores = calculateLifestyleScore(maxAssessment);

      expect(scores.overall).toBeLessThanOrEqual(100);
      expect(scores.diet).toBeLessThanOrEqual(100);
      expect(scores.activity).toBeLessThanOrEqual(100);
      expect(scores.sleep).toBeLessThanOrEqual(100);
    });

    it('should be deterministic (same input = same output)', () => {
      const scores1 = calculateLifestyleScore(validAssessmentData);
      const scores2 = calculateLifestyleScore(validAssessmentData);

      expect(scores1).toEqual(scores2);
    });

    it('should handle decimal precision correctly', () => {
      const assessment = {
        diet: {
          waterIntake: 2.5,
          fruits: 2.5,
          vegetables: 3.5,
          proteins: 1.5,
          grains: 3,
          dairy: 2,
          sugaryDrinks: 0.5,
          fastFood: 0.5,
        },
        activity: {
          exerciseDuration: 32.5,
          intensity: 'moderate',
          steps: 8500,
        },
        sleep: {
          duration: 7.5,
          quality: 'good',
        },
      };

      const scores = calculateLifestyleScore(assessment);

      expect(Number.isInteger(scores.overall)).toBe(true);
      expect(Number.isInteger(scores.diet)).toBe(true);
      expect(Number.isInteger(scores.activity)).toBe(true);
      expect(Number.isInteger(scores.sleep)).toBe(true);
    });
  });
});
