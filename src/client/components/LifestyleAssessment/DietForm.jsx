import { useState } from 'react';
import FormField from '../common/FormField';
import './Forms.css';

function DietForm({ initialData, onSubmit }) {
  const [formData, setFormData] = useState(initialData || {
    waterIntake: 0,
    fruits: 0,
    vegetables: 0,
    proteins: 0,
    grains: 0,
    dairy: 0,
    sugaryDrinks: 0,
    fastFood: 0,
    meals: 3,
    calories: 0,
    notes: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (formData.waterIntake < 0 || formData.waterIntake > 20) {
      newErrors.waterIntake = 'Water intake must be between 0 and 20 liters';
    }

    // Add more validations as needed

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
      <h2>Diet Assessment</h2>
      <p className="form-description">Tell us about your eating habits today</p>

      <div className="form-grid">
        <FormField
          label="Water Intake (liters)"
          type="number"
          value={formData.waterIntake}
          onChange={(value) => handleChange('waterIntake', parseFloat(value) || 0)}
          min="0"
          max="20"
          step="0.1"
          error={errors.waterIntake}
          required
          helpText="Recommended: 2-3 liters per day"
        />

        <FormField
          label="Fruits (servings)"
          type="number"
          value={formData.fruits}
          onChange={(value) => handleChange('fruits', parseInt(value) || 0)}
          min="0"
          max="20"
          error={errors.fruits}
          required
          helpText="One serving = 1 medium fruit or 1 cup"
        />

        <FormField
          label="Vegetables (servings)"
          type="number"
          value={formData.vegetables}
          onChange={(value) => handleChange('vegetables', parseInt(value) || 0)}
          min="0"
          max="20"
          error={errors.vegetables}
          required
          helpText="One serving = 1 cup raw or 1/2 cup cooked"
        />

        <FormField
          label="Proteins (servings)"
          type="number"
          value={formData.proteins}
          onChange={(value) => handleChange('proteins', parseInt(value) || 0)}
          min="0"
          max="20"
          error={errors.proteins}
          required
          helpText="Meat, fish, eggs, legumes, etc."
        />

        <FormField
          label="Grains (servings)"
          type="number"
          value={formData.grains}
          onChange={(value) => handleChange('grains', parseInt(value) || 0)}
          min="0"
          max="20"
          error={errors.grains}
          required
          helpText="Bread, rice, pasta, cereal, etc."
        />

        <FormField
          label="Dairy (servings)"
          type="number"
          value={formData.dairy}
          onChange={(value) => handleChange('dairy', parseInt(value) || 0)}
          min="0"
          max="20"
          error={errors.dairy}
          required
          helpText="Milk, cheese, yogurt, etc."
        />

        <FormField
          label="Sugary Drinks (servings)"
          type="number"
          value={formData.sugaryDrinks}
          onChange={(value) => handleChange('sugaryDrinks', parseInt(value) || 0)}
          min="0"
          max="20"
          error={errors.sugaryDrinks}
          required
          helpText="Soda, juice, energy drinks, etc."
        />

        <FormField
          label="Fast Food (servings)"
          type="number"
          value={formData.fastFood}
          onChange={(value) => handleChange('fastFood', parseInt(value) || 0)}
          min="0"
          max="20"
          error={errors.fastFood}
          required
          helpText="Fast food meals or snacks"
        />

        <FormField
          label="Number of Meals"
          type="number"
          value={formData.meals}
          onChange={(value) => handleChange('meals', parseInt(value) || 0)}
          min="0"
          max="10"
          error={errors.meals}
        />

        <FormField
          label="Estimated Calories"
          type="number"
          value={formData.calories}
          onChange={(value) => handleChange('calories', parseInt(value) || 0)}
          min="0"
          max="10000"
          error={errors.calories}
          helpText="Optional: Total daily calories"
        />
      </div>

      <FormField
        label="Additional Notes"
        type="textarea"
        value={formData.notes}
        onChange={(value) => handleChange('notes', value)}
        maxLength="500"
        helpText="Any special considerations or notes about your diet"
      />

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          Next: Activity
        </button>
      </div>
    </form>
  );
}

export default DietForm;
