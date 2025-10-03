import { assessmentService } from '../../services/AssessmentService';
import { QuestionnaireResponse } from '../../../shared/types';

/**
 * AssessmentService Unit Tests
 */

describe('AssessmentService', () => {
  describe('calculateAssessment', () => {
    it('should calculate assessment for complete responses', async () => {
      const responses: Record<string, QuestionnaireResponse> = {
        protein_red_meat_frequency: {
          questionId: 'protein_red_meat_frequency',
          value: 'rarely',
          answeredAt: new Date(),
        },
        protein_red_meat_portion: {
          questionId: 'protein_red_meat_portion',
          value: 'small',
          answeredAt: new Date(),
        },
        vegetables_daily_servings: {
          questionId: 'vegetables_daily_servings',
          value: 5,
          answeredAt: new Date(),
        },
        fruits_daily_servings: {
          questionId: 'fruits_daily_servings',
          value: 3,
          answeredAt: new Date(),
        },
        hydration_water_daily: {
          questionId: 'hydration_water_daily',
          value: 8,
          answeredAt: new Date(),
        },
      };

      const result = await assessmentService.calculateAssessment(responses);

      expect(result).toHaveProperty('overallScore');
      expect(result).toHaveProperty('maxScore');
      expect(result).toHaveProperty('riskLevel');
      expect(result).toHaveProperty('categoryScores');
      expect(result).toHaveProperty('riskFactors');
      expect(result).toHaveProperty('recommendations');

      expect(result.overallScore).toBeGreaterThanOrEqual(0);
      expect(result.maxScore).toBeGreaterThan(0);
      expect(['low', 'medium', 'high', 'very_high']).toContain(result.riskLevel);
      expect(Array.isArray(result.categoryScores)).toBe(true);
      expect(Array.isArray(result.riskFactors)).toBe(true);
      expect(Array.isArray(result.recommendations)).toBe(true);
    });

    it('should generate recommendations based on risk factors', async () => {
      const responses: Record<string, QuestionnaireResponse> = {
        protein_processed_meat: {
          questionId: 'protein_processed_meat',
          value: 'daily',
          answeredAt: new Date(),
        },
        carbs_sugary_drinks: {
          questionId: 'carbs_sugary_drinks',
          value: 'multiple_daily',
          answeredAt: new Date(),
        },
        vegetables_daily_servings: {
          questionId: 'vegetables_daily_servings',
          value: 1,
          answeredAt: new Date(),
        },
      };

      const result = await assessmentService.calculateAssessment(responses);

      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(result.riskFactors.length).toBeGreaterThan(0);
      
      const highPriorityRecs = result.recommendations.filter(
        (r) => r.priority === 'high'
      );
      expect(highPriorityRecs.length).toBeGreaterThan(0);
    });

    it('should calculate category scores correctly', async () => {
      const responses: Record<string, QuestionnaireResponse> = {
        vegetables_daily_servings: {
          questionId: 'vegetables_daily_servings',
          value: 5,
          answeredAt: new Date(),
        },
      };

      const result = await assessmentService.calculateAssessment(responses);

      const vegetableScore = result.categoryScores.find(
        (c) => c.category === 'vegetables'
      );

      expect(vegetableScore).toBeDefined();
      expect(vegetableScore!.percentage).toBeGreaterThanOrEqual(0);
      expect(vegetableScore!.percentage).toBeLessThanOrEqual(100);
    });

    it('should handle empty responses gracefully', async () => {
      const responses: Record<string, QuestionnaireResponse> = {};

      const result = await assessmentService.calculateAssessment(responses);

      expect(result.overallScore).toBe(0);
      expect(result.riskLevel).toBe('low');
      expect(result.categoryScores.length).toBeGreaterThan(0);
    });
  });
});
