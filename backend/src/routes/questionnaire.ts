/**
 * Questionnaire routes
 */

import { Router, Request, Response } from 'express';
import { QUESTIONNAIRE_QUESTIONS, QUESTIONNAIRE_METADATA } from '../config/questions';
import { assessmentService } from '../services/assessmentService';
import { db } from '../database/database';
import { validate } from '../middleware/validation';
import { QuestionnaireSubmissionSchema } from '../validation/schemas';
import { logger } from '../utils/logger';

const router = Router();

/**
 * GET /api/questionnaire
 * Get all questionnaire questions and metadata
 */
router.get('/', (_req: Request, res: Response): void => {
  try {
    res.json({
      metadata: QUESTIONNAIRE_METADATA,
      questions: QUESTIONNAIRE_QUESTIONS
    });
  } catch (error) {
    logger.error('Error fetching questionnaire:', error);
    res.status(500).json({ error: 'Failed to fetch questionnaire' });
  }
});

/**
 * POST /api/questionnaire/submit
 * Submit questionnaire responses and get assessment
 */
router.post(
  '/submit',
  validate(QuestionnaireSubmissionSchema),
  (req: Request, res: Response): void => {
    try {
      const submission = req.body;
      submission.submittedAt = new Date();

      // Validate all required questions are answered
      const requiredQuestions = QUESTIONNAIRE_QUESTIONS.filter(q => q.validation?.required);
      const answeredQuestionIds = new Set(submission.responses.map((r: { questionId: string }) => r.questionId));
      
      const missingQuestions = requiredQuestions.filter(q => !answeredQuestionIds.has(q.id));
      
      if (missingQuestions.length > 0) {
        res.status(400).json({
          error: 'Missing required questions',
          missing: missingQuestions.map(q => ({ id: q.id, text: q.text }))
        });
        return;
      }

      // Calculate assessment
      const assessment = assessmentService.calculateAssessment(submission);

      // Save to database
      db.saveAssessment(assessment, submission.responses);

      logger.info(`Assessment completed: ${assessment.id}, Risk Level: ${assessment.riskLevel}`);

      res.status(201).json(assessment);
    } catch (error) {
      logger.error('Error submitting questionnaire:', error);
      res.status(500).json({ error: 'Failed to process submission' });
    }
  }
);

/**
 * GET /api/questionnaire/assessment/:id
 * Get a specific assessment by ID
 */
router.get('/assessment/:id', (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const assessment = db.getAssessment(id);

    if (!assessment) {
      res.status(404).json({ error: 'Assessment not found' });
      return;
    }

    res.json(assessment);
  } catch (error) {
    logger.error('Error fetching assessment:', error);
    res.status(500).json({ error: 'Failed to fetch assessment' });
  }
});

/**
 * GET /api/questionnaire/assessments
 * Get all assessments with pagination
 */
router.get('/assessments', (req: Request, res: Response): void => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const assessments = db.getAllAssessments(limit, offset);

    res.json({
      assessments,
      pagination: {
        limit,
        offset,
        count: assessments.length
      }
    });
  } catch (error) {
    logger.error('Error fetching assessments:', error);
    res.status(500).json({ error: 'Failed to fetch assessments' });
  }
});

/**
 * GET /api/questionnaire/statistics
 * Get assessment statistics
 */
router.get('/statistics', (_req: Request, res: Response): void => {
  try {
    const statistics = db.getStatistics();
    res.json(statistics);
  } catch (error) {
    logger.error('Error fetching statistics:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

export default router;
