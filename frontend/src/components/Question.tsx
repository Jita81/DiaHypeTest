/**
 * Question component - Renders a single question with appropriate input type
 */

import React from 'react';
import type { QuestionnaireQuestion } from '../types/questionnaire';

interface QuestionProps {
  question: QuestionnaireQuestion;
  value: string | number | string[] | undefined;
  onChange: (value: string | number | string[]) => void;
  error?: string;
}

export const Question: React.FC<QuestionProps> = ({ 
  question, 
  value, 
  onChange,
  error 
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const inputValue = e.target.value;
    onChange(inputValue);
  };

  const renderOptions = (): JSX.Element => {
    if (!question.options) {
      return <p>No options available</p>;
    }

    return (
      <div className="options-container" role="radiogroup" aria-labelledby={`question-${question.id}`}>
        {question.options.map((option) => (
          <label 
            key={`${question.id}-${option.value}`} 
            className="option-label"
          >
            <input
              type="radio"
              name={question.id}
              value={option.value.toString()}
              checked={value === option.value.toString() || value === option.value}
              onChange={handleChange}
              required={question.validation?.required}
              aria-describedby={error ? `error-${question.id}` : undefined}
            />
            <span className="option-text">{option.label}</span>
          </label>
        ))}
      </div>
    );
  };

  return (
    <div className="question-container">
      <fieldset className="question-fieldset">
        <legend id={`question-${question.id}`} className="question-text">
          {question.text}
          {question.validation?.required && (
            <span className="required-indicator" aria-label="required">*</span>
          )}
        </legend>
        
        {renderOptions()}
        
        {error && (
          <div 
            id={`error-${question.id}`}
            className="error-message" 
            role="alert"
            aria-live="polite"
          >
            {error}
          </div>
        )}
      </fieldset>
    </div>
  );
};
