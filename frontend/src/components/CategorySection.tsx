/**
 * Category Section component - Groups questions by category
 */

import React from 'react';
import { Question } from './Question';
import type { QuestionnaireQuestion, QuestionCategory } from '../types/questionnaire';

interface CategorySectionProps {
  category: QuestionCategory;
  questions: QuestionnaireQuestion[];
  responses: Map<string, string | number | string[]>;
  onResponseChange: (questionId: string, answer: string | number | string[]) => void;
  errors?: Map<string, string>;
}

const categoryTitles: Record<QuestionCategory, string> = {
  dietary_habits: 'Dietary Habits',
  food_frequency: 'Food Frequency',
  lifestyle: 'Lifestyle Factors',
  medical_history: 'Medical History'
};

const categoryDescriptions: Record<QuestionCategory, string> = {
  dietary_habits: 'Tell us about your daily eating patterns and food choices.',
  food_frequency: 'How often do you consume different types of foods?',
  lifestyle: 'Information about your physical activity, sleep, and habits.',
  medical_history: 'Your personal and family health background.'
};

export const CategorySection: React.FC<CategorySectionProps> = ({
  category,
  questions,
  responses,
  onResponseChange,
  errors
}) => {
  return (
    <section className="category-section" aria-labelledby={`category-${category}`}>
      <div className="category-header">
        <h2 id={`category-${category}`} className="category-title">
          {categoryTitles[category]}
        </h2>
        <p className="category-description">
          {categoryDescriptions[category]}
        </p>
      </div>
      
      <div className="questions-list">
        {questions.map((question) => (
          <Question
            key={question.id}
            question={question}
            value={responses.get(question.id)}
            onChange={(value) => onResponseChange(question.id, value)}
            error={errors?.get(question.id)}
          />
        ))}
      </div>
    </section>
  );
};
