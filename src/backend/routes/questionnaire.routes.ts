import { Router } from 'express';
import {
  getQuestions,
  getQuestionsForStepHandler,
  startQuestionnaire,
  saveProgress,
  getQuestionnaire,
  getUserQuestionnaires,
  completeQuestionnaire,
  saveProgressValidation,
} from '../controllers/questionnaireController';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { runValidation } from '../middleware/validation';

/**
 * Questionnaire Routes
 * /api/v1/questionnaire
 */

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all questions
router.get('/questions', asyncHandler(getQuestions));

// Get questions for specific step
router.get('/questions/step/:step', asyncHandler(getQuestionsForStepHandler));

// Start new questionnaire
router.post('/start', asyncHandler(startQuestionnaire));

// Get user's questionnaires
router.get('/history', asyncHandler(getUserQuestionnaires));

// Get specific questionnaire
router.get('/:id', asyncHandler(getQuestionnaire));

// Save progress
router.put(
  '/:id/progress',
  runValidation(saveProgressValidation),
  asyncHandler(saveProgress)
);

// Complete questionnaire
router.post('/:id/complete', asyncHandler(completeQuestionnaire));

export default router;
