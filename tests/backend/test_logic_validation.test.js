/**
 * @jest-environment node
 * @group unit
 * 
 * Business Logic Unit Tests - Validation
 * Tests validation logic independently of API routes
 */

import {
  validateLifestyleAssessment,
  DietSchema,
  ActivitySchema,
  SleepSchema,
} from '../../src/server/models/lifestyleAssessment.js';
import {
  validAssessmentData,
  invalidAssessmentSamples,
  generateUUID,
} from './conftest.js';

describe('Lifestyle Assessment Validation Logic', () => {
  describe('validateLifestyleAssessment', () => {
    describe('Valid Data', () => {
      it('should validate correct assessment data', () => {
        const result = validateLifestyleAssessment(validAssessmentData);

        expect(result.success).toBe(true);
        expect(result.data).toBeDefined();
        expect(result.errors).toBeUndefined();
      });

      it('should validate assessment with optional userId', () => {
        const dataWithUserId = {
          ...validAssessmentData,
          userId: generateUUID(),
        };

        const result = validateLifestyleAssessment(dataWithUserId);

        expect(result.success).toBe(true);
        expect(result.data.userId).toBeDefined();
      });

      it('should validate assessment with all optional fields', () => {
        const completeData = {
          ...validAssessmentData,
          userId: generateUUID(),
          diet: {
            ...validAssessmentData.diet,
            meals: 3,
            calories: 2000,
            notes: 'Balanced diet',
          },
          activity: {
            ...validAssessmentData.activity,
            steps: 10000,
            exerciseType: 'cardio',
            sedentaryTime: 300,
            activeMinutes: 60,
            notes: 'Morning jog',
          },
          sleep: {
            ...validAssessmentData.sleep,
            bedtime: '22:00',
            wakeTime: '06:00',
            interruptions: 1,
            napDuration: 30,
            notes: 'Restful night',
          },
        };

        const result = validateLifestyleAssessment(completeData);

        expect(result.success).toBe(true);
        expect(result.data.diet.meals).toBe(3);
        expect(result.data.activity.steps).toBe(10000);
        expect(result.data.sleep.bedtime).toBe('22:00');
      });

      it('should accept minimum valid values', () => {
        const minData = {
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

        const result = validateLifestyleAssessment(minData);

        expect(result.success).toBe(true);
      });

      it('should accept maximum valid values', () => {
        const maxData = {
          date: new Date().toISOString(),
          diet: {
            waterIntake: 20,
            fruits: 20,
            vegetables: 20,
            proteins: 20,
            grains: 20,
            dairy: 20,
            sugaryDrinks: 20,
            fastFood: 20,
          },
          activity: {
            exerciseDuration: 1440,
          },
          sleep: {
            duration: 24,
            quality: 'excellent',
          },
        };

        const result = validateLifestyleAssessment(maxData);

        expect(result.success).toBe(true);
      });
    });

    describe('Invalid Data', () => {
      it('should reject missing date', () => {
        const result = validateLifestyleAssessment(invalidAssessmentSamples.missingDate);

        expect(result.success).toBe(false);
        expect(result.errors).toBeDefined();
        expect(result.errors.length).toBeGreaterThan(0);
      });

      it('should reject invalid date format', () => {
        const result = validateLifestyleAssessment(invalidAssessmentSamples.invalidDateFormat);

        expect(result.success).toBe(false);
        expect(result.errors).toBeDefined();
      });

      it('should reject water intake exceeding maximum', () => {
        const result = validateLifestyleAssessment(invalidAssessmentSamples.invalidWaterIntake);

        expect(result.success).toBe(false);
        expect(result.errors).toBeDefined();
        expect(result.errors.some(e => e.field.includes('waterIntake'))).toBe(true);
      });

      it('should reject negative values', () => {
        const result = validateLifestyleAssessment(invalidAssessmentSamples.negativeValues);

        expect(result.success).toBe(false);
        expect(result.errors).toBeDefined();
      });

      it('should reject invalid sleep quality', () => {
        const result = validateLifestyleAssessment(invalidAssessmentSamples.invalidSleepQuality);

        expect(result.success).toBe(false);
        expect(result.errors).toBeDefined();
        expect(result.errors.some(e => e.field.includes('quality'))).toBe(true);
      });

      it('should reject invalid intensity', () => {
        const result = validateLifestyleAssessment(invalidAssessmentSamples.invalidIntensity);

        expect(result.success).toBe(false);
        expect(result.errors).toBeDefined();
      });

      it('should reject invalid exercise type', () => {
        const result = validateLifestyleAssessment(invalidAssessmentSamples.invalidExerciseType);

        expect(result.success).toBe(false);
        expect(result.errors).toBeDefined();
      });

      it('should reject missing required fields', () => {
        const result = validateLifestyleAssessment(invalidAssessmentSamples.missingRequiredFields);

        expect(result.success).toBe(false);
        expect(result.errors).toBeDefined();
        expect(result.errors.length).toBeGreaterThan(0);
      });

      it('should reject empty object', () => {
        const result = validateLifestyleAssessment({});

        expect(result.success).toBe(false);
        expect(result.errors).toBeDefined();
      });

      it('should reject null input', () => {
        const result = validateLifestyleAssessment(null);

        expect(result.success).toBe(false);
      });

      it('should reject undefined input', () => {
        const result = validateLifestyleAssessment(undefined);

        expect(result.success).toBe(false);
      });
    });

    describe('Boundary Values', () => {
      it('should accept value at lower boundary', () => {
        const data = {
          ...validAssessmentData,
          diet: { ...validAssessmentData.diet, waterIntake: 0 },
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(true);
      });

      it('should accept value at upper boundary', () => {
        const data = {
          ...validAssessmentData,
          diet: { ...validAssessmentData.diet, waterIntake: 20 },
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(true);
      });

      it('should reject value exceeding upper boundary', () => {
        const data = {
          ...validAssessmentData,
          diet: { ...validAssessmentData.diet, waterIntake: 21 },
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(false);
      });

      it('should accept notes at max length (500 chars)', () => {
        const maxLengthNote = 'a'.repeat(500);
        const data = {
          ...validAssessmentData,
          diet: { ...validAssessmentData.diet, notes: maxLengthNote },
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(true);
      });

      it('should reject notes exceeding max length', () => {
        const tooLongNote = 'a'.repeat(501);
        const data = {
          ...validAssessmentData,
          diet: { ...validAssessmentData.diet, notes: tooLongNote },
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(false);
      });
    });

    describe('Data Type Validation', () => {
      it('should reject string for numeric field', () => {
        const data = {
          ...validAssessmentData,
          diet: { ...validAssessmentData.diet, waterIntake: 'not-a-number' },
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(false);
      });

      it('should reject number for string field', () => {
        const data = {
          ...validAssessmentData,
          sleep: { ...validAssessmentData.sleep, quality: 123 },
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(false);
      });

      it('should accept valid UUID format', () => {
        const data = {
          ...validAssessmentData,
          userId: generateUUID(),
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(true);
      });

      it('should reject invalid UUID format', () => {
        const data = {
          ...validAssessmentData,
          userId: 'not-a-uuid',
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(false);
      });
    });

    describe('Time Format Validation', () => {
      it('should accept valid bedtime format (HH:MM)', () => {
        const data = {
          ...validAssessmentData,
          sleep: { ...validAssessmentData.sleep, bedtime: '22:30' },
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(true);
      });

      it('should accept single digit hours', () => {
        const data = {
          ...validAssessmentData,
          sleep: { ...validAssessmentData.sleep, bedtime: '9:00' },
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(true);
      });

      it('should reject invalid time format', () => {
        const data = {
          ...validAssessmentData,
          sleep: { ...validAssessmentData.sleep, bedtime: '25:00' },
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(false);
      });

      it('should reject non-time string', () => {
        const data = {
          ...validAssessmentData,
          sleep: { ...validAssessmentData.sleep, bedtime: 'not-a-time' },
        };

        const result = validateLifestyleAssessment(data);

        expect(result.success).toBe(false);
      });
    });

    describe('Error Messages', () => {
      it('should provide descriptive error messages', () => {
        const result = validateLifestyleAssessment({});

        expect(result.success).toBe(false);
        expect(result.errors).toBeDefined();
        expect(result.errors.length).toBeGreaterThan(0);
        result.errors.forEach(error => {
          expect(error).toHaveProperty('field');
          expect(error).toHaveProperty('message');
          expect(typeof error.field).toBe('string');
          expect(typeof error.message).toBe('string');
        });
      });

      it('should include field path in error', () => {
        const result = validateLifestyleAssessment(invalidAssessmentSamples.invalidWaterIntake);

        expect(result.success).toBe(false);
        const waterIntakeError = result.errors.find(e => e.field.includes('waterIntake'));
        expect(waterIntakeError).toBeDefined();
      });

      it('should return multiple errors for multiple invalid fields', () => {
        const multipleErrors = {
          date: 'invalid-date',
          diet: {
            waterIntake: 100, // exceeds max
            fruits: -5, // negative
          },
          activity: {
            exerciseDuration: 'invalid', // wrong type
          },
          sleep: {
            duration: 'invalid', // wrong type
            quality: 'invalid', // invalid enum
          },
        };

        const result = validateLifestyleAssessment(multipleErrors);

        expect(result.success).toBe(false);
        expect(result.errors.length).toBeGreaterThan(3);
      });
    });
  });

  describe('Individual Schema Validation', () => {
    describe('DietSchema', () => {
      it('should validate valid diet data', () => {
        const validDiet = {
          waterIntake: 2.5,
          fruits: 3,
          vegetables: 4,
          proteins: 2,
          grains: 3,
          dairy: 2,
          sugaryDrinks: 0,
          fastFood: 0,
        };

        expect(() => DietSchema.parse(validDiet)).not.toThrow();
      });

      it('should reject invalid diet data', () => {
        const invalidDiet = {
          waterIntake: 25, // exceeds max
          fruits: 3,
          vegetables: 4,
          proteins: 2,
          grains: 3,
          dairy: 2,
          sugaryDrinks: 0,
          fastFood: 0,
        };

        expect(() => DietSchema.parse(invalidDiet)).toThrow();
      });
    });

    describe('ActivitySchema', () => {
      it('should validate valid activity data', () => {
        const validActivity = {
          exerciseDuration: 30,
          intensity: 'moderate',
        };

        expect(() => ActivitySchema.parse(validActivity)).not.toThrow();
      });

      it('should reject invalid activity intensity', () => {
        const invalidActivity = {
          exerciseDuration: 30,
          intensity: 'invalid',
        };

        expect(() => ActivitySchema.parse(invalidActivity)).toThrow();
      });

      it('should accept all valid exercise types', () => {
        const exerciseTypes = ['cardio', 'strength', 'flexibility', 'sports', 'mixed', 'none'];

        exerciseTypes.forEach(type => {
          const activity = {
            exerciseDuration: 30,
            exerciseType: type,
          };
          expect(() => ActivitySchema.parse(activity)).not.toThrow();
        });
      });

      it('should accept all valid intensity levels', () => {
        const intensities = ['low', 'moderate', 'high'];

        intensities.forEach(intensity => {
          const activity = {
            exerciseDuration: 30,
            intensity,
          };
          expect(() => ActivitySchema.parse(activity)).not.toThrow();
        });
      });
    });

    describe('SleepSchema', () => {
      it('should validate valid sleep data', () => {
        const validSleep = {
          duration: 8,
          quality: 'good',
        };

        expect(() => SleepSchema.parse(validSleep)).not.toThrow();
      });

      it('should reject invalid sleep quality', () => {
        const invalidSleep = {
          duration: 8,
          quality: 'invalid',
        };

        expect(() => SleepSchema.parse(invalidSleep)).toThrow();
      });

      it('should accept all valid quality levels', () => {
        const qualities = ['poor', 'fair', 'good', 'excellent'];

        qualities.forEach(quality => {
          const sleep = {
            duration: 8,
            quality,
          };
          expect(() => SleepSchema.parse(sleep)).not.toThrow();
        });
      });

      it('should validate time format for bedtime', () => {
        const validSleep = {
          duration: 8,
          quality: 'good',
          bedtime: '22:30',
        };

        expect(() => SleepSchema.parse(validSleep)).not.toThrow();
      });

      it('should validate time format for wakeTime', () => {
        const validSleep = {
          duration: 8,
          quality: 'good',
          wakeTime: '06:30',
        };

        expect(() => SleepSchema.parse(validSleep)).not.toThrow();
      });
    });
  });
});
