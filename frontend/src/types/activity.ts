/**
 * TypeScript type definitions for physical activity assessment.
 * 
 * These types mirror the backend Pydantic models to ensure type safety
 * across the full stack.
 */

export type ActivityLevel = 'low' | 'moderate' | 'high';
export type DiabetesRiskLevel = 'low' | 'moderate' | 'high' | 'very_high';

/**
 * Physical activity input data from the assessment form.
 */
export interface PhysicalActivityInput {
  vigorous_days: number;
  vigorous_minutes_per_day: number;
  moderate_days: number;
  moderate_minutes_per_day: number;
  walking_days: number;
  walking_minutes_per_day: number;
  sitting_hours_per_day: number;
  age: number;
  bmi?: number;
  family_history_diabetes: boolean;
}

/**
 * Calculated activity metrics.
 */
export interface ActivityMetrics {
  total_vigorous_minutes_per_week: number;
  total_moderate_minutes_per_week: number;
  total_walking_minutes_per_week: number;
  total_active_minutes_per_week: number;
  vigorous_met_minutes: number;
  moderate_met_minutes: number;
  walking_met_minutes: number;
  total_met_minutes: number;
  sitting_hours_per_day: number;
  activity_level: ActivityLevel;
}

/**
 * Diabetes risk assessment results.
 */
export interface DiabetesRiskAssessment {
  risk_level: DiabetesRiskLevel;
  risk_score: number;
  activity_level: ActivityLevel;
  activity_contribution: string;
  age_contribution: string;
  bmi_contribution?: string;
  sedentary_contribution: string;
  family_history_contribution: string;
  risk_reduction_percentage: number;
  recommendations: string[];
  meets_who_guidelines: boolean;
  timestamp: string;
}

/**
 * Complete assessment response from the API.
 */
export interface AssessmentResponse {
  metrics: ActivityMetrics;
  risk_assessment: DiabetesRiskAssessment;
}

/**
 * Form validation errors.
 */
export interface FormErrors {
  [key: string]: string;
}
