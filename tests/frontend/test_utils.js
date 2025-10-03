/**
 * Frontend Test Utilities and Helpers
 * Shared utilities for React component testing
 */

import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/**
 * Custom render function with common providers
 */
export function renderWithProviders(ui, options = {}) {
  return {
    user: userEvent.setup(),
    ...render(ui, options),
  };
}

/**
 * Mock API responses
 */
export const mockApiResponses = {
  successfulAssessment: {
    success: true,
    data: {
      id: 'test-assessment-123',
      date: new Date().toISOString(),
      diet: {
        waterIntake: 2.5,
        fruits: 3,
        vegetables: 4,
        proteins: 2,
        grains: 3,
        dairy: 2,
        sugaryDrinks: 0,
        fastFood: 0,
      },
      activity: {
        exerciseDuration: 30,
        intensity: 'moderate',
        steps: 8000,
      },
      sleep: {
        duration: 8,
        quality: 'good',
      },
      scores: {
        overall: 85,
        diet: 88,
        activity: 82,
        sleep: 85,
      },
      recommendations: {
        diet: [],
        activity: ['Aim for 10,000 steps per day'],
        sleep: [],
      },
      createdAt: new Date().toISOString(),
    },
  },
  
  excellentAssessment: {
    success: true,
    data: {
      id: 'test-assessment-excellent',
      date: new Date().toISOString(),
      diet: {
        waterIntake: 3,
        fruits: 4,
        vegetables: 5,
        proteins: 3,
        grains: 3,
        dairy: 2,
        sugaryDrinks: 0,
        fastFood: 0,
      },
      activity: {
        exerciseDuration: 60,
        intensity: 'high',
        steps: 12000,
      },
      sleep: {
        duration: 8,
        quality: 'excellent',
      },
      scores: {
        overall: 95,
        diet: 96,
        activity: 95,
        sleep: 94,
      },
      recommendations: {
        diet: [],
        activity: [],
        sleep: [],
      },
      createdAt: new Date().toISOString(),
    },
  },
  
  poorAssessment: {
    success: true,
    data: {
      id: 'test-assessment-poor',
      date: new Date().toISOString(),
      diet: {
        waterIntake: 0.5,
        fruits: 0,
        vegetables: 0,
        proteins: 1,
        grains: 2,
        dairy: 0,
        sugaryDrinks: 5,
        fastFood: 3,
      },
      activity: {
        exerciseDuration: 0,
        intensity: 'low',
        steps: 1000,
      },
      sleep: {
        duration: 4,
        quality: 'poor',
      },
      scores: {
        overall: 25,
        diet: 20,
        activity: 25,
        sleep: 30,
      },
      recommendations: {
        diet: [
          'Increase water intake to at least 2 liters per day',
          'Aim for at least 2-3 servings of fruits daily',
          'Include 3-5 servings of vegetables in your daily diet',
          'Reduce sugary drink consumption',
          'Limit fast food intake and opt for home-cooked meals',
        ],
        activity: [
          'Try to reach 10,000 steps per day for optimal health',
          'Aim for at least 30 minutes of exercise daily',
          'Try to include moderate to high-intensity activities',
        ],
        sleep: [
          'Aim for 7-9 hours of sleep per night',
          'Focus on improving sleep quality through better sleep hygiene',
        ],
      },
      createdAt: new Date().toISOString(),
    },
  },

  assessmentsList: {
    success: true,
    data: [
      {
        id: 'assessment-1',
        date: new Date(Date.now() - 86400000).toISOString(),
        scores: { overall: 85, diet: 88, activity: 82, sleep: 85 },
      },
      {
        id: 'assessment-2',
        date: new Date(Date.now() - 172800000).toISOString(),
        scores: { overall: 80, diet: 82, activity: 78, sleep: 80 },
      },
      {
        id: 'assessment-3',
        date: new Date(Date.now() - 259200000).toISOString(),
        scores: { overall: 75, diet: 78, activity: 72, sleep: 76 },
      },
    ],
    count: 3,
  },

  trendsData: {
    success: true,
    data: {
      dates: [
        new Date(Date.now() - 259200000).toISOString(),
        new Date(Date.now() - 172800000).toISOString(),
        new Date(Date.now() - 86400000).toISOString(),
      ],
      overallScores: [75, 80, 85],
      dietScores: [78, 82, 88],
      activityScores: [72, 78, 82],
      sleepScores: [76, 80, 85],
      averages: {
        overall: 80,
        diet: 83,
        activity: 77,
        sleep: 80,
      },
    },
  },

  validationError: {
    success: false,
    error: 'Validation failed',
    errors: [
      { field: 'diet.waterIntake', message: 'Water intake exceeds maximum' },
    ],
  },

  networkError: new Error('Network error'),
  
  serverError: {
    success: false,
    error: 'Internal server error',
  },
};

