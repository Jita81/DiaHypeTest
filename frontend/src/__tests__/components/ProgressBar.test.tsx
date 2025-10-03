/**
 * ProgressBar Component Tests
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProgressBar } from '../../components/ProgressBar';

describe('ProgressBar Component', () => {
  it('renders with correct progress value', () => {
    render(<ProgressBar progress={50} />);
    
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '50');
  });

  it('displays progress percentage text', () => {
    render(<ProgressBar progress={75} />);
    
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('shows "Complete!" when progress is 100%', () => {
    render(<ProgressBar progress={100} />);
    
    expect(screen.getByText('Complete!')).toBeInTheDocument();
  });

  it('clamps progress to 0-100 range', () => {
    const { rerender } = render(<ProgressBar progress={150} />);
    let progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '100');
    
    rerender(<ProgressBar progress={-10} />);
    progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '0');
  });

  it('has proper ARIA attributes', () => {
    render(<ProgressBar progress={60} />);
    
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuemin', '0');
    expect(progressBar).toHaveAttribute('aria-valuemax', '100');
  });
});
