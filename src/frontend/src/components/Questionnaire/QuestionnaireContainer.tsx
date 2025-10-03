import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import {
  fetchQuestions,
  nextStep,
  previousStep,
  saveProgress as saveProgressAction,
  completeQuestionnaire as completeQuestionnaireAction,
} from '../../store/slices/questionnaireSlice';
import { submitAssessment } from '../../store/slices/assessmentSlice';
import { AutoSave, saveResponsesOffline } from '../../services/offlineStorage';
import ProgressIndicator from './ProgressIndicator';
import QuestionnaireStep from './QuestionnaireStep';
import { isOnline } from '../../services/api';

/**
 * QuestionnaireContainer Component
 * Main container for the multi-step questionnaire
 */

interface QuestionnaireContainerProps {
  onComplete: () => void;
}

export default function QuestionnaireContainer({ onComplete }: QuestionnaireContainerProps) {
  const dispatch = useDispatch<AppDispatch>();
  const {
    questions,
    currentQuestionnaire,
    currentStep,
    responses,
    totalSteps,
    loading,
    saving,
  } = useSelector((state: RootState) => state.questionnaire);

  const { submitting } = useSelector((state: RootState) => state.assessment);

  // Auto-save instance
  const autoSaveRef = useRef<AutoSave | null>(null);

  // Fetch questions on mount
  useEffect(() => {
    if (questions.length === 0) {
      dispatch(fetchQuestions());
    }
  }, [dispatch, questions.length]);

  // Setup auto-save
  useEffect(() => {
    if (currentQuestionnaire) {
      const saveData = async () => {
        if (!currentQuestionnaire.id) return;

        const progress = ((currentStep + 1) / totalSteps) * 100;

        // Save offline first
        if (!isOnline()) {
          await saveResponsesOffline(currentQuestionnaire.id, responses);
          return;
        }

        // Save to server
        await dispatch(
          saveProgressAction({
            id: currentQuestionnaire.id,
            data: {
              responses,
              currentStep,
              progress,
            },
          })
        );
      };

      autoSaveRef.current = new AutoSave(saveData, 3000);
    }

    return () => {
      if (autoSaveRef.current) {
        autoSaveRef.current.cancel();
      }
    };
  }, [currentQuestionnaire, currentStep, responses, totalSteps, dispatch]);

  // Trigger auto-save when responses change
  useEffect(() => {
    if (autoSaveRef.current && Object.keys(responses).length > 0) {
      autoSaveRef.current.trigger();
    }
  }, [responses]);

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      dispatch(nextStep());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      dispatch(previousStep());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleComplete = async () => {
    if (!currentQuestionnaire?.id) return;

    try {
      // Force save
      if (autoSaveRef.current) {
        await autoSaveRef.current.saveNow();
      }

      // Complete questionnaire
      await dispatch(completeQuestionnaireAction(currentQuestionnaire.id));

      // Submit for assessment
      await dispatch(submitAssessment(currentQuestionnaire.id));

      onComplete();
    } catch (error) {
      console.error('Error completing questionnaire:', error);
    }
  };

  const progress = ((currentStep + 1) / totalSteps) * 100;
  const isLastStep = currentStep === totalSteps - 1;

  // Get questions for current step
  const currentStepQuestions = questions.filter((q) => {
    const categories = [
      'proteins',
      'carbohydrates',
      'fats',
      'vegetables',
      'fruits',
      'dairy',
      'hydration',
      'eating_patterns',
    ];
    return q.category === categories[currentStep];
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="spinner inline-block w-12 h-12 border-4 border-gray-200 border-t-green-600 rounded-full" />
          <p className="text-gray-600 mt-4">Loading questionnaire...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Diet Assessment Questionnaire
          </h1>
          <p className="text-gray-600">
            Answer all questions honestly for the most accurate results
          </p>
        </div>

        {/* Progress Indicator */}
        <ProgressIndicator
          currentStep={currentStep}
          totalSteps={totalSteps}
          progress={progress}
        />

        {/* Auto-save indicator */}
        {saving && (
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-500">
              <span className="inline-block animate-pulse">●</span> Saving...
            </p>
          </div>
        )}

        {/* Questionnaire Step */}
        <div className="mt-8 card animate-fade-in">
          <QuestionnaireStep questions={currentStepQuestions} />
        </div>

        {/* Navigation */}
        <div className="mt-8 flex justify-between items-center">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className={
              currentStep === 0 ? 'btn-disabled' : 'btn-secondary'
            }
          >
            ← Previous
          </button>

          <div className="text-sm text-gray-600">
            Step {currentStep + 1} of {totalSteps}
          </div>

          {isLastStep ? (
            <button
              onClick={handleComplete}
              disabled={submitting}
              className={submitting ? 'btn-disabled' : 'btn-primary'}
            >
              {submitting ? 'Submitting...' : 'Complete & Get Results'}
            </button>
          ) : (
            <button onClick={handleNext} className="btn-primary">
              Next →
            </button>
          )}
        </div>

        {/* Help text */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Your progress is automatically saved</p>
          {!isOnline() && (
            <p className="text-yellow-600 mt-2">
              Working offline - changes will sync when reconnected
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
