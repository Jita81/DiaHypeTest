import { Response } from 'express';
import { param } from 'express-validator';
import mongoose from 'mongoose';
import { AssessmentModel } from '../models/Assessment';
import { QuestionnaireModel } from '../models/Questionnaire';
import { AuthRequest } from '../middleware/auth';
import { assessmentService } from '../services/AssessmentService';
import { ApiError, NotFoundError, AuthenticationError } from '../utils/errors';
import { AssessmentResult, AssessmentSummary } from '../../shared/types';

/**
 * Assessment Controller
 * Handles assessment calculation, retrieval, and reporting
 */

/**
 * Submit questionnaire and calculate assessment
 */
export const submitAssessment = async (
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

  // Find questionnaire
  const questionnaire = await QuestionnaireModel.findOne({
    _id: questionnaireId,
    userId: req.user.id,
  });

  if (!questionnaire) {
    throw new NotFoundError('Questionnaire');
  }

  // Check if questionnaire is complete
  if (!questionnaire.isComplete) {
    throw new ApiError('Questionnaire is not completed', 400);
  }

  // Check if already submitted
  if (questionnaire.status === 'submitted') {
    // Find existing assessment
    const existingAssessment = await AssessmentModel.findOne({
      questionnaireId: questionnaire._id,
    });

    if (existingAssessment) {
      res.status(200).json({
        success: true,
        data: existingAssessment.toJSON(),
        message: 'Assessment already exists',
        timestamp: new Date(),
      });
      return;
    }
  }

  // Convert Map to object for assessment calculation
  const responses: any = {};
  questionnaire.responses.forEach((value, key) => {
    responses[key] = value;
  });

  // Calculate assessment
  const calculationStart = Date.now();
  const assessmentData = await assessmentService.calculateAssessment(responses);
  const calculationTime = Date.now() - calculationStart;

  // Save assessment
  const assessment = await AssessmentModel.create({
    userId: questionnaire.userId,
    questionnaireId: questionnaire._id,
    overallScore: assessmentData.overallScore,
    maxScore: assessmentData.maxScore,
    riskLevel: assessmentData.riskLevel,
    categoryScores: assessmentData.categoryScores,
    riskFactors: assessmentData.riskFactors,
    recommendations: assessmentData.recommendations,
    completedAt: new Date(),
    version: '1.0.0',
    metadata: {
      calculationTime,
      algorithmsUsed: ['frequency-weighted', 'category-based'],
    },
  });

  // Update questionnaire status
  questionnaire.status = 'submitted';
  await questionnaire.save();

  res.status(201).json({
    success: true,
    data: assessment.toJSON(),
    timestamp: new Date(),
  });
};

/**
 * Get assessment by ID
 */
export const getAssessment = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AuthenticationError();
  }

  const assessmentId = req.params.id;

  // Validate assessment ID
  if (!mongoose.Types.ObjectId.isValid(assessmentId)) {
    throw new ApiError('Invalid assessment ID', 400);
  }

  const assessment = await AssessmentModel.findOne({
    _id: assessmentId,
    userId: req.user.id,
  });

  if (!assessment) {
    throw new NotFoundError('Assessment');
  }

  res.status(200).json({
    success: true,
    data: assessment.toJSON(),
    timestamp: new Date(),
  });
};

/**
 * Get user's assessment history
 */
export const getUserAssessments = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AuthenticationError();
  }

  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const [assessments, total] = await Promise.all([
    AssessmentModel.find({ userId: req.user.id })
      .sort({ completedAt: -1 })
      .skip(skip)
      .limit(limit),
    AssessmentModel.countDocuments({ userId: req.user.id }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      items: assessments.map((a) => a.toJSON()),
      total,
      page,
      pageSize: limit,
      totalPages: Math.ceil(total / limit),
    },
    timestamp: new Date(),
  });
};

/**
 * Get assessment summary for user
 */
