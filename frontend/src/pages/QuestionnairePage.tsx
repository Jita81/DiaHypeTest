/**
 * Questionnaire Page - Main page for completing the assessment
 */

import React, { useEffect, useState } from 'react';
import { useQuestionnaireStore } from '../store/questionnaireStore';
import { fetchQuestionnaire, submitQuestionnaire } from '../services/api';
import { CategorySection } from '../components/CategorySection';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';
import { AssessmentResults } from '../components/AssessmentResults';
import type { QuestionCategory } from '../types/questionnaire';

export const QuestionnairePage: React.FC = () => {
  const {
    questionnaireData,
    responses,
    assessmentResult,
    isLoading,
    isSubmitting,
    error,
    setQuestionnaireData,
    setResponse,
    setLoading,
    setSubmitting,
    setError,
    setAssessmentResult,
    getResponses,
    getProgress,
    reset
  } = useQuestionnaireStore();

  const [validationErrors, setValidationErrors] = useState<Map<string, string>>(new Map());

  // Load questionnaire on mount
  useEffect(() => {
    loadQuestionnaire();
  }, []);

  const loadQuestionnaire = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await fetchQuestionnaire();
      setQuestionnaireData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load questionnaire');
    } finally {
      setLoading(false);
    }
  };

  const validateResponses = (): boolean => {
    if (!questionnaireData) return false;

    const errors = new Map<string, string>();
    const requiredQuestions = questionnaireData.questions.filter(q => q.validation?.required);

    requiredQuestions.forEach(question => {
      if (!responses.has(question.id)) {
        errors.set(question.id, 'This question is required');
      }
    });

    setValidationErrors(errors);
    return errors.size === 0;
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();

    if (!validateResponses()) {
      setError('Please answer all required questions before submitting.');
      // Scroll to first error
      const firstErrorElement = document.querySelector('.error-message');
      if (firstErrorElement) {
        firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const responsesArray = getResponses();
      const result = await submitQuestionnaire(responsesArray);
      setAssessmentResult(result);
      // Scroll to top to show results
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit questionnaire');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = (): void => {
    if (window.confirm('Are you sure you want to start over? Your current responses will be lost.')) {
      reset();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Show loading state
  if (isLoading) {
    return <LoadingSpinner message="Loading questionnaire..." />;
  }

  // Show error state
  if (error && !questionnaireData) {
    return <ErrorMessage message={error} onRetry={loadQuestionnaire} />;
  }

  // Show results
  if (assessmentResult) {
    return <AssessmentResults result={assessmentResult} onReset={handleReset} />;
  }

  // Show questionnaire
  if (!questionnaireData) {
    return <ErrorMessage message="No questionnaire data available" onRetry={loadQuestionnaire} />;
  }

  const categories: QuestionCategory[] = ['dietary_habits', 'food_frequency', 'lifestyle', 'medical_history'];
  const progress = getProgress();

  return (
    <div className="questionnaire-page">
      <header className="page-header">
        <h1>{questionnaireData.metadata.title}</h1>
        <p className="page-description">{questionnaireData.metadata.description}</p>
        <div className="page-meta">
          <span>⏱ Estimated time: {questionnaireData.metadata.estimatedTime} minutes</span>
          <span>📝 {questionnaireData.metadata.totalQuestions} questions</span>
        </div>
      </header>

      <ProgressBar progress={progress} />

      {error && (
        <div className="error-banner" role="alert">
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {categories.map(category => {
          const categoryQuestions = questionnaireData.questions.filter(
            q => q.category === category
          );

          return (
            <CategorySection
              key={category}
              category={category}
              questions={categoryQuestions}
              responses={responses}
              onResponseChange={setResponse}
              errors={validationErrors}
            />
          );
        })}

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary btn-large"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Assessment'}
          </button>
        </div>
      </form>
    </div>
  );
};
