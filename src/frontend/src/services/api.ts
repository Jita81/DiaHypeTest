import {
  User,
  AuthResponse,
  UserLogin,
  UserRegistration,
  QuestionnaireState,
  SaveProgressRequest,
  SaveProgressResponse,
  AssessmentResult,
  AssessmentSummary,
  PaginatedResponse,
  Question,
} from '../../../shared/types';

/**
 * API Service Layer
 * Handles all HTTP requests to the backend
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Generic API request handler
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.error || 'An error occurred',
        response.status,
        data.details
      );
    }

    return data.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new ApiError('Network error. Please check your connection.', 0);
    }

    throw new ApiError('An unexpected error occurred', 500);
  }
}

/**
 * Get stored auth token
 */
function getStoredToken(): string | null {
  try {
    const persistRoot = localStorage.getItem('persist:diet-assessment-root');
    if (persistRoot) {
      const parsed = JSON.parse(persistRoot);
      const auth = JSON.parse(parsed.auth);
      return auth.token;
    }
  } catch (error) {
    console.error('Error retrieving token:', error);
  }
  return null;
}

// ============================================================================
// Authentication APIs
// ============================================================================

export async function register(data: UserRegistration): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function login(credentials: UserLogin): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export async function getProfile(): Promise<User> {
  return apiRequest<User>('/auth/profile');
}

export async function updateProfile(data: Partial<User>): Promise<User> {
  return apiRequest<User>('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// ============================================================================
// Questionnaire APIs
// ============================================================================

export async function getQuestions(): Promise<{
  questions: Question[];
  totalSteps: number;
}> {
  return apiRequest('/questionnaire/questions');
}

export async function getQuestionsForStep(step: number): Promise<{
  step: number;
  category: string;
  questions: Question[];
  totalSteps: number;
}> {
  return apiRequest(`/questionnaire/questions/step/${step}`);
}

export async function startQuestionnaire(): Promise<QuestionnaireState> {
  return apiRequest<QuestionnaireState>('/questionnaire/start', {
    method: 'POST',
  });
}

export async function saveProgress(
  id: string,
  data: SaveProgressRequest
): Promise<SaveProgressResponse> {
  return apiRequest<SaveProgressResponse>(`/questionnaire/${id}/progress`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function getQuestionnaire(id: string): Promise<QuestionnaireState> {
  return apiRequest<QuestionnaireState>(`/questionnaire/${id}`);
}

export async function getUserQuestionnaires(
  page: number = 1,
  limit: number = 10
): Promise<PaginatedResponse<QuestionnaireState>> {
  return apiRequest<PaginatedResponse<QuestionnaireState>>(
    `/questionnaire/history?page=${page}&limit=${limit}`
  );
}

export async function completeQuestionnaire(id: string): Promise<QuestionnaireState> {
  return apiRequest<QuestionnaireState>(`/questionnaire/${id}/complete`, {
    method: 'POST',
  });
}

// ============================================================================
// Assessment APIs
// ============================================================================

export async function submitAssessment(
  questionnaireId: string
): Promise<AssessmentResult> {
  return apiRequest<AssessmentResult>(`/assessment/submit/${questionnaireId}`, {
    method: 'POST',
  });
}

export async function getAssessment(assessmentId: string): Promise<AssessmentResult> {
  return apiRequest<AssessmentResult>(`/assessment/${assessmentId}`);
}

export async function getAssessmentHistory(
  page: number = 1,
  limit: number = 10
): Promise<PaginatedResponse<AssessmentResult>> {
  return apiRequest<PaginatedResponse<AssessmentResult>>(
    `/assessment/history?page=${page}&limit=${limit}`
  );
}

export async function getAssessmentSummary(): Promise<AssessmentSummary> {
  return apiRequest<AssessmentSummary>('/assessment/summary');
}

export async function compareAssessments(
  assessment1Id: string,
  assessment2Id: string
): Promise<any> {
  return apiRequest(
    `/assessment/compare?assessment1Id=${assessment1Id}&assessment2Id=${assessment2Id}`
  );
}

// ============================================================================
// Offline Support
// ============================================================================

/**
 * Check if online
 */
export function isOnline(): boolean {
  return navigator.onLine;
}

/**
 * Wait for online status
 */
export function waitForOnline(): Promise<void> {
  return new Promise((resolve) => {
    if (navigator.onLine) {
      resolve();
    } else {
      const handler = () => {
        window.removeEventListener('online', handler);
        resolve();
      };
      window.addEventListener('online', handler);
    }
  });
}

export { ApiError };
