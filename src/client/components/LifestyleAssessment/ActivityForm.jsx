import { useState } from 'react';
import FormField from '../common/FormField';
import './Forms.css';

function ActivityForm({ initialData, onSubmit, onBack }) {
  const [formData, setFormData] = useState(initialData || {
    steps: 0,
    exerciseDuration: 0,
    exerciseType: 'none',
    intensity: 'low',
    sedentaryTime: 0,
    activeMinutes: 0,
    notes: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (formData.exerciseDuration < 0 || formData.exerciseDuration > 1440) {
      newErrors.exerciseDuration = 'Exercise duration must be between 0 and 1440 minutes';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <form className="assessment-form" onSubmit={handleSubmit}>
      <h2>Activity Assessment</h2>
      <p className="form-description">Tell us about your physical activity today</p>

      <div className="form-grid">
        <FormField
          label="Steps"
          type="number"
          value={formData.steps}
          onChange={(value) => handleChange('steps', parseInt(value) || 0)}
          min="0"
          max="100000"
          error={errors.steps}
          helpText="Total steps walked today"
        />

        <FormField
          label="Exercise Duration (minutes)"
          type="number"
          value={formData.exerciseDuration}
          onChange={(value) => handleChange('exerciseDuration', parseInt(value) || 0)}
          min="0"
          max="1440"
          error={errors.exerciseDuration}
          required
          helpText="Recommended: 30+ minutes per day"
        />

        <FormField
          label="Exercise Type"
          type="select"
          value={formData.exerciseType}
          onChange={(value) => handleChange('exerciseType', value)}
          options={[
            { value: 'none', label: 'None' },
            { value: 'cardio', label: 'Cardio (running, cycling)' },
            { value: 'strength', label: 'Strength Training' },
            { value: 'flexibility', label: 'Flexibility (yoga, stretching)' },
            { value: 'sports', label: 'Sports' },
            { value: 'mixed', label: 'Mixed Activities' },
          ]}
        />

        <FormField
          label="Exercise Intensity"
          type="select"
          value={formData.intensity}
          onChange={(value) => handleChange('intensity', value)}
          options={[
            { value: 'low', label: 'Low (light activity)' },
            { value: 'moderate', label: 'Moderate (some sweating)' },
            { value: 'high', label: 'High (vigorous, out of breath)' },
          ]}
        />

        <FormField
          label="Sedentary Time (minutes)"
          type="number"
          value={formData.sedentaryTime}
          onChange={(value) => handleChange('sedentaryTime', parseInt(value) || 0)}
          min="0"
          max="1440"
          error={errors.sedentaryTime}
          helpText="Time spent sitting or lying down"
        />

        <FormField
          label="Active Minutes"
          type="number"
          value={formData.activeMinutes}
          onChange={(value) => handleChange('activeMinutes', parseInt(value) || 0)}
          min="0"
          max="1440"
          error={errors.activeMinutes}
          helpText="Time spent in active movement"
        />
      </div>

      <FormField
        label="Additional Notes"
        type="textarea"
        value={formData.notes}
        onChange={(value) => handleChange('notes', value)}
        maxLength="500"
        helpText="Any special considerations or notes about your activity"
      />

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          Back
        </button>
        <button type="submit" className="btn btn-primary">
          Next: Sleep
        </button>
      </div>
    </form>
  );
}

export default ActivityForm;
