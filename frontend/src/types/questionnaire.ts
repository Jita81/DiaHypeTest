/**
 * Type definitions for the Diet Assessment Questionnaire
 */

export interface QuestionnaireQuestion {
  id: string;
  text: string;
  category: QuestionCategory;
  type: QuestionType;
  options?: QuestionOption[];
  validation?: ValidationRule;
}

export type QuestionCategory = 
  | 'dietary_habits' 
  | 'food_frequency' 
  | 'lifestyle' 
  | 'medical_history';

export type QuestionType = 
  | 'multiple_choice' 
  | 'single_choice' 
  | 'numeric' 
  | 'yes_no';

export interface QuestionOption {
  value: string | number;
  label: string;
  riskScore: number;
}

export interface ValidationRule {
  required: boolean;
  min?: number;
  max?: number;
}

export interface QuestionnaireResponse {
  questionId: string;
  answer: string | number | string[];
}

export interface QuestionnaireMetadata {
  title: string;
  description: string;
  version: string;
  estimatedTime: number;
  totalQuestions: number;
}

export interface QuestionnaireData {
  metadata: QuestionnaireMetadata;
  questions: QuestionnaireQuestion[];
}

export interface AssessmentResult {
  id: string;
  overallScore: number;
  riskLevel: RiskLevel;
  categoryScores: CategoryScore[];
  recommendations: Recommendation[];
  submittedAt: string;
}

export type RiskLevel = 'low' | 'moderate' | 'high' | 'very_high';

export interface CategoryScore {
  category: QuestionCategory;
  score: number;
  maxScore: number;
  riskLevel: RiskLevel;
}

export interface Recommendation {
  category: QuestionCategory;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionItems: string[];
}
