/**
 * Backend Test Configuration and Shared Fixtures
 * 
 * This file contains shared test fixtures, utilities, and setup/teardown logic
 * for backend tests.
 */

import app from '../../src/server/index.js';

/**
 * Sample valid assessment data for tests
 */
export const validAssessmentData = {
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

/**
 * Sample assessment with excellent habits
 */
export const excellentAssessmentData = {
  date: new Date().toISOString(),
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
    intensity: 'high',
    steps: 12000,
    sedentaryTime: 180,
  },
  sleep: {
    duration: 8,
    quality: 'excellent',
    interruptions: 0,
  },
};

/**
 * Sample assessment with poor habits
 */
export const poorAssessmentData = {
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
    intensity: 'low',
    steps: 1000,
    sedentaryTime: 600,
  },
  sleep: {
    duration: 4,
    quality: 'poor',
    interruptions: 5,
  },
};

/**
 * Sample assessment with edge case values
 */
export const edgeCaseAssessmentData = {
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

/**
 * Invalid assessment data samples for validation testing
 */
export const invalidAssessmentSamples = {
  missingDate: {
    diet: validAssessmentData.diet,
    activity: validAssessmentData.activity,
    sleep: validAssessmentData.sleep,
  },
  invalidWaterIntake: {
    ...validAssessmentData,
    diet: { ...validAssessmentData.diet, waterIntake: 25 }, // exceeds max
  },
  invalidSleepQuality: {
    ...validAssessmentData,
    sleep: { ...validAssessmentData.sleep, quality: 'invalid' },
  },
  negativeValues: {
    ...validAssessmentData,
    diet: { ...validAssessmentData.diet, waterIntake: -5 },
  },
  invalidDateFormat: {
    ...validAssessmentData,
    date: 'not-a-date',
  },
  missingRequiredFields: {
    date: new Date().toISOString(),
    diet: { waterIntake: 2 }, // missing required fields
  },
  invalidIntensity: {
    ...validAssessmentData,
    activity: { ...validAssessmentData.activity, intensity: 'invalid' },
  },
  invalidExerciseType: {
    ...validAssessmentData,
    activity: { ...validAssessmentData.activity, exerciseType: 'invalid' },
  },
};

/**
 * Create multiple assessments for testing list/trends endpoints
 */
export const createMultipleAssessments = (count = 5, userId = null) => {
  const assessments = [];
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    const assessment = {
      ...validAssessmentData,
      date: date.toISOString(),
      ...(userId && { userId }),
    };
    
    assessments.push(assessment);
  }
  
  return assessments;
};

/**
 * Helper to wait for async operations
 */
export const waitFor = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Helper to generate random UUID
 */
export const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

/**
 * App instance for testing
 */
export const testApp = app;

/**
 * Cleanup function to reset state between tests
 */
export const cleanup = () => {
  // Add any cleanup logic here
  // For example, clearing in-memory storage if exposed
};

export default {
  validAssessmentData,
  excellentAssessmentData,
  poorAssessmentData,
  edgeCaseAssessmentData,
  invalidAssessmentSamples,
  createMultipleAssessments,
  waitFor,
  generateUUID,
  testApp,
  cleanup,
};
