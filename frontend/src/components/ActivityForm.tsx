/**
 * Activity assessment form component.
 * 
 * Collects physical activity data from users with:
 * - Proper validation
 * - Accessibility features (ARIA labels, keyboard navigation)
 * - Clear help text and examples
 * - Error handling and user feedback
 */

import { useState, FormEvent, ChangeEvent } from 'react';
import { activityApi, ApiError } from '../services/api';
import type { PhysicalActivityInput, AssessmentResponse, FormErrors } from '../types/activity';
import '../styles/Form.css';

interface ActivityFormProps {
  onComplete: (assessment: AssessmentResponse) => void;
}

const ActivityForm = ({ onComplete }: ActivityFormProps) => {
  const [formData, setFormData] = useState<PhysicalActivityInput>({
    vigorous_days: 0,
    vigorous_minutes_per_day: 0,
    moderate_days: 0,
    moderate_minutes_per_day: 0,
    walking_days: 0,
    walking_minutes_per_day: 0,
    sitting_hours_per_day: 8,
    age: 35,
    bmi: undefined,
    family_history_diabetes: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (value === '' ? undefined : Number(value)),
    }));

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Validate days (0-7)
    if (formData.vigorous_days < 0 || formData.vigorous_days > 7) {
      newErrors.vigorous_days = 'Days must be between 0 and 7';
    }
    if (formData.moderate_days < 0 || formData.moderate_days > 7) {
      newErrors.moderate_days = 'Days must be between 0 and 7';
    }
    if (formData.walking_days < 0 || formData.walking_days > 7) {
      newErrors.walking_days = 'Days must be between 0 and 7';
    }

    // Validate minutes (0-1440)
    if (formData.vigorous_minutes_per_day < 0 || formData.vigorous_minutes_per_day > 1440) {
      newErrors.vigorous_minutes_per_day = 'Minutes must be between 0 and 1440';
    }
    if (formData.moderate_minutes_per_day < 0 || formData.moderate_minutes_per_day > 1440) {
      newErrors.moderate_minutes_per_day = 'Minutes must be between 0 and 1440';
    }
    if (formData.walking_minutes_per_day < 0 || formData.walking_minutes_per_day > 1440) {
      newErrors.walking_minutes_per_day = 'Minutes must be between 0 and 1440';
    }

    // Validate sitting hours (0-24)
    if (formData.sitting_hours_per_day < 0 || formData.sitting_hours_per_day > 24) {
      newErrors.sitting_hours_per_day = 'Hours must be between 0 and 24';
    }

    // Validate age (18-120)
    if (formData.age < 18 || formData.age > 120) {
      newErrors.age = 'Age must be between 18 and 120';
    }

    // Validate BMI if provided (10-100)
    if (formData.bmi !== undefined && (formData.bmi < 10 || formData.bmi > 100)) {
      newErrors.bmi = 'BMI must be between 10 and 100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await activityApi.assessActivity(formData);
      onComplete(result);
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmitError(error.message);
      } else {
        setSubmitError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="activity-form" noValidate>
      {submitError && (
        <div className="alert alert-error" role="alert">
          <strong>Error:</strong> {submitError}
        </div>
      )}

      <fieldset className="form-section">
        <legend className="form-section-title">Vigorous Activities</legend>
        <p className="form-section-description">
          Activities that make you breathe much harder (e.g., running, swimming laps, cycling fast)
        </p>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="vigorous_days">
              Days per week <span className="required">*</span>
            </label>
            <input
              type="number"
              id="vigorous_days"
              name="vigorous_days"
              value={formData.vigorous_days}
              onChange={handleChange}
              min="0"
              max="7"
              required
              aria-describedby="vigorous_days_help"
              aria-invalid={!!errors.vigorous_days}
            />
            <small id="vigorous_days_help" className="help-text">0-7 days</small>
            {errors.vigorous_days && (
              <span className="error-text" role="alert">{errors.vigorous_days}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="vigorous_minutes_per_day">
              Minutes per day <span className="required">*</span>
            </label>
            <input
              type="number"
              id="vigorous_minutes_per_day"
              name="vigorous_minutes_per_day"
              value={formData.vigorous_minutes_per_day}
              onChange={handleChange}
              min="0"
              max="1440"
              required
              aria-describedby="vigorous_minutes_help"
              aria-invalid={!!errors.vigorous_minutes_per_day}
            />
            <small id="vigorous_minutes_help" className="help-text">Average minutes on active days</small>
            {errors.vigorous_minutes_per_day && (
              <span className="error-text" role="alert">{errors.vigorous_minutes_per_day}</span>
            )}
          </div>
        </div>
      </fieldset>

      <fieldset className="form-section">
        <legend className="form-section-title">Moderate Activities</legend>
        <p className="form-section-description">
          Activities that make you breathe somewhat harder (e.g., brisk walking, cycling at normal pace)
        </p>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="moderate_days">
              Days per week <span className="required">*</span>
            </label>
            <input
              type="number"
              id="moderate_days"
              name="moderate_days"
              value={formData.moderate_days}
              onChange={handleChange}
              min="0"
              max="7"
              required
              aria-describedby="moderate_days_help"
              aria-invalid={!!errors.moderate_days}
            />
            <small id="moderate_days_help" className="help-text">0-7 days</small>
            {errors.moderate_days && (
              <span className="error-text" role="alert">{errors.moderate_days}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="moderate_minutes_per_day">
              Minutes per day <span className="required">*</span>
            </label>
            <input
              type="number"
              id="moderate_minutes_per_day"
              name="moderate_minutes_per_day"
              value={formData.moderate_minutes_per_day}
              onChange={handleChange}
              min="0"
              max="1440"
              required
              aria-describedby="moderate_minutes_help"
              aria-invalid={!!errors.moderate_minutes_per_day}
            />
            <small id="moderate_minutes_help" className="help-text">Average minutes on active days</small>
            {errors.moderate_minutes_per_day && (
              <span className="error-text" role="alert">{errors.moderate_minutes_per_day}</span>
            )}
          </div>
        </div>
      </fieldset>

      <fieldset className="form-section">
        <legend className="form-section-title">Walking</legend>
        <p className="form-section-description">
          Walking for at least 10 continuous minutes
        </p>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="walking_days">
              Days per week <span className="required">*</span>
            </label>
            <input
              type="number"
              id="walking_days"
              name="walking_days"
              value={formData.walking_days}
              onChange={handleChange}
              min="0"
              max="7"
              required
              aria-describedby="walking_days_help"
              aria-invalid={!!errors.walking_days}
            />
            <small id="walking_days_help" className="help-text">0-7 days</small>
            {errors.walking_days && (
              <span className="error-text" role="alert">{errors.walking_days}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="walking_minutes_per_day">
              Minutes per day <span className="required">*</span>
            </label>
            <input
              type="number"
              id="walking_minutes_per_day"
              name="walking_minutes_per_day"
              value={formData.walking_minutes_per_day}
              onChange={handleChange}
              min="0"
              max="1440"
              required
              aria-describedby="walking_minutes_help"
              aria-invalid={!!errors.walking_minutes_per_day}
            />
            <small id="walking_minutes_help" className="help-text">Average minutes on active days</small>
            {errors.walking_minutes_per_day && (
              <span className="error-text" role="alert">{errors.walking_minutes_per_day}</span>
            )}
          </div>
        </div>
      </fieldset>

      <fieldset className="form-section">
        <legend className="form-section-title">Sedentary Behavior</legend>

        <div className="form-group">
          <label htmlFor="sitting_hours_per_day">
            Hours sitting per day <span className="required">*</span>
          </label>
          <input
            type="number"
            id="sitting_hours_per_day"
            name="sitting_hours_per_day"
            value={formData.sitting_hours_per_day}
            onChange={handleChange}
            min="0"
            max="24"
            step="0.5"
            required
            aria-describedby="sitting_help"
            aria-invalid={!!errors.sitting_hours_per_day}
          />
          <small id="sitting_help" className="help-text">
            Include work, leisure, and screen time (0-24 hours)
          </small>
          {errors.sitting_hours_per_day && (
            <span className="error-text" role="alert">{errors.sitting_hours_per_day}</span>
          )}
        </div>
      </fieldset>

      <fieldset className="form-section">
        <legend className="form-section-title">Additional Information</legend>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="age">
              Age <span className="required">*</span>
            </label>
            <input
              type="number"
              id="age"
              name="age"
              value={formData.age}
              onChange={handleChange}
              min="18"
              max="120"
              required
              aria-describedby="age_help"
              aria-invalid={!!errors.age}
            />
            <small id="age_help" className="help-text">18-120 years</small>
            {errors.age && (
              <span className="error-text" role="alert">{errors.age}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="bmi">
              BMI (optional)
            </label>
            <input
              type="number"
              id="bmi"
              name="bmi"
              value={formData.bmi || ''}
              onChange={handleChange}
              min="10"
              max="100"
              step="0.1"
              aria-describedby="bmi_help"
              aria-invalid={!!errors.bmi}
            />
            <small id="bmi_help" className="help-text">
              Body Mass Index (kg/m²)
            </small>
            {errors.bmi && (
              <span className="error-text" role="alert">{errors.bmi}</span>
            )}
          </div>
        </div>

        <div className="form-group">
          <div className="checkbox-group">
            <input
              type="checkbox"
              id="family_history_diabetes"
              name="family_history_diabetes"
              checked={formData.family_history_diabetes}
              onChange={handleChange}
            />
            <label htmlFor="family_history_diabetes">
              I have a family history of diabetes (parent or sibling)
            </label>
          </div>
        </div>
      </fieldset>

      <div className="form-actions">
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? 'Calculating...' : 'Assess My Activity Level'}
        </button>
      </div>
    </form>
  );
};

export default ActivityForm;
