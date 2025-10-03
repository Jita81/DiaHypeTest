import { useState } from 'react';
import DietForm from './DietForm';
import ActivityForm from './ActivityForm';
import SleepForm from './SleepForm';
import AssessmentResults from './AssessmentResults';
import { submitAssessment } from '../../services/api';
import './LifestyleAssessment.css';

/**
 * Main component for unified lifestyle assessment
 * Integrates diet, activity, and sleep data into a single assessment
 */
function LifestyleAssessment({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [dietData, setDietData] = useState(null);
  const [activityData, setActivityData] = useState(null);
  const [sleepData, setSleepData] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const steps = [
    { number: 1, name: 'Diet', icon: '🍎' },
    { number: 2, name: 'Activity', icon: '🏃' },
    { number: 3, name: 'Sleep', icon: '😴' },
  ];

  const handleDietSubmit = (data) => {
    setDietData(data);
    setCurrentStep(2);
    setError(null);
  };

  const handleActivitySubmit = (data) => {
    setActivityData(data);
    setCurrentStep(3);
    setError(null);
  };

  const handleSleepSubmit = async (data) => {
    setSleepData(data);
    setLoading(true);
    setError(null);

    try {
      // Combine all data
      const assessment = {
        date: new Date().toISOString(),
        diet: dietData,
        activity: activityData,
        sleep: data,
      };

      // Submit to API
      const response = await submitAssessment(assessment);
      setResults(response.data);
      setCurrentStep(4);
      
      if (onComplete) {
        onComplete();
      }
    } catch (err) {
      console.error('Error submitting assessment:', err);
      setError(err.response?.data?.error || 'Failed to submit assessment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(1, prev - 1));
    setError(null);
  };

  const handleReset = () => {
    setCurrentStep(1);
    setDietData(null);
    setActivityData(null);
    setSleepData(null);
    setResults(null);
    setError(null);
  };

  return (
    <div className="lifestyle-assessment">
      <div className="assessment-container">
        {/* Progress Indicator */}
        {currentStep <= 3 && (
          <div className="progress-steps" role="progressbar" aria-valuenow={currentStep} aria-valuemin="1" aria-valuemax="3">
            {steps.map(step => (
              <div
                key={step.number}
                className={`step ${currentStep >= step.number ? 'active' : ''} ${currentStep > step.number ? 'completed' : ''}`}
              >
                <div className="step-number">
                  {currentStep > step.number ? '✓' : step.icon}
                </div>
                <div className="step-name">{step.name}</div>
              </div>
            ))}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="error-message" role="alert">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="loading-overlay" role="status" aria-live="polite">
            <div className="spinner"></div>
            <p>Processing your assessment...</p>
          </div>
        )}

        {/* Form Steps */}
        {!loading && (
          <>
            {currentStep === 1 && (
              <DietForm
                initialData={dietData}
                onSubmit={handleDietSubmit}
              />
            )}

            {currentStep === 2 && (
              <ActivityForm
                initialData={activityData}
                onSubmit={handleActivitySubmit}
                onBack={handleBack}
              />
            )}

            {currentStep === 3 && (
              <SleepForm
                initialData={sleepData}
                onSubmit={handleSleepSubmit}
                onBack={handleBack}
              />
            )}

            {currentStep === 4 && results && (
              <AssessmentResults
                results={results}
                onReset={handleReset}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default LifestyleAssessment;
