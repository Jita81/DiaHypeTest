import express from 'express';
import {
  validateLifestyleAssessment,
  calculateLifestyleScore,
  generateRecommendations,
} from '../models/lifestyleAssessment.js';
import { asyncHandler, ValidationError } from '../middleware/errorHandler.js';

const router = express.Router();

// In-memory storage (in production, use a database)
const assessments = new Map();

/**
 * POST /api/lifestyle/assessment
 * Create a new lifestyle assessment
 */
router.post('/assessment', asyncHandler(async (req, res) => {
  // Validate request body
  const validation = validateLifestyleAssessment(req.body);
  
  if (!validation.success) {
    throw new ValidationError('Validation failed', validation.errors);
  }

  const assessment = validation.data;
  
  // Calculate scores
  const scores = calculateLifestyleScore(assessment);
  
  // Generate recommendations
  const recommendations = generateRecommendations(assessment, scores);

  // Generate unique ID
  const id = `assessment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  // Store assessment
  const result = {
    id,
    ...assessment,
    scores,
    recommendations,
    createdAt: new Date().toISOString(),
  };
  
  assessments.set(id, result);

  res.status(201).json({
    success: true,
    data: result,
  });
}));

/**
 * GET /api/lifestyle/assessment/:id
 * Retrieve a specific assessment
 */
router.get('/assessment/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const assessment = assessments.get(id);
  
  if (!assessment) {
    return res.status(404).json({
      success: false,
      error: 'Assessment not found',
    });
  }

  res.json({
    success: true,
    data: assessment,
  });
}));

/**
 * GET /api/lifestyle/assessments
 * Retrieve all assessments (with optional filtering)
 */
router.get('/assessments', asyncHandler(async (req, res) => {
  const { userId, startDate, endDate, limit = 100 } = req.query;
  
  let results = Array.from(assessments.values());
  
  // Filter by userId if provided
  if (userId) {
    results = results.filter(a => a.userId === userId);
  }
  
  // Filter by date range if provided
  if (startDate) {
    results = results.filter(a => new Date(a.date) >= new Date(startDate));
  }
  if (endDate) {
    results = results.filter(a => new Date(a.date) <= new Date(endDate));
  }
  
  // Sort by date (most recent first)
  results.sort((a, b) => new Date(b.date) - new Date(a.date));
  
  // Apply limit
  results = results.slice(0, parseInt(limit));

  res.json({
    success: true,
    data: results,
    count: results.length,
  });
}));

/**
 * DELETE /api/lifestyle/assessment/:id
 * Delete a specific assessment
 */
router.delete('/assessment/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const deleted = assessments.delete(id);
  
  if (!deleted) {
    return res.status(404).json({
      success: false,
      error: 'Assessment not found',
    });
  }

  res.json({
    success: true,
    message: 'Assessment deleted successfully',
  });
}));

/**
 * GET /api/lifestyle/trends
 * Get lifestyle trends over time
 */
router.get('/trends', asyncHandler(async (req, res) => {
  const { userId, days = 30 } = req.query;
  
  let results = Array.from(assessments.values());
  
  // Filter by userId if provided
  if (userId) {
    results = results.filter(a => a.userId === userId);
  }
  
  // Filter by date range (last N days)
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days));
  results = results.filter(a => new Date(a.date) >= startDate);
  
  // Sort by date
  results.sort((a, b) => new Date(a.date) - new Date(b.date));
  
  // Calculate trends
  const trends = {
    dates: results.map(r => r.date),
    overallScores: results.map(r => r.scores.overall),
    dietScores: results.map(r => r.scores.diet),
    activityScores: results.map(r => r.scores.activity),
    sleepScores: results.map(r => r.scores.sleep),
    averages: {
      overall: results.reduce((sum, r) => sum + r.scores.overall, 0) / results.length || 0,
      diet: results.reduce((sum, r) => sum + r.scores.diet, 0) / results.length || 0,
      activity: results.reduce((sum, r) => sum + r.scores.activity, 0) / results.length || 0,
      sleep: results.reduce((sum, r) => sum + r.scores.sleep, 0) / results.length || 0,
    },
  };

  res.json({
    success: true,
    data: trends,
  });
}));

export default router;