export const getAssessmentSummary = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AuthenticationError();
  }

  const assessments = await AssessmentModel.find({ userId: req.user.id })
    .sort({ completedAt: -1 })
    .limit(2);

  const totalAssessments = await AssessmentModel.countDocuments({
    userId: req.user.id,
  });

  if (assessments.length === 0) {
    res.status(200).json({
      success: true,
      data: {
        totalAssessments: 0,
        averageScore: 0,
      },
      timestamp: new Date(),
    });
    return;
  }

  // Calculate average score
  const allAssessments = await AssessmentModel.find({ userId: req.user.id });
  const averagePercentage =
    allAssessments.reduce(
      (sum, a) => sum + (a.overallScore / a.maxScore) * 100,
      0
    ) / allAssessments.length;

  const summary: AssessmentSummary = {
    totalAssessments,
    averageScore: Math.round(averagePercentage * 10) / 10,
    lastAssessment: {
      date: assessments[0].completedAt,
      score: Math.round(
        (assessments[0].overallScore / assessments[0].maxScore) * 100 * 10
      ) / 10,
      riskLevel: assessments[0].riskLevel,
    },
  };

  // Calculate improvement if there are multiple assessments
  if (assessments.length >= 2) {
    const currentPercentage =
      (assessments[0].overallScore / assessments[0].maxScore) * 100;
    const previousPercentage =
      (assessments[1].overallScore / assessments[1].maxScore) * 100;
    const scoreDelta = Math.round((currentPercentage - previousPercentage) * 10) / 10;

    let direction: 'improved' | 'declined' | 'stable' = 'stable';
    if (scoreDelta < -5) direction = 'improved'; // Lower score is better
    else if (scoreDelta > 5) direction = 'declined';

    summary.improvement = {
      scoreDelta,
      direction,
    };
  }

  res.status(200).json({
    success: true,
    data: summary,
    timestamp: new Date(),
  });
};

/**
 * Compare two assessments
 */
export const compareAssessments = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AuthenticationError();
  }

  const { assessment1Id, assessment2Id } = req.query;

  if (!assessment1Id || !assessment2Id) {
    throw new ApiError('Two assessment IDs are required', 400);
  }

  if (
    !mongoose.Types.ObjectId.isValid(assessment1Id as string) ||
    !mongoose.Types.ObjectId.isValid(assessment2Id as string)
  ) {
    throw new ApiError('Invalid assessment IDs', 400);
  }

  const [assessment1, assessment2] = await Promise.all([
    AssessmentModel.findOne({
      _id: assessment1Id,
      userId: req.user.id,
    }),
    AssessmentModel.findOne({
      _id: assessment2Id,
      userId: req.user.id,
    }),
  ]);

  if (!assessment1 || !assessment2) {
    throw new NotFoundError('Assessment');
  }

  // Calculate differences
  const overallDifference = {
    score: assessment2.overallScore - assessment1.overallScore,
    percentage:
      (assessment2.overallScore / assessment2.maxScore) * 100 -
      (assessment1.overallScore / assessment1.maxScore) * 100,
    riskLevelChange: {
      from: assessment1.riskLevel,
      to: assessment2.riskLevel,
    },
  };

  // Category differences
  const categoryComparisons = assessment1.categoryScores.map((cat1) => {
    const cat2 = assessment2.categoryScores.find((c) => c.category === cat1.category);
    
    return {
      category: cat1.category,
      score: {
        previous: cat1.score,
        current: cat2?.score || 0,
        change: (cat2?.score || 0) - cat1.score,
      },
      riskLevel: {
        previous: cat1.riskLevel,
        current: cat2?.riskLevel || 'low',
      },
    };
  });

  res.status(200).json({
    success: true,
    data: {
      assessment1: assessment1.toJSON(),
      assessment2: assessment2.toJSON(),
      comparison: {
        overall: overallDifference,
        categories: categoryComparisons,
      },
    },
    timestamp: new Date(),
  });
};

/**
 * Validation rules
 */
export const assessmentIdValidation = [
  param('id').isMongoId().withMessage('Invalid assessment ID'),
];
