import { Response } from 'express';
import { body, param } from 'express-validator';
import mongoose from 'mongoose';
import { QuestionnaireModel } from '../models/Questionnaire';
import { AuthRequest } from '../middleware/auth';
import { ApiError, NotFoundError, AuthenticationError } from '../utils/errors';
import {
  QUESTIONS,
  TOTAL_STEPS,
  getQuestionsForStep,
  getCategoryForStep,
} from '../config/questions';
import { SaveProgressRequest, QuestionnaireResponse } from '../../shared/types';

/**
 * Questionnaire Controller
 * Manages questionnaire lifecycle, progress saving, and response handling
 */

/**
 * Get all questions
 */
export const getQuestions = async (req: AuthRequest, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    data: {
      questions: QUESTIONS,
      totalSteps: TOTAL_STEPS,
    },
    timestamp: new Date(),
  });
};

/**
 * Get questions for a specific step
 */
export const getQuestionsForStepHandler = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const step = parseInt(req.params.step);

  if (isNaN(step) || step < 0 || step >= TOTAL_STEPS) {
    throw new ApiError('Invalid step number', 400);
  }

  const questions = getQuestionsForStep(step);
  const category = getCategoryForStep(step);

  res.status(200).json({
    success: true,
    data: {
      step,
      category,
      questions,
      totalSteps: TOTAL_STEPS,
    },
    timestamp: new Date(),
  });
};

/**
 * Start new questionnaire
 */
export const startQuestionnaire = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AuthenticationError();
  }

  // Check if user has an incomplete questionnaire
  const existingQuestionnaire = await QuestionnaireModel.findOne({
    userId: req.user.id,
    status: { $in: ['not_started', 'in_progress'] },
  }).sort({ createdAt: -1 });

  if (existingQuestionnaire) {
    // Return existing questionnaire
    res.status(200).json({
      success: true,
      data: existingQuestionnaire.toJSON(),
      message: 'Continuing existing questionnaire',
      timestamp: new Date(),
    });
    return;
  }

  // Create new questionnaire
  const questionnaire = await QuestionnaireModel.create({
    userId: req.user.id,
    responses: new Map(),
    currentStep: 0,
    totalSteps: TOTAL_STEPS,
    progress: 0,
    status: 'in_progress',
    isComplete: false,
    startedAt: new Date(),
    version: '1.0.0',
    metadata: {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    },
  });

  res.status(201).json({
    success: true,
    data: questionnaire.toJSON(),
    timestamp: new Date(),
  });
};

/**
 * Save questionnaire progress
 */
export const saveProgress = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AuthenticationError();
  }

  const questionnaireId = req.params.id;
  const { responses, currentStep, progress }: SaveProgressRequest = req.body;

  // Validate questionnaire ID
  if (!mongoose.Types.ObjectId.isValid(questionnaireId)) {
    throw new ApiError('Invalid questionnaire ID', 400);
  }

  // Find questionnaire
  const questionnaire = await QuestionnaireModel.findOne({
    _id: questionnaireId,
    userId: req.user.id,
  });

  if (!questionnaire) {
    throw new NotFoundError('Questionnaire');
  }

  // Check if already submitted
  if (questionnaire.status === 'submitted') {
    throw new ApiError('Questionnaire already submitted', 400);
  }

  // Convert responses object to Map
  const responsesMap = new Map(Object.entries(responses));

  // Update questionnaire
  questionnaire.responses = responsesMap;
  questionnaire.currentStep = currentStep;
  questionnaire.progress = progress;
  questionnaire.status = 'in_progress';

  await questionnaire.save();

  res.status(200).json({
    success: true,
    data: {
      saved: true,
      timestamp: questionnaire.lastSaved,
      nextStep: currentStep < TOTAL_STEPS - 1 ? currentStep + 1 : null,
    },
    timestamp: new Date(),
  });
};

/**
 * Get questionnaire by ID
 */
export const getQuestionnaire = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AuthenticationError();
  }

  const questionnaireId = req.params.id;

  // Validate questionnaire ID
  if (!mongoose.Types.ObjectId.isValid(questionnaireId)) {
    throw new ApiError('Invalid questionnaire ID', 400);
  }

  const questionnaire = await QuestionnaireModel.findOne({
    _id: questionnaireId,
    userId: req.user.id,
  });

  if (!questionnaire) {
    throw new NotFoundError('Questionnaire');
  }

  res.status(200).json({
    success: true,
    data: questionnaire.toJSON(),
    timestamp: new Date(),
  });
};

/**
 * Get user's questionnaire history
 */
export const getUserQuestionnaires = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AuthenticationError();
  }

  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const [questionnaires, total] = await Promise.all([
    QuestionnaireModel.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    QuestionnaireModel.countDocuments({ userId: req.user.id }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      items: questionnaires.map((q) => q.toJSON()),
      total,
      page,
      pageSize: limit,
      totalPages: Math.ceil(total / limit),
    },
    timestamp: new Date(),
  });
};

/**
 * Complete questionnaire (mark as ready for submission)
 */
export const completeQuestionnaire = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AuthenticationError();
  }

  const questionnaireId = req.params.id;

  // Validate questionnaire ID
  if (!mongoose.Types.ObjectId.isValid(questionnaireId)) {
    throw new ApiError('Invalid questionnaire ID', 400);
  }

  const questionnaire = await QuestionnaireModel.findOne({
    _id: questionnaireId,
    userId: req.user.id,
  });

  if (!questionnaire) {
    throw new NotFoundError('Questionnaire');
  }

  // Check if all required questions are answered
  const requiredQuestions = QUESTIONS.filter((q) => q.required);
  const answeredQuestionIds = Array.from(questionnaire.responses.keys());
  const missingQuestions = requiredQuestions.filter(
    (q) => !answeredQuestionIds.includes(q.id)
  );

  if (missingQuestions.length > 0) {
    throw new ApiError(
      `Missing required questions: ${missingQuestions.map((q) => q.id).join(', ')}`,
      400
    );
  }

  // Mark as completed
  questionnaire.status = 'completed';
  questionnaire.isComplete = true;
  questionnaire.completedAt = new Date();
  questionnaire.progress = 100;

  await questionnaire.save();

  res.status(200).json({
    success: true,
    data: questionnaire.toJSON(),
    message: 'Questionnaire completed successfully',
    timestamp: new Date(),
  });
};

/**
 * Validation rules
 */
export const saveProgressValidation = [
  param('id').isMongoId().withMessage('Invalid questionnaire ID'),
  body('responses').isObject().withMessage('Responses must be an object'),
  body('currentStep').isInt({ min: 0 }).withMessage('Invalid current step'),
  body('progress').isFloat({ min: 0, max: 100 }).withMessage('Invalid progress value'),
];
