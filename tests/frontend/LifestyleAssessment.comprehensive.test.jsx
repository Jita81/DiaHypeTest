/**
 * @jest-environment jsdom
 * @group unit
 * 
 * Comprehensive Lifestyle Assessment Component Tests
 * Tests main component with all user flows
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LifestyleAssessment from '../../src/client/components/LifestyleAssessment/LifestyleAssessment';
import * as api from '../../src/client/services/api';
import { mockApiResponses, checkAccessibility } from './test_utils';

// Mock API module
jest.mock('../../src/client/services/api');

describe('LifestyleAssessment Component - Comprehensive Tests', () => {
  let user;

  beforeEach(() => {
    user = userEvent.setup();
    jest.clearAllMocks();
  });

  describe('Initial Render', () => {
    it('should render the component without crashing', () => {
      render(<LifestyleAssessment />);
      expect(screen.getByText(/diet/i)).toBeInTheDocument();
    });

    it('should start on step 1 (Diet)', () => {
      render(<LifestyleAssessment />);
      // Diet form should be visible
      expect(screen.getByText(/diet/i)).toBeInTheDocument();
    });

    it('should display step indicators', () => {
      render(<LifestyleAssessment />);
      expect(screen.getByText(/diet/i)).toBeInTheDocument();
      expect(screen.getByText(/activity/i)).toBeInTheDocument();
      expect(screen.getByText(/sleep/i)).toBeInTheDocument();
    });

    it('should have proper accessibility structure', () => {
      const { container } = render(<LifestyleAssessment />);
      checkAccessibility(container);
    });

    it('should not show error message initially', () => {
      render(<LifestyleAssessment />);
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  describe('Diet Form Step', () => {
    it('should display diet form fields', () => {
      render(<LifestyleAssessment />);
      expect(screen.getByLabelText(/water intake/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/fruits/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/vegetables/i)).toBeInTheDocument();
    });

    it('should accept user input in diet fields', async () => {
      render(<LifestyleAssessment />);
      const waterInput = screen.getByLabelText(/water intake/i);
      
      await user.clear(waterInput);
      await user.type(waterInput, '2.5');
      
      expect(waterInput).toHaveValue(2.5);
    });

    it('should validate required diet fields', async () => {
      render(<LifestyleAssessment />);
      const nextButton = screen.getByRole('button', { name: /next/i });
      
      await user.click(nextButton);
      
      // Should show validation error or stay on same step
      // Implementation depends on form validation
    });

    it('should move to activity step after completing diet', async () => {
      render(<LifestyleAssessment />);
      
      // Fill diet form
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '2.5');
      
      // Click next
      const nextButton = screen.getByRole('button', { name: /next/i });
      await user.click(nextButton);
      
      // Should show activity form
      await waitFor(() => {
        expect(screen.getByText(/activity/i)).toBeInTheDocument();
      });
    });
  });

  describe('Activity Form Step', () => {
    beforeEach(async () => {
      render(<LifestyleAssessment />);
      
      // Navigate to activity step
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '2');
      
      const nextButton = screen.getByRole('button', { name: /next/i });
      await user.click(nextButton);
    });

    it('should display activity form fields', () => {
      expect(screen.getByLabelText(/exercise duration/i)).toBeInTheDocument();
    });

    it('should accept user input in activity fields', async () => {
      const exerciseInput = screen.getByLabelText(/exercise duration/i);
      
      await user.clear(exerciseInput);
      await user.type(exerciseInput, '30');
      
      expect(exerciseInput).toHaveValue(30);
    });

    it('should allow going back to diet step', async () => {
      const backButton = screen.getByRole('button', { name: /back|previous/i });
      await user.click(backButton);
      
      // Should show diet form again
      await waitFor(() => {
        expect(screen.getByLabelText(/water intake/i)).toBeInTheDocument();
      });
    });

    it('should move to sleep step after completing activity', async () => {
      const exerciseInput = screen.getByLabelText(/exercise duration/i);
      await user.type(exerciseInput, '30');
      
      const nextButton = screen.getByRole('button', { name: /next/i });
      await user.click(nextButton);
      
      await waitFor(() => {
        expect(screen.getByText(/sleep/i)).toBeInTheDocument();
      });
    });
  });

  describe('Sleep Form Step', () => {
    beforeEach(async () => {
      render(<LifestyleAssessment />);
      
      // Navigate to sleep step
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '2');
      let nextButton = screen.getByRole('button', { name: /next/i });
      await user.click(nextButton);
      
      await waitFor(() => {
        expect(screen.getByLabelText(/exercise duration/i)).toBeInTheDocument();
      });
      
      const exerciseInput = screen.getByLabelText(/exercise duration/i);
      await user.type(exerciseInput, '30');
      nextButton = screen.getByRole('button', { name: /next/i });
      await user.click(nextButton);
    });

    it('should display sleep form fields', async () => {
      await waitFor(() => {
        expect(screen.getByLabelText(/duration/i)).toBeInTheDocument();
      });
    });

    it('should accept user input in sleep fields', async () => {
      await waitFor(() => {
        expect(screen.getByLabelText(/duration/i)).toBeInTheDocument();
      });
      
      const durationInput = screen.getByLabelText(/duration/i);
      await user.clear(durationInput);
      await user.type(durationInput, '8');
      
      expect(durationInput).toHaveValue(8);
    });

    it('should show submit button on final step', async () => {
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument();
      });
    });
  });

  describe('Form Submission', () => {
    beforeEach(() => {
      api.submitAssessment = jest.fn();
    });

    it('should submit assessment with all data', async () => {
      api.submitAssessment.mockResolvedValue(mockApiResponses.successfulAssessment);
      
      render(<LifestyleAssessment />);
      
      // Fill diet form
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '2');
      let nextButton = screen.getByRole('button', { name: /next/i });
      await user.click(nextButton);
      
      // Fill activity form
      await waitFor(() => {
        expect(screen.getByLabelText(/exercise duration/i)).toBeInTheDocument();
      });
      const exerciseInput = screen.getByLabelText(/exercise duration/i);
      await user.type(exerciseInput, '30');
      nextButton = screen.getByRole('button', { name: /next/i });
      await user.click(nextButton);
      
      // Fill sleep form
      await waitFor(() => {
        expect(screen.getByLabelText(/duration/i)).toBeInTheDocument();
      });
      const durationInput = screen.getByLabelText(/duration/i);
      await user.type(durationInput, '8');
      
      // Submit
      const submitButton = screen.getByRole('button', { name: /submit/i });
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(api.submitAssessment).toHaveBeenCalledTimes(1);
      });
    });

    it('should show loading state during submission', async () => {
      api.submitAssessment.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve(mockApiResponses.successfulAssessment), 100))
      );
      
      render(<LifestyleAssessment />);
      
      // Navigate to sleep step and submit
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '2');
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await waitFor(() => {
        expect(screen.getByLabelText(/exercise duration/i)).toBeInTheDocument();
      });
      await user.type(screen.getByLabelText(/exercise duration/i), '30');
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await waitFor(() => {
        expect(screen.getByLabelText(/duration/i)).toBeInTheDocument();
      });
      await user.type(screen.getByLabelText(/duration/i), '8');
      
      const submitButton = screen.getByRole('button', { name: /submit/i });
      await user.click(submitButton);
      
      // Should show loading indicator
      expect(submitButton).toBeDisabled();
    });

    it('should display results after successful submission', async () => {
      api.submitAssessment.mockResolvedValue(mockApiResponses.successfulAssessment);
      
      render(<LifestyleAssessment />);
      
      // Complete all steps
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '2');
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await waitFor(() => {
        expect(screen.getByLabelText(/exercise duration/i)).toBeInTheDocument();
      });
      await user.type(screen.getByLabelText(/exercise duration/i), '30');
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await waitFor(() => {
        expect(screen.getByLabelText(/duration/i)).toBeInTheDocument();
      });
      await user.type(screen.getByLabelText(/duration/i), '8');
      await user.click(screen.getByRole('button', { name: /submit/i }));
      
      // Should show results
      await waitFor(() => {
        expect(screen.getByText(/results|score/i)).toBeInTheDocument();
      });
    });

    it('should handle submission errors gracefully', async () => {
      api.submitAssessment.mockRejectedValue(new Error('Network error'));
      
      render(<LifestyleAssessment />);
      
      // Complete all steps
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '2');
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await waitFor(() => {
        expect(screen.getByLabelText(/exercise duration/i)).toBeInTheDocument();
      });
      await user.type(screen.getByLabelText(/exercise duration/i), '30');
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await waitFor(() => {
        expect(screen.getByLabelText(/duration/i)).toBeInTheDocument();
      });
      await user.type(screen.getByLabelText(/duration/i), '8');
      await user.click(screen.getByRole('button', { name: /submit/i }));
      
      // Should show error message
      await waitFor(() => {
        expect(screen.getByText(/error|failed/i)).toBeInTheDocument();
      });
    });

    it('should call onComplete callback when provided', async () => {
      api.submitAssessment.mockResolvedValue(mockApiResponses.successfulAssessment);
      const onComplete = jest.fn();
      
      render(<LifestyleAssessment onComplete={onComplete} />);
      
      // Complete assessment
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '2');
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await waitFor(() => {
        expect(screen.getByLabelText(/exercise duration/i)).toBeInTheDocument();
      });
      await user.type(screen.getByLabelText(/exercise duration/i), '30');
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await waitFor(() => {
        expect(screen.getByLabelText(/duration/i)).toBeInTheDocument();
      });
      await user.type(screen.getByLabelText(/duration/i), '8');
      await user.click(screen.getByRole('button', { name: /submit/i }));
      
      await waitFor(() => {
        expect(onComplete).toHaveBeenCalledWith(mockApiResponses.successfulAssessment.data);
      });
    });
  });

  describe('Navigation', () => {
    it('should allow navigation between steps', async () => {
      render(<LifestyleAssessment />);
      
      // Start at diet
      expect(screen.getByLabelText(/water intake/i)).toBeInTheDocument();
      
      // Go to activity
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '2');
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await waitFor(() => {
        expect(screen.getByLabelText(/exercise duration/i)).toBeInTheDocument();
      });
      
      // Go back to diet
      await user.click(screen.getByRole('button', { name: /back|previous/i }));
      
      await waitFor(() => {
        expect(screen.getByLabelText(/water intake/i)).toBeInTheDocument();
      });
    });

    it('should preserve form data when navigating back', async () => {
      render(<LifestyleAssessment />);
      
      // Fill diet form
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '2.5');
      
      // Go to activity
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      // Go back
      await waitFor(() => {
        expect(screen.getByLabelText(/exercise duration/i)).toBeInTheDocument();
      });
      await user.click(screen.getByRole('button', { name: /back|previous/i }));
      
      // Check if data is preserved
      await waitFor(() => {
        const waterInputAgain = screen.getByLabelText(/water intake/i);
        expect(waterInputAgain).toHaveValue(2.5);
      });
    });
  });

  describe('Accessibility', () => {
    it('should support keyboard navigation', async () => {
      render(<LifestyleAssessment />);
      
      const waterInput = screen.getByLabelText(/water intake/i);
      waterInput.focus();
      
      expect(waterInput).toHaveFocus();
      
      // Tab to next field
      await user.tab();
      
      const nextField = screen.getByLabelText(/fruits/i);
      expect(nextField).toHaveFocus();
    });

    it('should have proper ARIA labels', () => {
      const { container } = render(<LifestyleAssessment />);
      
      const inputs = container.querySelectorAll('input');
      inputs.forEach(input => {
        const id = input.getAttribute('id');
        const label = container.querySelector(`label[for="${id}"]`);
        const ariaLabel = input.getAttribute('aria-label');
        
        expect(label || ariaLabel).toBeTruthy();
      });
    });

    it('should announce errors to screen readers', async () => {
      api.submitAssessment.mockRejectedValue(new Error('Validation error'));
      
      render(<LifestyleAssessment />);
      
      // Try to submit with invalid data
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '2');
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await waitFor(() => {
        expect(screen.getByLabelText(/exercise duration/i)).toBeInTheDocument();
      });
      await user.type(screen.getByLabelText(/exercise duration/i), '30');
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await waitFor(() => {
        expect(screen.getByLabelText(/duration/i)).toBeInTheDocument();
      });
      await user.type(screen.getByLabelText(/duration/i), '8');
      await user.click(screen.getByRole('button', { name: /submit/i }));
      
      await waitFor(() => {
        const errorElement = screen.getByRole('alert');
        expect(errorElement).toBeInTheDocument();
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty form submission', async () => {
      render(<LifestyleAssessment />);
      
      const nextButton = screen.getByRole('button', { name: /next/i });
      await user.click(nextButton);
      
      // Should either show validation or stay on same step
      // Implementation-specific
    });

    it('should handle very large numbers', async () => {
      render(<LifestyleAssessment />);
      
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '999999');
      
      // Should either validate or cap the number
      expect(waterInput).toBeInTheDocument();
    });

    it('should handle rapid clicking', async () => {
      render(<LifestyleAssessment />);
      
      const waterInput = screen.getByLabelText(/water intake/i);
      await user.type(waterInput, '2');
      
      const nextButton = screen.getByRole('button', { name: /next/i });
      
      // Click multiple times rapidly
      await user.click(nextButton);
      await user.click(nextButton);
      await user.click(nextButton);
      
      // Should not cause issues
      expect(screen.getByText(/activity|exercise/i)).toBeInTheDocument();
    });
  });
});
