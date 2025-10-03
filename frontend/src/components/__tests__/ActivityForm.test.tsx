/**
 * Tests for ActivityForm component.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ActivityForm from '../ActivityForm';
import * as api from '../../services/api';

// Mock the API
vi.mock('../../services/api');

describe('ActivityForm', () => {
  const mockOnComplete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all form fields', () => {
    render(<ActivityForm onComplete={mockOnComplete} />);

    // Check for key form elements
    expect(screen.getByLabelText(/vigorous.*days/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/vigorous.*minutes/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/moderate.*days/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/moderate.*minutes/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/walking.*days/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/walking.*minutes/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/sitting/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/age/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/bmi/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/family history/i)).toBeInTheDocument();
  });

  it('has submit button', () => {
    render(<ActivityForm onComplete={mockOnComplete} />);
    
    const submitButton = screen.getByRole('button', { name: /assess my activity level/i });
    expect(submitButton).toBeInTheDocument();
    expect(submitButton).not.toBeDisabled();
  });

  it('validates form inputs', async () => {
    const user = userEvent.setup();
    render(<ActivityForm onComplete={mockOnComplete} />);

    const ageInput = screen.getByLabelText(/age/i);
    
    // Enter invalid age
    await user.clear(ageInput);
    await user.type(ageInput, '15');

    const submitButton = screen.getByRole('button', { name: /assess my activity level/i });
    await user.click(submitButton);

    // Should show validation error
    await waitFor(() => {
      expect(screen.getByText(/age must be between 18 and 120/i)).toBeInTheDocument();
    });

    // Should not call API
    expect(api.activityApi.assessActivity).not.toHaveBeenCalled();
  });

  it('submits form with valid data', async () => {
    const user = userEvent.setup();
    const mockResponse = {
      metrics: {
        total_vigorous_minutes_per_week: 90,
        total_moderate_minutes_per_week: 120,
        total_walking_minutes_per_week: 100,
        total_active_minutes_per_week: 310,
        vigorous_met_minutes: 720,
        moderate_met_minutes: 480,
        walking_met_minutes: 330,
        total_met_minutes: 1530,
        sitting_hours_per_day: 8,
        activity_level: 'high' as const,
      },
      risk_assessment: {
        risk_level: 'low' as const,
        risk_score: 25,
        activity_level: 'high' as const,
        activity_contribution: 'High activity',
        age_contribution: 'Low risk',
        sedentary_contribution: 'Moderate',
        family_history_contribution: 'None',
        risk_reduction_percentage: 35,
        recommendations: ['Keep it up'],
        meets_who_guidelines: true,
        timestamp: new Date().toISOString(),
      },
    };

    vi.mocked(api.activityApi.assessActivity).mockResolvedValue(mockResponse);

    render(<ActivityForm onComplete={mockOnComplete} />);

    // Fill in form
    const vigorousDays = screen.getByLabelText(/vigorous.*days/i);
    await user.clear(vigorousDays);
    await user.type(vigorousDays, '3');

    const vigorousMinutes = screen.getByLabelText(/vigorous.*minutes/i);
    await user.clear(vigorousMinutes);
    await user.type(vigorousMinutes, '30');

    // Submit form
    const submitButton = screen.getByRole('button', { name: /assess my activity level/i });
    await user.click(submitButton);

    // Wait for submission
    await waitFor(() => {
      expect(api.activityApi.assessActivity).toHaveBeenCalled();
      expect(mockOnComplete).toHaveBeenCalledWith(mockResponse);
    });
  });

  it('displays error message on API failure', async () => {
    const user = userEvent.setup();
    const mockError = new api.ApiError('Network error', 500);
    
    vi.mocked(api.activityApi.assessActivity).mockRejectedValue(mockError);

    render(<ActivityForm onComplete={mockOnComplete} />);

    const submitButton = screen.getByRole('button', { name: /assess my activity level/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/network error/i);
    });

    expect(mockOnComplete).not.toHaveBeenCalled();
  });

  it('disables submit button while submitting', async () => {
    const user = userEvent.setup();
    
    // Mock a slow API response
    vi.mocked(api.activityApi.assessActivity).mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    );

    render(<ActivityForm onComplete={mockOnComplete} />);

    const submitButton = screen.getByRole('button', { name: /assess my activity level/i });
    
    await user.click(submitButton);

    // Button should be disabled during submission
    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveAttribute('aria-busy', 'true');
  });

  it('clears field error when user corrects input', async () => {
    const user = userEvent.setup();
    render(<ActivityForm onComplete={mockOnComplete} />);

    const ageInput = screen.getByLabelText(/age/i);
    
    // Enter invalid value
    await user.clear(ageInput);
    await user.type(ageInput, '15');
    
    const submitButton = screen.getByRole('button', { name: /assess my activity level/i });
    await user.click(submitButton);

    // Error should appear
    await waitFor(() => {
      expect(screen.getByText(/age must be between 18 and 120/i)).toBeInTheDocument();
    });

    // Correct the value
    await user.clear(ageInput);
    await user.type(ageInput, '35');

    // Error should be cleared
    await waitFor(() => {
      expect(screen.queryByText(/age must be between 18 and 120/i)).not.toBeInTheDocument();
    });
  });

  it('handles checkbox for family history', async () => {
    const user = userEvent.setup();
    render(<ActivityForm onComplete={mockOnComplete} />);

    const checkbox = screen.getByLabelText(/family history/i);
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);
    expect(checkbox).toBeChecked();

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });
});
