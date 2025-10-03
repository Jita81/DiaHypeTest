import { Question, QuestionCategory } from '../../shared/types';

/**
 * Diet Assessment Questions
 * Organized by category with weighted scoring
 */

export const QUESTIONS: Question[] = [
  // ============================================================================
  // PROTEINS (Category 1)
  // ============================================================================
  {
    id: 'protein_red_meat_frequency',
    category: 'proteins',
    type: 'frequency',
    text: 'How often do you consume red meat (beef, pork, lamb)?',
    description: 'Include all forms: fresh, processed, and in prepared meals',
    required: true,
    weight: 3.0, // Higher weight for important health indicator
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'protein_red_meat_portion',
    category: 'proteins',
    type: 'portion',
    text: 'What is your typical portion size for red meat?',
    description: 'Small: 3oz, Medium: 6oz, Large: 9oz, Extra Large: 12oz+',
    required: true,
    weight: 2.0,
    options: ['small', 'medium', 'large', 'extra_large'],
  },
  {
    id: 'protein_processed_meat',
    category: 'proteins',
    type: 'frequency',
    text: 'How often do you eat processed meats (bacon, sausage, deli meat)?',
    description: 'Processed meats have been linked to increased health risks',
    required: true,
    weight: 3.5,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'protein_poultry_frequency',
    category: 'proteins',
    type: 'frequency',
    text: 'How often do you eat poultry (chicken, turkey)?',
    required: true,
    weight: 1.5,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'protein_fish_frequency',
    category: 'proteins',
    type: 'frequency',
    text: 'How often do you consume fish or seafood?',
    description: 'Fish is a heart-healthy protein source rich in omega-3',
    required: true,
    weight: 2.0,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'protein_legumes_frequency',
    category: 'proteins',
    type: 'frequency',
    text: 'How often do you eat legumes (beans, lentils, chickpeas)?',
    required: true,
    weight: 2.0,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },

  // ============================================================================
  // CARBOHYDRATES (Category 2)
  // ============================================================================
  {
    id: 'carbs_whole_grains',
    category: 'carbohydrates',
    type: 'frequency',
    text: 'How often do you eat whole grains (brown rice, quinoa, whole wheat)?',
    description: 'Whole grains provide fiber and essential nutrients',
    required: true,
    weight: 2.5,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'carbs_refined_grains',
    category: 'carbohydrates',
    type: 'frequency',
    text: 'How often do you consume refined grains (white bread, white rice, pasta)?',
    required: true,
    weight: 2.5,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'carbs_sugary_foods',
    category: 'carbohydrates',
    type: 'frequency',
    text: 'How often do you eat sugary foods (candy, cookies, pastries)?',
    description: 'Includes desserts and sweet snacks',
    required: true,
    weight: 3.0,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'carbs_sugary_drinks',
    category: 'carbohydrates',
    type: 'frequency',
    text: 'How often do you drink sugar-sweetened beverages (soda, juice, sweet tea)?',
    required: true,
    weight: 3.5,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },

  // ============================================================================
  // FATS (Category 3)
  // ============================================================================
  {
    id: 'fats_fried_foods',
    category: 'fats',
    type: 'frequency',
    text: 'How often do you eat fried foods?',
    description: 'Includes deep-fried and pan-fried foods',
    required: true,
    weight: 3.0,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'fats_fast_food',
    category: 'fats',
    type: 'frequency',
    text: 'How often do you eat fast food?',
    required: true,
    weight: 3.0,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'fats_healthy_fats',
    category: 'fats',
    type: 'frequency',
    text: 'How often do you consume healthy fats (nuts, avocado, olive oil)?',
    description: 'Healthy fats support heart health and nutrient absorption',
    required: true,
    weight: 2.0,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'fats_butter_margarine',
    category: 'fats',
    type: 'frequency',
    text: 'How often do you use butter or margarine?',
    required: true,
    weight: 2.0,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },

  // ============================================================================
  // VEGETABLES (Category 4)
  // ============================================================================
  {
    id: 'vegetables_daily_servings',
    category: 'vegetables',
    type: 'number',
    text: 'How many servings of vegetables do you eat per day?',
    description: 'One serving = 1 cup raw or 1/2 cup cooked',
    required: true,
    weight: 3.0,
    validation: {
      min: 0,
      max: 15,
    },
  },
  {
    id: 'vegetables_variety',
    category: 'vegetables',
    type: 'multiple_choice',
    text: 'Which types of vegetables do you regularly consume?',
    description: 'Select all that apply',
    required: true,
    weight: 2.0,
    options: [
      'Leafy greens (spinach, kale)',
      'Cruciferous (broccoli, cauliflower)',
      'Root vegetables (carrots, beets)',
      'Tomatoes',
      'Peppers',
      'Onions/Garlic',
      'Squash',
      'Other',
    ],
  },

  // ============================================================================
  // FRUITS (Category 5)
  // ============================================================================
  {
    id: 'fruits_daily_servings',
    category: 'fruits',
    type: 'number',
    text: 'How many servings of fruit do you eat per day?',
    description: 'One serving = 1 medium fruit or 1/2 cup',
    required: true,
    weight: 2.5,
    validation: {
      min: 0,
      max: 15,
    },
  },
  {
    id: 'fruits_variety',
    category: 'fruits',
    type: 'boolean',
    text: 'Do you eat a variety of different colored fruits?',
    description: 'Different colors provide different nutrients',
    required: true,
    weight: 1.5,
  },

  // ============================================================================
  // DAIRY (Category 6)
  // ============================================================================
  {
    id: 'dairy_milk_frequency',
    category: 'dairy',
    type: 'frequency',
    text: 'How often do you consume dairy milk?',
    required: true,
    weight: 1.5,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'dairy_type',
    category: 'dairy',
    type: 'multiple_choice',
    text: 'What type of dairy products do you consume?',
    description: 'Select all that apply',
    required: true,
    weight: 2.0,
    options: [
      'Whole milk',
      'Low-fat milk',
      'Yogurt',
      'Cheese',
      'Ice cream',
      'Plant-based alternatives',
      'None',
    ],
  },

  // ============================================================================
  // HYDRATION (Category 7)
  // ============================================================================
  {
    id: 'hydration_water_daily',
    category: 'hydration',
    type: 'number',
    text: 'How many glasses of water do you drink per day?',
    description: 'One glass = 8 oz (240ml)',
    required: true,
    weight: 2.5,
    validation: {
      min: 0,
      max: 20,
    },
  },
  {
    id: 'hydration_caffeinated',
    category: 'hydration',
    type: 'number',
    text: 'How many caffeinated beverages do you consume per day?',
    description: 'Includes coffee, tea, energy drinks',
    required: true,
    weight: 2.0,
    validation: {
      min: 0,
      max: 15,
    },
  },

  // ============================================================================
  // EATING PATTERNS (Category 8)
  // ============================================================================
  {
    id: 'eating_breakfast',
    category: 'eating_patterns',
    type: 'frequency',
    text: 'How often do you eat breakfast?',
    required: true,
    weight: 2.0,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'eating_late_night',
    category: 'eating_patterns',
    type: 'frequency',
    text: 'How often do you eat late at night (within 2 hours of bedtime)?',
    required: true,
    weight: 2.5,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'eating_home_cooked',
    category: 'eating_patterns',
    type: 'frequency',
    text: 'How often do you eat home-cooked meals?',
    description: 'Meals prepared at home tend to be healthier',
    required: true,
    weight: 2.5,
    options: ['never', 'rarely', '1-2_per_week', '3-4_per_week', '5-6_per_week', 'daily', 'multiple_daily'],
  },
  {
    id: 'eating_mindful',
    category: 'eating_patterns',
    type: 'boolean',
    text: 'Do you eat while distracted (watching TV, working, etc.)?',
    description: 'Mindless eating can lead to overeating',
    required: true,
    weight: 1.5,
  },
  {
    id: 'eating_portion_control',
    category: 'eating_patterns',
    type: 'boolean',
    text: 'Do you pay attention to portion sizes when eating?',
    required: true,
    weight: 2.0,
  },
];

