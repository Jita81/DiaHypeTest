/**
 * Questionnaire Store Tests
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { useQuestionnaireStore } from '../../store/questionnaireStore';
import type { QuestionnaireData } from '../../types/questionnaire';

describe('Questionnaire Store', () => {
  beforeEach(() => {
    // Reset store before each test
    useQuestionnaireStore.getState().reset();
  });

  it('should initialize with default state', () => {
    const state = useQuestionnaireStore.getState();
    
    expect(state.questionnaireData).toBeNull();
    expect(state.responses.size).toBe(0);
    expect(state.currentPage).toBe(0);
    expect(state.assessmentResult).toBeNull();
    expect(state.isLoading).toBe(false);
    expect(state.isSubmitting).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should set questionnaire data', () => {
    const mockData: QuestionnaireData = {
      metadata: {
        title: 'Test',
        description: 'Test description',
        version: '1.0.0',
        estimatedTime: 10,
        totalQuestions: 5
      },
      questions: []
    };

    useQuestionnaireStore.getState().setQuestionnaireData(mockData);
    
    const state = useQuestionnaireStore.getState();
    expect(state.questionnaireData).toEqual(mockData);
  });

  it('should set and clear responses', () => {
    const store = useQuestionnaireStore.getState();
    
    store.setResponse('q1', 'answer1');
    store.setResponse('q2', 'answer2');
    
    expect(store.responses.get('q1')).toBe('answer1');
    expect(store.responses.get('q2')).toBe('answer2');
    
    store.clearResponse('q1');
    expect(store.responses.has('q1')).toBe(false);
    expect(store.responses.has('q2')).toBe(true);
  });

  it('should convert responses to array format', () => {
    const store = useQuestionnaireStore.getState();
    
    store.setResponse('q1', 'answer1');
    store.setResponse('q2', 42);
    
    const responsesArray = store.getResponses();
    
    expect(responsesArray).toEqual([
      { questionId: 'q1', answer: 'answer1' },
      { questionId: 'q2', answer: 42 }
    ]);
  });

  it('should calculate progress correctly', () => {
    const mockData: QuestionnaireData = {
      metadata: {
        title: 'Test',
        description: 'Test',
        version: '1.0.0',
        estimatedTime: 10,
        totalQuestions: 4
      },
      questions: [
        { id: 'q1', text: 'Q1', category: 'dietary_habits', type: 'yes_no', validation: { required: true } },
        { id: 'q2', text: 'Q2', category: 'dietary_habits', type: 'yes_no', validation: { required: true } },
        { id: 'q3', text: 'Q3', category: 'dietary_habits', type: 'yes_no', validation: { required: true } },
        { id: 'q4', text: 'Q4', category: 'dietary_habits', type: 'yes_no', validation: { required: true } }
      ]
    };

    const store = useQuestionnaireStore.getState();
    store.setQuestionnaireData(mockData);
    
    expect(store.getProgress()).toBe(0);
    
    store.setResponse('q1', 'yes');
    expect(store.getProgress()).toBe(25);
    
    store.setResponse('q2', 'no');
    expect(store.getProgress()).toBe(50);
    
    store.setResponse('q3', 'yes');
    store.setResponse('q4', 'yes');
    expect(store.getProgress()).toBe(100);
  });

  it('should reset store to initial state', () => {
    const store = useQuestionnaireStore.getState();
    
    store.setResponse('q1', 'answer');
    store.setCurrentPage(2);
    store.setError('Some error');
    store.setLoading(true);
    
    store.reset();
    
    expect(store.responses.size).toBe(0);
    expect(store.currentPage).toBe(0);
    expect(store.error).toBeNull();
    expect(store.isLoading).toBe(false);
  });

  it('should manage loading and submitting states', () => {
    const store = useQuestionnaireStore.getState();
    
    store.setLoading(true);
    expect(store.isLoading).toBe(true);
    
    store.setLoading(false);
    expect(store.isLoading).toBe(false);
    
    store.setSubmitting(true);
    expect(store.isSubmitting).toBe(true);
    
    store.setSubmitting(false);
    expect(store.isSubmitting).toBe(false);
  });
});
