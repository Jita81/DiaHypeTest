import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LifestyleAssessment from '../../client/components/LifestyleAssessment/LifestyleAssessment';
import * as api from '../../client/services/api';

jest.mock('../../client/services/api');

describe('LifestyleAssessment Component', () => {
  const mockOnComplete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the diet form initially', () => {
    render(<LifestyleAssessment onComplete={mockOnComplete} />);
    
    expect(screen.getByText('Diet Assessment')).toBeInTheDocument();
    expect(screen.getByLabelText(/Water Intake/i)).toBeInTheDocument();
  });

  it('shows progress steps', () => {
    render(<LifestyleAssessment onComplete={mockOnComplete} />);
    
    expect(screen.getByText('Diet')).toBeInTheDocument();
    expect(screen.getByText('Activity')).toBeInTheDocument();
    expect(screen.getByText('Sleep')).toBeInTheDocument();
  });

  it('navigates to activity form after submitting diet', async () => {
    const user = userEvent.setup();
    render(<LifestyleAssessment onComplete={mockOnComplete} />);
    
    // Fill out diet form
    await user.type(screen.getByLabelText(/Water Intake/i), '2.5');
    await user.type(screen.getByLabelText(/Fruits/i), '3');
    await user.type(screen.getByLabelText(/Vegetables/i), '4');
    await user.type(screen.getByLabelText(/Proteins/i), '2');
    await user.type(screen.getByLabelText(/Grains/i), '3');
    await user.type(screen.getByLabelText(/Dairy/i), '2');
    await user.type(screen.getByLabelText(/Sugary Drinks/i), '0');
    await user.type(screen.getByLabelText(/Fast Food/i), '0');
    
    // Submit
    await user.click(screen.getByText('Next: Activity'));
    
    // Check that we're on the activity form
    await waitFor(() => {
      expect(screen.getByText('Activity Assessment')).toBeInTheDocument();
    });
  });

  it('allows going back from activity to diet', async () => {
    const user = userEvent.setup();
    render(<LifestyleAssessment onComplete={mockOnComplete} />);
    
    // Navigate to activity
    await user.type(screen.getByLabelText(/Water Intake/i), '2.5');
    await user.type(screen.getByLabelText(/Fruits/i), '3');
    await user.type(screen.getByLabelText(/Vegetables/i), '4');
    await user.type(screen.getByLabelText(/Proteins/i), '2');
    await user.type(screen.getByLabelText(/Grains/i), '3');
    await user.type(screen.getByLabelText(/Dairy/i), '2');
    await user.type(screen.getByLabelText(/Sugary Drinks/i), '0');
    await user.type(screen.getByLabelText(/Fast Food/i), '0');
    await user.click(screen.getByText('Next: Activity'));
    
    await waitFor(() => {
      expect(screen.getByText('Activity Assessment')).toBeInTheDocument();
    });
    
    // Go back
    await user.click(screen.getByText('Back'));
    
    // Check that we're back on diet form
    await waitFor(() => {
      expect(screen.getByText('Diet Assessment')).toBeInTheDocument();
    });
  });

  it('submits complete assessment and shows results', async () => {
    const user = userEvent.setup();
    const mockResponse = {
      data: {
        id: 'test-id',
        scores: {
          overall: 85,
          diet: 90,
          activity: 80,
          sleep: 85,
        },
        recommendations: {
          diet: [],
          activity: ['Do more cardio'],
          sleep: [],
        },
        date: new Date().toISOString(),
      },
    };
    
    api.submitAssessment.mockResolvedValue(mockResponse);
    
    render(<LifestyleAssessment onComplete={mockOnComplete} />);
    
    // Fill diet
    await user.type(screen.getByLabelText(/Water Intake/i), '2.5');
    await user.type(screen.getByLabelText(/Fruits/i), '3');
    await user.type(screen.getByLabelText(/Vegetables/i), '4');
    await user.type(screen.getByLabelText(/Proteins/i), '2');
    await user.type(screen.getByLabelText(/Grains/i), '3');
    await user.type(screen.getByLabelText(/Dairy/i), '2');
    await user.type(screen.getByLabelText(/Sugary Drinks/i), '0');
    await user.type(screen.getByLabelText(/Fast Food/i), '0');
    await user.click(screen.getByText('Next: Activity'));
    
    // Fill activity
    await waitFor(() => {
      expect(screen.getByText('Activity Assessment')).toBeInTheDocument();
    });
    await user.type(screen.getByLabelText(/Exercise Duration/i), '30');
    await user.click(screen.getByText('Next: Sleep'));
    
    // Fill sleep
    await waitFor(() => {
      expect(screen.getByText('Sleep Assessment')).toBeInTheDocument();
    });
    await user.type(screen.getByLabelText(/Sleep Duration/i), '8');
    await user.click(screen.getByText('Complete Assessment'));
    
    // Check results are displayed
    await waitFor(() => {
      expect(screen.getByText(/Your Lifestyle Assessment Results/i)).toBeInTheDocument();
      expect(screen.getByText('85')).toBeInTheDocument(); // overall score
    });
    
    expect(mockOnComplete).toHaveBeenCalled();
  });

  it('displays error message on submission failure', async () => {
    const user = userEvent.setup();
    api.submitAssessment.mockRejectedValue({
      response: { data: { error: 'Server error' } },
    });
    
    render(<LifestyleAssessment onComplete={mockOnComplete} />);
    
    // Fill and submit all forms
    await user.type(screen.getByLabelText(/Water Intake/i), '2.5');
    await user.type(screen.getByLabelText(/Fruits/i), '3');
    await user.type(screen.getByLabelText(/Vegetables/i), '4');
    await user.type(screen.getByLabelText(/Proteins/i), '2');
    await user.type(screen.getByLabelText(/Grains/i), '3');
    await user.type(screen.getByLabelText(/Dairy/i), '2');
    await user.type(screen.getByLabelText(/Sugary Drinks/i), '0');
    await user.type(screen.getByLabelText(/Fast Food/i), '0');
    await user.click(screen.getByText('Next: Activity'));
    
    await waitFor(() => screen.getByText('Activity Assessment'));
    await user.type(screen.getByLabelText(/Exercise Duration/i), '30');
    await user.click(screen.getByText('Next: Sleep'));
    
    await waitFor(() => screen.getByText('Sleep Assessment'));
    await user.type(screen.getByLabelText(/Sleep Duration/i), '8');
    await user.click(screen.getByText('Complete Assessment'));
    
    // Check error is displayed
    await waitFor(() => {
      expect(screen.getByText(/Server error/i)).toBeInTheDocument();
    });
  });
});
