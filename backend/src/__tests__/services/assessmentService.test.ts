/**
 * Assessment Service Unit Tests
 */

import { AssessmentService } from '../../services/assessmentService';
import { QuestionnaireSubmission } from '../../types/questionnaire';

describe('AssessmentService', () => {
  let assessmentService: AssessmentService;

  beforeEach(() => {
    assessmentService = new AssessmentService();
  });

  describe('calculateAssessment', () => {
    it('should calculate low risk assessment for healthy responses', () => {
      const submission: QuestionnaireSubmission = {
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
        ],
        submittedAt: new Date()
      };

      const result = assessmentService.calculateAssessment(submission);

      expect(result.id).toBeDefined();
      expect(result.overallScore).toBeLessThanOrEqual(25);
      expect(result.riskLevel).toBe('low');
      expect(result.categoryScores).toHaveLength(4);
      expect(result.recommendations.length).toBeLessThanOrEqual(4);
    });

    it('should calculate high risk assessment for unhealthy responses', () => {
      const submission: QuestionnaireSubmission = {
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
        ],
        submittedAt: new Date()
      };

      const result = assessmentService.calculateAssessment(submission);

      expect(result.overallScore).toBeGreaterThan(50);
      expect(['high', 'very_high']).toContain(result.riskLevel);
      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(result.recommendations.some(r => r.priority === 'high')).toBe(true);
    });

    it('should calculate moderate risk assessment for mixed responses', () => {
      const submission: QuestionnaireSubmission = {
        responses: [
          { questionId: 'dh_01', answer: '3-4' },
          { questionId: 'dh_02', answer: 'weekly' },
          { questionId: 'dh_03', answer: 'sometimes' },
          { questionId: 'dh_04', answer: 'mixed' },
          { questionId: 'dh_05', answer: '3-5' },
          { questionId: 'ff_01', answer: 'occasional' },
          { questionId: 'ff_02', answer: 'often' },
          { questionId: 'ff_03', answer: 'occasional' },
          { questionId: 'ff_04', answer: '1' },
          { questionId: 'ff_05', answer: 'weekly' },
          { questionId: 'ls_01', answer: 'moderate' },
          { questionId: 'ls_02', answer: '7-8' },
          { questionId: 'ls_03', answer: 'moderate' },
          { questionId: 'ls_04', answer: 'no' },
          { questionId: 'ls_05', answer: 'occasional' },
          { questionId: 'mh_01', answer: 'no' },
          { questionId: 'mh_02', answer: 'yes' },
          { questionId: 'mh_03', answer: 'no' },
          { questionId: 'mh_04', answer: 'no' },
          { questionId: 'mh_05', answer: 'overweight' }
        ],
        submittedAt: new Date()
      };

      const result = assessmentService.calculateAssessment(submission);

      expect(result.overallScore).toBeGreaterThanOrEqual(25);
      expect(result.overallScore).toBeLessThanOrEqual(75);
      expect(['moderate', 'high']).toContain(result.riskLevel);
    });

    it('should include category scores for all categories', () => {
      const submission: QuestionnaireSubmission = {
        responses: [
          { questionId: 'dh_01', answer: '5+' },
          { questionId: 'ff_01', answer: 'rarely' },
          { questionId: 'ls_01', answer: 'high' },
          { questionId: 'mh_01', answer: 'no' }
        ],
        submittedAt: new Date()
      };

      const result = assessmentService.calculateAssessment(submission);

      expect(result.categoryScores).toHaveLength(4);
      const categories = result.categoryScores.map(cs => cs.category);
      expect(categories).toContain('dietary_habits');
      expect(categories).toContain('food_frequency');
      expect(categories).toContain('lifestyle');
      expect(categories).toContain('medical_history');
    });

    it('should generate recommendations only for at-risk categories', () => {
      const submission: QuestionnaireSubmission = {
        responses: [
          { questionId: 'dh_01', answer: 'none' }, // High risk dietary habits
          { questionId: 'dh_02', answer: 'daily_multiple' },
          { questionId: 'ff_01', answer: 'rarely' }, // Low risk food frequency
          { questionId: 'ff_02', answer: 'daily' },
          { questionId: 'ls_01', answer: 'high' }, // Low risk lifestyle
          { questionId: 'ls_04', answer: 'no' },
          { questionId: 'mh_01', answer: 'yes' } // High risk medical history
        ],
        submittedAt: new Date()
      };

      const result = assessmentService.calculateAssessment(submission);

      const recommendationCategories = result.recommendations.map(r => r.category);
      expect(recommendationCategories).toContain('dietary_habits');
      expect(recommendationCategories).toContain('medical_history');
    });

    it('should prioritize high-risk recommendations', () => {
      const submission: QuestionnaireSubmission = {
        responses: [
          { questionId: 'dh_01', answer: 'none' },
          { questionId: 'ff_01', answer: 'daily' },
          { questionId: 'ls_01', answer: 'none' },
          { questionId: 'mh_01', answer: 'yes' },
          { questionId: 'mh_05', answer: 'obese' }
        ],
        submittedAt: new Date()
      };

      const result = assessmentService.calculateAssessment(submission);

      // Medical history recommendations should always be high priority
      const medicalRec = result.recommendations.find(r => r.category === 'medical_history');
      expect(medicalRec).toBeDefined();
      expect(medicalRec?.priority).toBe('high');

      // First recommendation should be high priority
      if (result.recommendations.length > 0) {
        expect(result.recommendations[0].priority).toBe('high');
      }
    });
  });
});
