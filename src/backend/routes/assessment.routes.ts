import { Router } from 'express';
import {
  submitAssessment,
  getAssessment,
  getUserAssessments,
  getAssessmentSummary,
  compareAssessments,
  assessmentIdValidation,
} from '../controllers/assessmentController';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { runValidation } from '../middleware/validation';
import { assessmentLimiter } from '../middleware/rateLimiter';

/**
 * Assessment Routes
 * /api/v1/assessment
 */

const router = Router();

// All routes require authentication
router.use(authenticate);

// Submit questionnaire for assessment
router.post(
  '/submit/:id',
  assessmentLimiter,
  runValidation(assessmentIdValidation),
  asyncHandler(submitAssessment)
);

// Get assessment summary
router.get('/summary', asyncHandler(getAssessmentSummary));

// Compare assessments
router.get('/compare', asyncHandler(compareAssessments));

// Get user's assessments
router.get('/history', asyncHandler(getUserAssessments));

// Get specific assessment
router.get(
  '/:id',
  runValidation(assessmentIdValidation),
  asyncHandler(getAssessment)
);

export default router;