/**
 * Wait for async operations
 */
export const waitFor = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Fill form fields helper
 */
export async function fillDietForm(user, screen, data = {}) {
  const defaults = {
    waterIntake: '2.5',
    fruits: '3',
    vegetables: '4',
    proteins: '2',
    grains: '3',
    dairy: '2',
    sugaryDrinks: '0',
    fastFood: '0',
  };
  
  const formData = { ...defaults, ...data };
  
  const waterInput = screen.getByLabelText(/water intake/i);
  const fruitsInput = screen.getByLabelText(/fruits/i);
  const vegetablesInput = screen.getByLabelText(/vegetables/i);
  const proteinsInput = screen.getByLabelText(/proteins/i);
  
  await user.clear(waterInput);
  await user.type(waterInput, formData.waterIntake);
  
  await user.clear(fruitsInput);
  await user.type(fruitsInput, formData.fruits);
  
  await user.clear(vegetablesInput);
  await user.type(vegetablesInput, formData.vegetables);
  
  await user.clear(proteinsInput);
  await user.type(proteinsInput, formData.proteins);
}

/**
 * Fill activity form helper
 */
export async function fillActivityForm(user, screen, data = {}) {
  const defaults = {
    exerciseDuration: '30',
    steps: '8000',
  };
  
  const formData = { ...defaults, ...data };
  
  const exerciseInput = screen.getByLabelText(/exercise duration/i);
  await user.clear(exerciseInput);
  await user.type(exerciseInput, formData.exerciseDuration);
  
  if (screen.queryByLabelText(/steps/i)) {
    const stepsInput = screen.getByLabelText(/steps/i);
    await user.clear(stepsInput);
    await user.type(stepsInput, formData.steps);
  }
}

/**
 * Fill sleep form helper
 */
export async function fillSleepForm(user, screen, data = {}) {
  const defaults = {
    duration: '8',
  };
  
  const formData = { ...defaults, ...data };
  
  const durationInput = screen.getByLabelText(/duration/i);
  await user.clear(durationInput);
  await user.type(durationInput, formData.duration);
}

/**
 * Check accessibility
 */
export function checkAccessibility(container) {
  // Check for proper heading hierarchy
  const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
  expect(headings.length).toBeGreaterThan(0);
  
  // Check all images have alt text
  const images = container.querySelectorAll('img');
  images.forEach(img => {
    expect(img).toHaveAttribute('alt');
  });
  
  // Check all form inputs have labels
  const inputs = container.querySelectorAll('input, textarea, select');
  inputs.forEach(input => {
    const id = input.getAttribute('id');
    if (id) {
      const label = container.querySelector(`label[for="${id}"]`);
      expect(label || input.getAttribute('aria-label')).toBeTruthy();
    }
  });
  
  // Check all buttons have text or aria-label
  const buttons = container.querySelectorAll('button');
  buttons.forEach(button => {
    expect(
      button.textContent.trim().length > 0 || 
      button.getAttribute('aria-label')
    ).toBeTruthy();
  });
}

/**
 * Mock successful API call
 */
export function mockApiSuccess(response) {
  return jest.fn().mockResolvedValue({ data: response });
}

/**
 * Mock failed API call
 */
export function mockApiError(error) {
  return jest.fn().mockRejectedValue(error);
}

/**
 * Test IDs for easier selection
 */
export const testIds = {
  dietForm: 'diet-form',
  activityForm: 'activity-form',
  sleepForm: 'sleep-form',
  assessmentResults: 'assessment-results',
  scoreCard: 'score-card',
  recommendationsList: 'recommendations-list',
  assessmentHistory: 'assessment-history',
  trendsChart: 'trends-chart',
  nextButton: 'next-button',
  prevButton: 'prev-button',
  submitButton: 'submit-button',
  errorMessage: 'error-message',
  loadingSpinner: 'loading-spinner',
};

export default {
  renderWithProviders,
  mockApiResponses,
  waitFor,
  fillDietForm,
  fillActivityForm,
  fillSleepForm,
  checkAccessibility,
  mockApiSuccess,
  mockApiError,
  testIds,
};
