import { useState } from 'react';
import FormField from '../common/FormField';
import './Forms.css';

function SleepForm({ initialData, onSubmit, onBack }) {
  const [formData, setFormData] = useState(initialData || {
    duration: 0,
    quality: 'good',
    bedtime: '',
    wakeTime: '',
    interruptions: 0,
    napDuration: 0,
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

    if (formData.duration < 0 || formData.duration > 24) {
      newErrors.duration = 'Sleep duration must be between 0 and 24 hours';
    }

    if (formData.bedtime && !/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(formData.bedtime)) {
      newErrors.bedtime = 'Bedtime must be in HH:MM format';
    }

    if (formData.wakeTime && !/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(formData.wakeTime)) {
      newErrors.wakeTime = 'Wake time must be in HH:MM format';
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
      <h2>Sleep Assessment</h2>
      <p className="form-description">Tell us about your sleep patterns</p>

      <div className="form-grid">
        <FormField
          label="Sleep Duration (hours)"
          type="number"
          value={formData.duration}
          onChange={(value) => handleChange('duration', parseFloat(value) || 0)}
          min="0"
          max="24"
          step="0.5"
          error={errors.duration}
          required
          helpText="Recommended: 7-9 hours per night"
        />

        <FormField
          label="Sleep Quality"
          type="select"
          value={formData.quality}
          onChange={(value) => handleChange('quality', value)}
          options={[
            { value: 'poor', label: 'Poor - Very restless' },
            { value: 'fair', label: 'Fair - Some issues' },
            { value: 'good', label: 'Good - Mostly restful' },
            { value: 'excellent', label: 'Excellent - Very restful' },
          ]}
          required
        />

        <FormField
          label="Bedtime"
          type="time"
          value={formData.bedtime}
          onChange={(value) => handleChange('bedtime', value)}
          error={errors.bedtime}
          helpText="When you went to bed (HH:MM)"
        />

        <FormField
          label="Wake Time"
          type="time"
          value={formData.wakeTime}
          onChange={(value) => handleChange('wakeTime', value)}
          error={errors.wakeTime}
          helpText="When you woke up (HH:MM)"
        />

        <FormField
          label="Sleep Interruptions"
          type="number"
          value={formData.interruptions}
          onChange={(value) => handleChange('interruptions', parseInt(value) || 0)}
          min="0"
          max="20"
          error={errors.interruptions}
          helpText="Number of times you woke up"
        />

        <FormField
          label="Nap Duration (minutes)"
          type="number"
          value={formData.napDuration}
          onChange={(value) => handleChange('napDuration', parseInt(value) || 0)}
          min="0"
          max="240"
          error={errors.napDuration}
          helpText="Total time napping during the day"
        />
      </div>

      <FormField
        label="Additional Notes"
        type="textarea"
        value={formData.notes}
        onChange={(value) => handleChange('notes', value)}
        maxLength="500"
        helpText="Any special considerations or notes about your sleep"
      />

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          Back
        </button>
        <button type="submit" className="btn btn-primary">
          Complete Assessment
        </button>
      </div>
    </form>
  );
}

export default SleepForm;
