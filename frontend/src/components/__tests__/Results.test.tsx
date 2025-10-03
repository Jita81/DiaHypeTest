/**
 * Tests for Results component.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Results from '../Results';
import type { AssessmentResponse } from '../../types/activity';

describe('Results', () => {
  const mockOnReset = vi.fn();

  const mockAssessment: AssessmentResponse = {
    metrics: {
      total_vigorous_minutes_per_week: 90,
      total_moderate_minutes_per_week: 150,
      total_walking_minutes_per_week: 120,
      total_active_minutes_per_week: 360,
      vigorous_met_minutes: 720,
      moderate_met_minutes: 600,
      walking_met_minutes: 396,
      total_met_minutes: 1716,
      sitting_hours_per_day: 6,
      activity_level: 'high',
    },
    risk_assessment: {
      risk_level: 'low',
      risk_score: 22.5,
      activity_level: 'high',
      activity_contribution: 'High activity level significantly reduces risk',
      age_contribution: 'Age is not a significant risk factor',
      bmi_contribution: 'BMI is within healthy range',
      sedentary_contribution: 'Moderate sedentary time - acceptable',
      family_history_contribution: 'No family history reported',
      risk_reduction_percentage: 38.5,
      recommendations: [
        'Excellent! Maintain your current activity level',
        'Ensure adequate rest and recovery',
        'Stay hydrated and eat balanced meals',
      ],
      meets_who_guidelines: true,
      timestamp: '2025-10-03T12:00:00',
    },
  };

  it('renders assessment results', () => {
    render(<Results assessment={mockAssessment} onReset={mockOnReset} />);

    // Check for main sections
    expect(screen.getByText(/your assessment results/i)).toBeInTheDocument();
    expect(screen.getByText(/diabetes risk level/i)).toBeInTheDocument();
    expect(screen.getByText(/activity level/i)).toBeInTheDocument();
  });

  it('displays risk level correctly', () => {
    render(<Results assessment={mockAssessment} onReset={mockOnReset} />);

    expect(screen.getByText(/low risk/i)).toBeInTheDocument();
    expect(screen.getByText(/score: 22.5\/100/i)).toBeInTheDocument();
  });

  it('displays activity level correctly', () => {
    render(<Results assessment={mockAssessment} onReset={mockOnReset} />);

    expect(screen.getByText(/high activity/i)).toBeInTheDocument();
    expect(screen.getByText(/1716 met-min\/week/i)).toBeInTheDocument();
  });

  it('shows WHO guidelines compliance', () => {
    render(<Results assessment={mockAssessment} onReset={mockOnReset} />);

    expect(screen.getByText(/meets who guidelines/i)).toBeInTheDocument();
  });

  it('displays risk reduction percentage', () => {
    render(<Results assessment={mockAssessment} onReset={mockOnReset} />);

    expect(screen.getByText(/38.5%/i)).toBeInTheDocument();
    expect(screen.getByText(/risk reduction from physical activity/i)).toBeInTheDocument();
  });

  it('shows activity breakdown metrics', () => {
    render(<Results assessment={mockAssessment} onReset={mockOnReset} />);

    expect(screen.getByText(/vigorous activity/i)).toBeInTheDocument();
    expect(screen.getByText(/90 min\/week/i)).toBeInTheDocument();
    
    expect(screen.getByText(/moderate activity/i)).toBeInTheDocument();
    expect(screen.getByText(/150 min\/week/i)).toBeInTheDocument();
    
    expect(screen.getByText(/walking/i)).toBeInTheDocument();
    expect(screen.getByText(/120 min\/week/i)).toBeInTheDocument();
  });

  it('displays all recommendations', () => {
    render(<Results assessment={mockAssessment} onReset={mockOnReset} />);

    mockAssessment.risk_assessment.recommendations.forEach(rec => {
      expect(screen.getByText(rec)).toBeInTheDocument();
    });
  });

  it('displays contributing factors', () => {
    render(<Results assessment={mockAssessment} onReset={mockOnReset} />);

    expect(screen.getByText(/high activity level significantly reduces risk/i)).toBeInTheDocument();
    expect(screen.getByText(/age is not a significant risk factor/i)).toBeInTheDocument();
    expect(screen.getByText(/bmi is within healthy range/i)).toBeInTheDocument();
  });

  it('calls onReset when new assessment button is clicked', async () => {
    const user = userEvent.setup();
    render(<Results assessment={mockAssessment} onReset={mockOnReset} />);

    const resetButton = screen.getByRole('button', { name: /new assessment/i });
    await user.click(resetButton);

    expect(mockOnReset).toHaveBeenCalledTimes(1);
  });

  it('renders with high risk assessment', () => {
    const highRiskAssessment: AssessmentResponse = {
      ...mockAssessment,
      risk_assessment: {
        ...mockAssessment.risk_assessment,
        risk_level: 'high',
        risk_score: 72.0,
      },
    };

    render(<Results assessment={highRiskAssessment} onReset={mockOnReset} />);

    expect(screen.getByText(/high risk/i)).toBeInTheDocument();
    expect(screen.getByText(/score: 72\/100/i)).toBeInTheDocument();
  });

  it('renders with low activity level', () => {
    const lowActivityAssessment: AssessmentResponse = {
      ...mockAssessment,
      metrics: {
        ...mockAssessment.metrics,
        activity_level: 'low',
        total_met_minutes: 300,
      },
      risk_assessment: {
        ...mockAssessment.risk_assessment,
        activity_level: 'low',
        meets_who_guidelines: false,
      },
    };

    render(<Results assessment={lowActivityAssessment} onReset={mockOnReset} />);

    expect(screen.getByText(/low activity/i)).toBeInTheDocument();
    expect(screen.getByText(/below who guidelines/i)).toBeInTheDocument();
  });

  it('handles missing BMI contribution', () => {
    const noBmiAssessment: AssessmentResponse = {
      ...mockAssessment,
      risk_assessment: {
        ...mockAssessment.risk_assessment,
        bmi_contribution: undefined,
      },
    };

    render(<Results assessment={noBmiAssessment} onReset={mockOnReset} />);

    // Should render without BMI section
    expect(screen.queryByText(/bmi is within healthy range/i)).not.toBeInTheDocument();
  });
});
