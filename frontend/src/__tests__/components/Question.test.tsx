/**
 * Question Component Tests
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Question } from '../../components/Question';
import type { QuestionnaireQuestion } from '../../types/questionnaire';

describe('Question Component', () => {
  const mockQuestion: QuestionnaireQuestion = {
    id: 'test-1',
    text: 'How often do you eat vegetables?',
    category: 'dietary_habits',
    type: 'single_choice',
    options: [
      { value: 'daily', label: 'Daily', riskScore: 0 },
      { value: 'weekly', label: 'Weekly', riskScore: 5 },
      { value: 'rarely', label: 'Rarely', riskScore: 10 }
    ],
    validation: { required: true }
  };

  it('renders question text correctly', () => {
    const onChange = vi.fn();
    render(<Question question={mockQuestion} value={undefined} onChange={onChange} />);
    
    expect(screen.getByText(/How often do you eat vegetables/i)).toBeInTheDocument();
  });

  it('renders all options', () => {
    const onChange = vi.fn();
    render(<Question question={mockQuestion} value={undefined} onChange={onChange} />);
    
    expect(screen.getByLabelText(/Daily/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Weekly/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Rarely/i)).toBeInTheDocument();
  });

  it('shows required indicator for required questions', () => {
    const onChange = vi.fn();
    render(<Question question={mockQuestion} value={undefined} onChange={onChange} />);
    
    const requiredIndicator = screen.getByLabelText('required');
    expect(requiredIndicator).toBeInTheDocument();
  });

  it('calls onChange when option is selected', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    
    render(<Question question={mockQuestion} value={undefined} onChange={onChange} />);
    
    const dailyOption = screen.getByLabelText(/Daily/i);
    await user.click(dailyOption);
    
    expect(onChange).toHaveBeenCalledWith('daily');
  });

  it('shows selected option as checked', () => {
    const onChange = vi.fn();
    render(<Question question={mockQuestion} value="weekly" onChange={onChange} />);
    
    const weeklyOption = screen.getByLabelText(/Weekly/i) as HTMLInputElement;
    expect(weeklyOption.checked).toBe(true);
  });

  it('displays error message when provided', () => {
    const onChange = vi.fn();
    const error = 'This field is required';
    
    render(<Question question={mockQuestion} value={undefined} onChange={onChange} error={error} />);
    
    expect(screen.getByRole('alert')).toHaveTextContent(error);
  });
});
