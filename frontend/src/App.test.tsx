/**
 * Tests for main App component.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('App', () => {
  it('renders header', () => {
    render(<App />);
    
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByText(/diahypetest/i)).toBeInTheDocument();
  });

  it('renders introduction section', () => {
    render(<App />);
    
    expect(screen.getByText(/assess your physical activity level/i)).toBeInTheDocument();
    expect(screen.getByText(/30-40%/i)).toBeInTheDocument();
  });

  it('renders activity form', () => {
    render(<App />);
    
    expect(screen.getByText(/physical activity assessment/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /assess my activity level/i })).toBeInTheDocument();
  });

  it('renders footer with disclaimer', () => {
    render(<App />);
    
    expect(screen.getByText(/disclaimer/i)).toBeInTheDocument();
    expect(screen.getByText(/educational purposes only/i)).toBeInTheDocument();
  });

  it('toggles guidelines display', async () => {
    const user = userEvent.setup();
    render(<App />);

    const guidelinesButton = screen.getByRole('button', { name: /show activity guidelines/i });
    
    // Guidelines should not be visible initially
    expect(screen.queryByText(/who physical activity guidelines/i)).not.toBeInTheDocument();

    // Click to show guidelines
    await user.click(guidelinesButton);
    
    expect(screen.getByText(/who physical activity guidelines/i)).toBeInTheDocument();
    expect(guidelinesButton).toHaveTextContent(/hide activity guidelines/i);

    // Click to hide guidelines
    await user.click(guidelinesButton);
    
    expect(screen.queryByText(/who physical activity guidelines/i)).not.toBeInTheDocument();
    expect(guidelinesButton).toHaveTextContent(/show activity guidelines/i);
  });
});
