/**
 * Database Service Unit Tests
 */

import { DatabaseService } from '../../database/database';
import { AssessmentResult, RiskLevel } from '../../types/questionnaire';

describe('DatabaseService', () => {
  let db: DatabaseService;

  beforeEach(() => {
    // Use in-memory database for tests
    db = new DatabaseService(':memory:');
  });

  afterEach(() => {
    db.close();
  });

  describe('saveAssessment', () => {
    it('should save assessment to database', () => {
      const assessment: AssessmentResult = {
        id: 'test-id-123',
        overallScore: 45,
        riskLevel: 'moderate' as RiskLevel,
        categoryScores: [
          {
            category: 'dietary_habits',
            score: 20,
            maxScore: 50,
            riskLevel: 'moderate' as RiskLevel
          }
        ],
        recommendations: [
          {
            category: 'dietary_habits',
            priority: 'medium',
            title: 'Test Recommendation',
            description: 'Test description',
            actionItems: ['Action 1', 'Action 2']
          }
        ],
        submittedAt: new Date()
      };

      const responses = [{ questionId: 'dh_01', answer: '3-4' }];

      expect(() => db.saveAssessment(assessment, responses)).not.toThrow();
    });
  });

  describe('getAssessment', () => {
    it('should retrieve saved assessment by ID', () => {
      const assessment: AssessmentResult = {
        id: 'test-retrieve-123',
        overallScore: 30,
        riskLevel: 'moderate' as RiskLevel,
        categoryScores: [],
        recommendations: [],
        submittedAt: new Date()
      };

      db.saveAssessment(assessment, []);
      const retrieved = db.getAssessment('test-retrieve-123');

      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe('test-retrieve-123');
      expect(retrieved?.overallScore).toBe(30);
      expect(retrieved?.riskLevel).toBe('moderate');
    });

    it('should return null for non-existent assessment', () => {
      const retrieved = db.getAssessment('non-existent-id');
      expect(retrieved).toBeNull();
    });
  });

  describe('getAllAssessments', () => {
    it('should retrieve all assessments with pagination', () => {
      // Save multiple assessments
      for (let i = 0; i < 5; i++) {
        const assessment: AssessmentResult = {
          id: `test-${i}`,
          overallScore: i * 10,
          riskLevel: 'low' as RiskLevel,
          categoryScores: [],
          recommendations: [],
          submittedAt: new Date(Date.now() - i * 1000)
        };
        db.saveAssessment(assessment, []);
      }

      const all = db.getAllAssessments(10, 0);
      expect(all.length).toBe(5);
    });

    it('should respect pagination limits', () => {
      for (let i = 0; i < 10; i++) {
        const assessment: AssessmentResult = {
          id: `test-page-${i}`,
          overallScore: i * 5,
          riskLevel: 'low' as RiskLevel,
          categoryScores: [],
          recommendations: [],
          submittedAt: new Date()
        };
        db.saveAssessment(assessment, []);
      }

      const firstPage = db.getAllAssessments(5, 0);
      const secondPage = db.getAllAssessments(5, 5);

      expect(firstPage.length).toBe(5);
      expect(secondPage.length).toBe(5);
      expect(firstPage[0].id).not.toBe(secondPage[0].id);
    });

    it('should return assessments in descending order by submission date', () => {
      const now = Date.now();
      for (let i = 0; i < 3; i++) {
        const assessment: AssessmentResult = {
          id: `test-order-${i}`,
          overallScore: 10,
          riskLevel: 'low' as RiskLevel,
          categoryScores: [],
          recommendations: [],
          submittedAt: new Date(now + i * 1000)
        };
        db.saveAssessment(assessment, []);
      }

      const assessments = db.getAllAssessments(10, 0);
      
      expect(assessments[0].id).toBe('test-order-2');
      expect(assessments[1].id).toBe('test-order-1');
      expect(assessments[2].id).toBe('test-order-0');
    });
  });

  describe('getStatistics', () => {
    it('should return correct statistics', () => {
      const assessments: AssessmentResult[] = [
        {
          id: 'stat-1',
          overallScore: 20,
          riskLevel: 'low' as RiskLevel,
          categoryScores: [],
          recommendations: [],
          submittedAt: new Date()
        },
        {
          id: 'stat-2',
          overallScore: 60,
          riskLevel: 'high' as RiskLevel,
          categoryScores: [],
          recommendations: [],
          submittedAt: new Date()
        },
        {
          id: 'stat-3',
          overallScore: 80,
          riskLevel: 'very_high' as RiskLevel,
          categoryScores: [],
          recommendations: [],
          submittedAt: new Date()
        }
      ];

      assessments.forEach(a => db.saveAssessment(a, []));

      const stats = db.getStatistics();

      expect(stats.totalAssessments).toBe(3);
      expect(stats.averageScore).toBe(Math.round((20 + 60 + 80) / 3));
      expect(stats.riskDistribution.low).toBe(1);
      expect(stats.riskDistribution.high).toBe(1);
      expect(stats.riskDistribution.very_high).toBe(1);
    });

    it('should return zero statistics for empty database', () => {
      const stats = db.getStatistics();

      expect(stats.totalAssessments).toBe(0);
      expect(stats.averageScore).toBe(0);
      expect(Object.keys(stats.riskDistribution).length).toBe(0);
    });
  });
});
