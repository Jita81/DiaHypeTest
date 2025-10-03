/**
 * Tests for Guidelines component.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Guidelines from '../Guidelines';

describe('Guidelines', () => {
  it('renders WHO guidelines title', () => {
    render(<Guidelines />);
    
    expect(screen.getByText(/who physical activity guidelines/i)).toBeInTheDocument();
  });

  it('displays all three activity types', () => {
    render(<Guidelines />);
    
    expect(screen.getByText(/moderate activity/i)).toBeInTheDocument();
    expect(screen.getByText(/vigorous activity/i)).toBeInTheDocument();
    expect(screen.getByText(/strength training/i)).toBeInTheDocument();
  });

  it('shows recommended durations', () => {
    render(<Guidelines />);
    
    expect(screen.getByText(/150-300 minutes\/week/i)).toBeInTheDocument();
    expect(screen.getByText(/75-150 minutes\/week/i)).toBeInTheDocument();
    expect(screen.getByText(/2\+ days\/week/i)).toBeInTheDocument();
  });

  it('displays activity examples', () => {
    render(<Guidelines />);
    
    // Moderate examples
    expect(screen.getByText(/brisk walking/i)).toBeInTheDocument();
    
    // Vigorous examples
    expect(screen.getByText(/running or jogging/i)).toBeInTheDocument();
    
    // Strength examples
    expect(screen.getByText(/weight training/i)).toBeInTheDocument();
  });

  it('shows diabetes prevention information', () => {
    render(<Guidelines />);
    
    expect(screen.getByText(/diabetes prevention/i)).toBeInTheDocument();
    expect(screen.getByText(/30-40%/i)).toBeInTheDocument();
  });
});
