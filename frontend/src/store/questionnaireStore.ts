/**
 * Global state management for questionnaire using Zustand
 */

import { create } from 'zustand';
import type { 
  QuestionnaireData, 
  QuestionnaireResponse, 
  AssessmentResult 
} from '../types/questionnaire';

interface QuestionnaireState {
  // Data
  questionnaireData: QuestionnaireData | null;
  responses: Map<string, string | number | string[]>;
  currentPage: number;
  assessmentResult: AssessmentResult | null;
  
  // UI State
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  
  // Actions
  setQuestionnaireData: (data: QuestionnaireData) => void;
  setResponse: (questionId: string, answer: string | number | string[]) => void;
  clearResponse: (questionId: string) => void;
  setCurrentPage: (page: number) => void;
  setAssessmentResult: (result: AssessmentResult) => void;
  setLoading: (loading: boolean) => void;
  setSubmitting: (submitting: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
  
  // Computed
  getResponses: () => QuestionnaireResponse[];
  getProgress: () => number;
}

export const useQuestionnaireStore = create<QuestionnaireState>((set, get) => ({
  // Initial state
  questionnaireData: null,
  responses: new Map(),
  currentPage: 0,
  assessmentResult: null,
  isLoading: false,
  isSubmitting: false,
  error: null,

  // Actions
  setQuestionnaireData: (data) => set({ questionnaireData: data }),
  
  setResponse: (questionId, answer) => set((state) => {
    const newResponses = new Map(state.responses);
    newResponses.set(questionId, answer);
    return { responses: newResponses, error: null };
  }),
  
  clearResponse: (questionId) => set((state) => {
    const newResponses = new Map(state.responses);
    newResponses.delete(questionId);
    return { responses: newResponses };
  }),
  
  setCurrentPage: (page) => set({ currentPage: page }),
  
  setAssessmentResult: (result) => set({ assessmentResult: result }),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  setSubmitting: (submitting) => set({ isSubmitting: submitting }),
  
  setError: (error) => set({ error }),
  
  reset: () => set({
    responses: new Map(),
    currentPage: 0,
    assessmentResult: null,
    isLoading: false,
    isSubmitting: false,
    error: null
  }),

  // Computed getters
  getResponses: () => {
    const { responses } = get();
    return Array.from(responses.entries()).map(([questionId, answer]) => ({
      questionId,
      answer
    }));
  },

  getProgress: () => {
    const { questionnaireData, responses } = get();
    if (!questionnaireData) return 0;
    
    const totalQuestions = questionnaireData.questions.filter(
      q => q.validation?.required
    ).length;
    
    const answeredQuestions = Array.from(responses.keys()).filter(
      qId => questionnaireData.questions.some(
        q => q.id === qId && q.validation?.required
      )
    ).length;
    
    return totalQuestions > 0 ? Math.round((answeredQuestions / totalQuestions) * 100) : 0;
  }
}));
