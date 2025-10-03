/**
 * Tests for Header component.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Header from '../Header';

describe('Header', () => {
  it('renders the application title', () => {
    render(<Header />);
    
    expect(screen.getByText(/diahypetest/i)).toBeInTheDocument();
  });

  it('renders the tagline', () => {
    render(<Header />);
    
    expect(screen.getByText(/physical activity & diabetes risk assessment/i)).toBeInTheDocument();
  });

  it('has proper semantic structure', () => {
    render(<Header />);
    
    const header = screen.getByRole('banner');
    expect(header).toBeInTheDocument();
    
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent(/diahypetest/i);
  });
});
