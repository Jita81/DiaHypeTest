/**
 * API service for communicating with backend
 */

import axios, { AxiosError } from 'axios';
import type { QuestionnaireData, QuestionnaireResponse, AssessmentResult } from '../types/questionnaire';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor for error handling
api.interceptors.response.use(
  response => response,
  (error: AxiosError) => {
    if (error.response) {
      // Server responded with error status
      console.error('API Error:', error.response.status, error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error: No response received');
    } else {
      // Error setting up request
      console.error('Request Error:', error.message);
    }
    return Promise.reject(error);
  }
);

export interface ApiError {
  message: string;
  details?: unknown;
}

/**
 * Fetch questionnaire data
 */
export async function fetchQuestionnaire(): Promise<QuestionnaireData> {
  try {
    const response = await api.get<QuestionnaireData>('/api/questionnaire');
    return response.data;
  } catch (error) {
    throw new Error('Failed to load questionnaire. Please try again later.');
  }
}

/**
 * Submit questionnaire responses
 */
export async function submitQuestionnaire(
  responses: QuestionnaireResponse[]
): Promise<AssessmentResult> {
  try {
    const response = await api.post<AssessmentResult>('/api/questionnaire/submit', {
      responses
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data) {
      const apiError = error.response.data as ApiError;
      throw new Error(apiError.message || 'Failed to submit questionnaire');
    }
    throw new Error('Failed to submit questionnaire. Please try again.');
  }
}

/**
 * Get assessment by ID
 */
export async function fetchAssessment(id: string): Promise<AssessmentResult> {
  try {
    const response = await api.get<AssessmentResult>(`/api/questionnaire/assessment/${id}`);
    return response.data;
  } catch (error) {
    throw new Error('Failed to load assessment results.');
  }
}

/**
 * Check API health
 */
export async function checkHealth(): Promise<{ status: string; timestamp: string }> {
  const response = await api.get('/health');
  return response.data;
}