// Group questions by category for step-based navigation
export const QUESTIONS_BY_CATEGORY: Record<QuestionCategory, Question[]> = {
  proteins: QUESTIONS.filter((q) => q.category === 'proteins'),
  carbohydrates: QUESTIONS.filter((q) => q.category === 'carbohydrates'),
  fats: QUESTIONS.filter((q) => q.category === 'fats'),
  vegetables: QUESTIONS.filter((q) => q.category === 'vegetables'),
  fruits: QUESTIONS.filter((q) => q.category === 'fruits'),
  dairy: QUESTIONS.filter((q) => q.category === 'dairy'),
  hydration: QUESTIONS.filter((q) => q.category === 'hydration'),
  eating_patterns: QUESTIONS.filter((q) => q.category === 'eating_patterns'),
};

// Calculate total steps (one per category)
export const TOTAL_STEPS = Object.keys(QUESTIONS_BY_CATEGORY).length;

// Get questions for a specific step
export function getQuestionsForStep(step: number): Question[] {
  const categories = Object.keys(QUESTIONS_BY_CATEGORY) as QuestionCategory[];
  if (step < 0 || step >= categories.length) {
    return [];
  }
  return QUESTIONS_BY_CATEGORY[categories[step]];
}

// Get category for a specific step
export function getCategoryForStep(step: number): QuestionCategory | null {
  const categories = Object.keys(QUESTIONS_BY_CATEGORY) as QuestionCategory[];
  if (step < 0 || step >= categories.length) {
    return null;
  }
  return categories[step];
}
