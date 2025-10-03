/**
 * Questionnaire configuration with all questions for diet risk assessment
 * Focus areas: Diabetes and Hypertension risk factors
 */

import { QuestionnaireQuestion } from '../types/questionnaire';

export const QUESTIONNAIRE_QUESTIONS: QuestionnaireQuestion[] = [
  // Dietary Habits Section
  {
    id: 'dh_01',
    text: 'How many servings of fruits and vegetables do you consume per day?',
    category: 'dietary_habits',
    type: 'single_choice',
    options: [
      { value: 'none', label: 'None or less than 1', riskScore: 10 },
      { value: '1-2', label: '1-2 servings', riskScore: 7 },
      { value: '3-4', label: '3-4 servings', riskScore: 3 },
      { value: '5+', label: '5 or more servings', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'dh_02',
    text: 'How often do you consume sugary drinks (soda, juice, sweetened beverages)?',
    category: 'dietary_habits',
    type: 'single_choice',
    options: [
      { value: 'daily_multiple', label: 'Multiple times daily', riskScore: 10 },
      { value: 'daily', label: 'Once daily', riskScore: 7 },
      { value: 'weekly', label: '2-3 times per week', riskScore: 4 },
      { value: 'rarely', label: 'Rarely or never', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'dh_03',
    text: 'How often do you add salt to your food at the table?',
    category: 'dietary_habits',
    type: 'single_choice',
    options: [
      { value: 'always', label: 'Always', riskScore: 10 },
      { value: 'often', label: 'Often', riskScore: 7 },
      { value: 'sometimes', label: 'Sometimes', riskScore: 4 },
      { value: 'rarely', label: 'Rarely or never', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'dh_04',
    text: 'What type of cooking oil do you primarily use?',
    category: 'dietary_habits',
    type: 'single_choice',
    options: [
      { value: 'saturated', label: 'Butter, lard, or coconut oil', riskScore: 8 },
      { value: 'mixed', label: 'Vegetable or canola oil', riskScore: 4 },
      { value: 'healthy', label: 'Olive oil or avocado oil', riskScore: 0 },
      { value: 'none', label: 'I don\'t cook with oil', riskScore: 2 }
    ],
    validation: { required: true }
  },
  {
    id: 'dh_05',
    text: 'How many meals per week do you eat out or order takeout?',
    category: 'dietary_habits',
    type: 'single_choice',
    options: [
      { value: '10+', label: '10 or more', riskScore: 10 },
      { value: '6-9', label: '6-9 meals', riskScore: 7 },
      { value: '3-5', label: '3-5 meals', riskScore: 4 },
      { value: '0-2', label: '0-2 meals', riskScore: 0 }
    ],
    validation: { required: true }
  },

  // Food Frequency Section
  {
    id: 'ff_01',
    text: 'How often do you consume processed meats (bacon, sausage, deli meats)?',
    category: 'food_frequency',
    type: 'single_choice',
    options: [
      { value: 'daily', label: 'Daily', riskScore: 10 },
      { value: 'weekly', label: '3-6 times per week', riskScore: 7 },
      { value: 'occasional', label: '1-2 times per week', riskScore: 3 },
      { value: 'rarely', label: 'Rarely or never', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'ff_02',
    text: 'How often do you eat whole grain products (brown rice, whole wheat bread, oats)?',
    category: 'food_frequency',
    type: 'single_choice',
    options: [
      { value: 'rarely', label: 'Rarely or never', riskScore: 8 },
      { value: 'sometimes', label: '1-2 times per week', riskScore: 5 },
      { value: 'often', label: '3-5 times per week', riskScore: 2 },
      { value: 'daily', label: 'Daily', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'ff_03',
    text: 'How often do you consume fried foods?',
    category: 'food_frequency',
    type: 'single_choice',
    options: [
      { value: 'daily', label: 'Daily', riskScore: 10 },
      { value: 'weekly', label: '3-6 times per week', riskScore: 7 },
      { value: 'occasional', label: '1-2 times per week', riskScore: 3 },
      { value: 'rarely', label: 'Rarely or never', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'ff_04',
    text: 'How many servings of fish do you eat per week?',
    category: 'food_frequency',
    type: 'single_choice',
    options: [
      { value: 'none', label: 'None', riskScore: 6 },
      { value: '1', label: '1 serving', riskScore: 3 },
      { value: '2-3', label: '2-3 servings', riskScore: 0 },
      { value: '4+', label: '4 or more servings', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'ff_05',
    text: 'How often do you consume desserts or sweets?',
    category: 'food_frequency',
    type: 'single_choice',
    options: [
      { value: 'daily_multiple', label: 'Multiple times daily', riskScore: 10 },
      { value: 'daily', label: 'Once daily', riskScore: 7 },
      { value: 'weekly', label: '2-4 times per week', riskScore: 4 },
      { value: 'rarely', label: 'Once a week or less', riskScore: 1 }
    ],
    validation: { required: true }
  },

  // Lifestyle Section
  {
    id: 'ls_01',
    text: 'How many minutes of physical activity do you get per week?',
    category: 'lifestyle',
    type: 'single_choice',
    options: [
      { value: 'none', label: 'Less than 30 minutes', riskScore: 10 },
      { value: 'low', label: '30-60 minutes', riskScore: 7 },
      { value: 'moderate', label: '60-150 minutes', riskScore: 3 },
      { value: 'high', label: 'More than 150 minutes', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'ls_02',
    text: 'On average, how many hours of sleep do you get per night?',
    category: 'lifestyle',
    type: 'single_choice',
    options: [
      { value: 'less_5', label: 'Less than 5 hours', riskScore: 8 },
      { value: '5-6', label: '5-6 hours', riskScore: 5 },
      { value: '7-8', label: '7-8 hours', riskScore: 0 },
      { value: '9+', label: '9 or more hours', riskScore: 3 }
    ],
    validation: { required: true }
  },
  {
    id: 'ls_03',
    text: 'How would you describe your stress level?',
    category: 'lifestyle',
    type: 'single_choice',
    options: [
      { value: 'very_high', label: 'Very high', riskScore: 8 },
      { value: 'high', label: 'High', riskScore: 6 },
      { value: 'moderate', label: 'Moderate', riskScore: 3 },
      { value: 'low', label: 'Low', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'ls_04',
    text: 'Do you smoke or use tobacco products?',
    category: 'lifestyle',
    type: 'yes_no',
    options: [
      { value: 'yes', label: 'Yes', riskScore: 10 },
      { value: 'no', label: 'No', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'ls_05',
    text: 'How often do you consume alcohol?',
    category: 'lifestyle',
    type: 'single_choice',
    options: [
      { value: 'daily', label: 'Daily', riskScore: 8 },
      { value: 'weekly', label: '3-6 times per week', riskScore: 6 },
      { value: 'occasional', label: '1-2 times per week', riskScore: 2 },
      { value: 'rarely', label: 'Rarely or never', riskScore: 0 }
    ],
    validation: { required: true }
  },

  // Medical History Section
  {
    id: 'mh_01',
    text: 'Has a doctor ever told you that you have high blood pressure (hypertension)?',
    category: 'medical_history',
    type: 'yes_no',
    options: [
      { value: 'yes', label: 'Yes', riskScore: 10 },
      { value: 'no', label: 'No', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'mh_02',
    text: 'Has a doctor ever told you that you have high cholesterol?',
    category: 'medical_history',
    type: 'yes_no',
    options: [
      { value: 'yes', label: 'Yes', riskScore: 8 },
      { value: 'no', label: 'No', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'mh_03',
    text: 'Do you have a family history of diabetes?',
    category: 'medical_history',
    type: 'yes_no',
    options: [
      { value: 'yes', label: 'Yes', riskScore: 8 },
      { value: 'no', label: 'No', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'mh_04',
    text: 'Do you have a family history of heart disease?',
    category: 'medical_history',
    type: 'yes_no',
    options: [
      { value: 'yes', label: 'Yes', riskScore: 7 },
      { value: 'no', label: 'No', riskScore: 0 }
    ],
    validation: { required: true }
  },
  {
    id: 'mh_05',
    text: 'What is your current Body Mass Index (BMI) category?',
    category: 'medical_history',
    type: 'single_choice',
    options: [
      { value: 'underweight', label: 'Underweight (BMI < 18.5)', riskScore: 3 },
      { value: 'normal', label: 'Normal (BMI 18.5-24.9)', riskScore: 0 },
      { value: 'overweight', label: 'Overweight (BMI 25-29.9)', riskScore: 5 },
      { value: 'obese', label: 'Obese (BMI 30+)', riskScore: 10 }
    ],
    validation: { required: true }
  }
];

export const QUESTIONNAIRE_METADATA = {
  title: 'Diet & Lifestyle Risk Assessment',
  description: 'This assessment evaluates your dietary habits and lifestyle to identify potential risk factors for diabetes and hypertension.',
  version: '1.0.0',
  estimatedTime: 10, // minutes
  totalQuestions: QUESTIONNAIRE_QUESTIONS.length
};
