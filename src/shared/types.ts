/**
 * Shared types and interfaces for the Diet Assessment Questionnaire System
 * Used across both frontend and backend
 */

// ============================================================================
// User Types
// ============================================================================

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserRegistration {
  email: string;
  password: string;
  name: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  expiresIn: string;
}

// ============================================================================
// Questionnaire Types
// ============================================================================

export type QuestionCategory = 
  | 'proteins' 
  | 'carbohydrates' 
  | 'fats' 
  | 'vegetables' 
  | 'fruits' 
  | 'dairy'
  | 'hydration'
  | 'eating_patterns';

export type QuestionType = 
  | 'frequency' 
  | 'portion' 
  | 'multiple_choice' 
  | 'number' 
  | 'boolean';

export type PortionSize = 'small' | 'medium' | 'large' | 'extra_large';

export type FrequencyOption = 
  | 'never'
  | 'rarely' 
  | '1-2_per_week' 
  | '3-4_per_week' 
  | '5-6_per_week' 
  | 'daily' 
  | 'multiple_daily';

export interface Question {
  id: string;
  category: QuestionCategory;
  type: QuestionType;
  text: string;
  description?: string;
  required: boolean;
  weight: number; // Weight for risk score calculation
  options?: string[] | FrequencyOption[] | PortionSize[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
}

export interface QuestionnaireResponse {
  questionId: string;
  value: string | number | boolean | string[];
  answeredAt: Date;
}

export interface QuestionnaireState {
  userId: string;
  currentStep: number;
  totalSteps: number;
  responses: Record<string, QuestionnaireResponse>;
  progress: number; // 0-100
  status: 'not_started' | 'in_progress' | 'completed' | 'submitted';
  isComplete: boolean;
  lastSaved: Date;
  startedAt: Date;
  completedAt?: Date;
}

// ============================================================================
// Assessment Types
// ============================================================================

export type RiskLevel = 'low' | 'medium' | 'high' | 'very_high';

export interface RiskFactor {
  category: QuestionCategory;
  level: RiskLevel;
  score: number;
  maxScore: number;
  details: string;
  concerns: string[];
}

export interface Recommendation {
  id: string;
  category: QuestionCategory;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionItems: string[];
  resources?: string[];
}

export interface CategoryScore {
  category: QuestionCategory;
  score: number;
  maxScore: number;
  percentage: number;
  riskLevel: RiskLevel;
}

export interface AssessmentResult {
  id: string;
  userId: string;
  questionnaireId: string;
  overallScore: number;
  maxScore: number;
  riskLevel: RiskLevel;
  categoryScores: CategoryScore[];
  riskFactors: RiskFactor[];
  recommendations: Recommendation[];
  completedAt: Date;
  version: string; // Assessment algorithm version
}

export interface AssessmentSummary {
  totalAssessments: number;
  averageScore: number;
  lastAssessment?: {
    date: Date;
    score: number;
    riskLevel: RiskLevel;
  };
  improvement?: {
    scoreDelta: number;
    direction: 'improved' | 'declined' | 'stable';
  };
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: Date;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

export interface ApiError {
  status: number;
  message: string;
  details?: ValidationError[];
  requestId?: string;
}

// ============================================================================
// Progress Tracking
// ============================================================================

export interface ProgressSnapshot {
  step: number;
  category: QuestionCategory;
  questionsAnswered: number;
  totalQuestions: number;
  timestamp: Date;
}

export interface SaveProgressRequest {
  responses: Record<string, QuestionnaireResponse>;
  currentStep: number;
  progress: number;
}

export interface SaveProgressResponse {
  saved: boolean;
  timestamp: Date;
  nextStep?: number;
}

// ============================================================================
// Report Generation
// ============================================================================

export interface ReportFormat {
  type: 'pdf' | 'json' | 'html';
  includeCharts: boolean;
  includeRecommendations: boolean;
  includeHistory: boolean;
}

export interface ReportGenerationRequest {
  assessmentId: string;
  format: ReportFormat;
  language?: string;
}

export interface ReportGenerationResponse {
  reportId: string;
  url: string;
  expiresAt: Date;
  format: string;
}

// ============================================================================
// Dietary Restrictions & Preferences
// ============================================================================

export type DietaryRestriction = 
  | 'vegetarian'
  | 'vegan'
  | 'gluten_free'
  | 'lactose_intolerant'
  | 'nut_allergy'
  | 'diabetic'
  | 'low_sodium'
  | 'halal'
  | 'kosher';

export type MeasurementSystem = 'metric' | 'imperial';

export interface UserPreferences {
  userId: string;
  dietaryRestrictions: DietaryRestriction[];
  measurementSystem: MeasurementSystem;
  language: string;
  timezone: string;
  notifications: {
    email: boolean;
    reminders: boolean;
  };
}

// ============================================================================
// Constants
// ============================================================================

export const RISK_LEVEL_THRESHOLDS = {
  low: 30,
  medium: 50,
  high: 70,
  very_high: 100,
} as const;

export const FREQUENCY_VALUES = {
  never: 0,
  rarely: 1,
  '1-2_per_week': 2,
  '3-4_per_week': 4,
  '5-6_per_week': 6,
  daily: 7,
  multiple_daily: 10,
} as const;

export const PORTION_SIZE_MULTIPLIERS = {
  small: 0.75,
  medium: 1.0,
  large: 1.5,
  extra_large: 2.0,
} as const;
