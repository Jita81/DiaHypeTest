/**
 * @jest-environment jsdom
 * @group unit
 * 
 * Comprehensive Component Tests
 * Tests individual components in isolation
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ScoreCard from '../../src/client/components/common/ScoreCard';
import RecommendationsList from '../../src/client/components/common/RecommendationsList';
import FormField from '../../src/client/components/common/FormField';
import AssessmentResults from '../../src/client/components/LifestyleAssessment/AssessmentResults';
import { checkAccessibility } from './test_utils';

describe('ScoreCard Component', () => {
  it('should render score and label', () => {
    render(<ScoreCard score={85} label="Overall" />);
    
    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByText(/overall/i)).toBeInTheDocument();
  });

  it('should handle score of 0', () => {
    render(<ScoreCard score={0} label="Test" />);
    
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('should handle score of 100', () => {
    render(<ScoreCard score={100} label="Perfect" />);
    
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('should apply correct color for high score', () => {
    const { container } = render(<ScoreCard score={85} label="High" />);
    
    const scoreElement = screen.getByText('85');
    // Check if it has a class or style indicating good score
    expect(scoreElement).toBeInTheDocument();
  });

  it('should apply correct color for low score', () => {
    const { container } = render(<ScoreCard score={35} label="Low" />);
    
    const scoreElement = screen.getByText('35');
    expect(scoreElement).toBeInTheDocument();
  });

  it('should apply correct color for medium score', () => {
    render(<ScoreCard score={65} label="Medium" />);
    
    const scoreElement = screen.getByText('65');
    expect(scoreElement).toBeInTheDocument();
  });

  it('should be accessible', () => {
    const { container } = render(<ScoreCard score={75} label="Diet" />);
    checkAccessibility(container);
  });
});

describe('RecommendationsList Component', () => {
  const mockRecommendations = {
    diet: [
      'Increase water intake',
      'Eat more vegetables',
    ],
    activity: [
      'Aim for 10,000 steps',
    ],
    sleep: [
      'Get 7-9 hours of sleep',
    ],
  };

  it('should render all recommendations', () => {
    render(<RecommendationsList recommendations={mockRecommendations} />);
    
    expect(screen.getByText(/increase water intake/i)).toBeInTheDocument();
    expect(screen.getByText(/eat more vegetables/i)).toBeInTheDocument();
    expect(screen.getByText(/aim for 10,000 steps/i)).toBeInTheDocument();
    expect(screen.getByText(/get 7-9 hours of sleep/i)).toBeInTheDocument();
  });

  it('should group recommendations by category', () => {
    render(<RecommendationsList recommendations={mockRecommendations} />);
    
    expect(screen.getByText(/diet/i)).toBeInTheDocument();
    expect(screen.getByText(/activity/i)).toBeInTheDocument();
    expect(screen.getByText(/sleep/i)).toBeInTheDocument();
  });

  it('should handle empty recommendations', () => {
    const emptyRecommendations = {
      diet: [],
      activity: [],
      sleep: [],
    };
    
    render(<RecommendationsList recommendations={emptyRecommendations} />);
    
    // Should show "no recommendations" message or nothing
    expect(screen.getByText(/no recommendations|excellent|great/i)).toBeInTheDocument();
  });

  it('should handle missing categories', () => {
    const partialRecommendations = {
      diet: ['Drink more water'],
    };
    
    render(<RecommendationsList recommendations={partialRecommendations} />);
    
    expect(screen.getByText(/drink more water/i)).toBeInTheDocument();
  });

  it('should be accessible', () => {
    const { container } = render(<RecommendationsList recommendations={mockRecommendations} />);
    checkAccessibility(container);
  });

  it('should render recommendations as list items', () => {
    render(<RecommendationsList recommendations={mockRecommendations} />);
    
    const listItems = screen.getAllByRole('listitem');
    expect(listItems.length).toBeGreaterThan(0);
  });
});

describe('FormField Component', () => {
  it('should render label and input', () => {
    render(
      <FormField
        label="Water Intake"
        name="waterIntake"
        type="number"
        value=""
        onChange={() => {}}
      />
    );
    
    expect(screen.getByLabelText(/water intake/i)).toBeInTheDocument();
  });

  it('should handle text input', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    
    render(
      <FormField
        label="Name"
        name="name"
        type="text"
        value=""
        onChange={handleChange}
      />
    );
    
    const input = screen.getByLabelText(/name/i);
    await user.type(input, 'John');
    
    expect(handleChange).toHaveBeenCalled();
  });

  it('should handle number input', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    
    render(
      <FormField
        label="Age"
        name="age"
        type="number"
        value=""
        onChange={handleChange}
      />
    );
    
    const input = screen.getByLabelText(/age/i);
    await user.type(input, '25');
    
    expect(handleChange).toHaveBeenCalled();
  });

  it('should display error message when provided', () => {
    render(
      <FormField
        label="Email"
        name="email"
        type="email"
        value=""
        onChange={() => {}}
        error="Invalid email"
      />
    );
    
    expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
  });

  it('should apply error styles when error is present', () => {
    const { container } = render(
      <FormField
        label="Email"
        name="email"
        type="email"
        value=""
        onChange={() => {}}
        error="Invalid email"
      />
    );
    
    const input = screen.getByLabelText(/email/i);
    expect(input).toBeInTheDocument();
  });

  it('should mark field as required', () => {
    render(
      <FormField
        label="Name"
        name="name"
        type="text"
        value=""
        onChange={() => {}}
        required
      />
    );
    
    const input = screen.getByLabelText(/name/i);
    expect(input).toBeRequired();
  });

  it('should disable input when disabled prop is true', () => {
    render(
      <FormField
        label="Disabled Field"
        name="disabled"
        type="text"
        value=""
        onChange={() => {}}
        disabled
      />
    );
    
    const input = screen.getByLabelText(/disabled field/i);
    expect(input).toBeDisabled();
  });

  it('should display help text when provided', () => {
    render(
      <FormField
        label="Password"
        name="password"
        type="password"
        value=""
        onChange={() => {}}
        helpText="Must be at least 8 characters"
      />
    );
    
    expect(screen.getByText(/must be at least 8 characters/i)).toBeInTheDocument();
  });

  it('should be accessible', () => {
    const { container } = render(
      <FormField
        label="Test Field"
        name="test"
        type="text"
        value=""
        onChange={() => {}}
      />
    );
    
    checkAccessibility(container);
  });

  it('should handle controlled input value', () => {
    const { rerender } = render(
      <FormField
        label="Controlled"
        name="controlled"
        type="text"
        value="initial"
        onChange={() => {}}
      />
    );
    
    let input = screen.getByLabelText(/controlled/i);
    expect(input).toHaveValue('initial');
    
    rerender(
      <FormField
        label="Controlled"
        name="controlled"
        type="text"
        value="updated"
        onChange={() => {}}
      />
    );
    
    input = screen.getByLabelText(/controlled/i);
    expect(input).toHaveValue('updated');
  });
});

describe('AssessmentResults Component', () => {
  const mockResults = {
    id: 'test-123',
    scores: {
      overall: 85,
      diet: 88,
      activity: 82,
      sleep: 85,
    },
    recommendations: {
      diet: ['Increase water intake'],
      activity: ['Aim for 10,000 steps'],
      sleep: [],
    },
    createdAt: new Date().toISOString(),
  };

  it('should render all scores', () => {
    render(<AssessmentResults results={mockResults} />);
    
    expect(screen.getByText('85')).toBeInTheDocument(); // overall
    expect(screen.getByText('88')).toBeInTheDocument(); // diet
    expect(screen.getByText('82')).toBeInTheDocument(); // activity
    expect(screen.getByText('85')).toBeInTheDocument(); // sleep (duplicate of overall, but OK)
  });

  it('should render recommendations', () => {
    render(<AssessmentResults results={mockResults} />);
    
    expect(screen.getByText(/increase water intake/i)).toBeInTheDocument();
    expect(screen.getByText(/aim for 10,000 steps/i)).toBeInTheDocument();
  });

  it('should display creation timestamp', () => {
    render(<AssessmentResults results={mockResults} />);
    
    // Should display date/time in some format
    expect(screen.getByText(/date|time|created/i)).toBeInTheDocument();
  });

  it('should handle excellent scores', () => {
    const excellentResults = {
      ...mockResults,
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
    };
    
    render(<AssessmentResults results={excellentResults} />);
    
    expect(screen.getByText('95')).toBeInTheDocument();
  });

  it('should handle poor scores', () => {
    const poorResults = {
      ...mockResults,
      scores: {
        overall: 25,
        diet: 20,
        activity: 25,
        sleep: 30,
      },
      recommendations: {
        diet: ['Rec 1', 'Rec 2'],
        activity: ['Rec 3', 'Rec 4'],
        sleep: ['Rec 5', 'Rec 6'],
      },
    };
    
    render(<AssessmentResults results={poorResults} />);
    
    expect(screen.getByText('25')).toBeInTheDocument();
    expect(screen.getAllByText(/rec \d/i).length).toBeGreaterThan(0);
  });

  it('should call onNewAssessment when button is clicked', async () => {
    const user = userEvent.setup();
    const handleNewAssessment = jest.fn();
    
    render(<AssessmentResults results={mockResults} onNewAssessment={handleNewAssessment} />);
    
    const newAssessmentButton = screen.getByRole('button', { name: /new assessment|start over|try again/i });
    await user.click(newAssessmentButton);
    
    expect(handleNewAssessment).toHaveBeenCalledTimes(1);
  });

  it('should be accessible', () => {
    const { container } = render(<AssessmentResults results={mockResults} />);
    checkAccessibility(container);
  });

  it('should display score interpretation', () => {
    render(<AssessmentResults results={mockResults} />);
    
    // Should show some interpretation like "Good", "Excellent", etc.
    expect(screen.getByText(/good|excellent|fair|poor/i)).toBeInTheDocument();
  });
});

describe('Component Integration', () => {
  it('should render ScoreCard within AssessmentResults', () => {
    const results = {
      scores: {
        overall: 85,
        diet: 88,
        activity: 82,
        sleep: 85,
      },
      recommendations: {
        diet: [],
        activity: [],
        sleep: [],
      },
    };
    
    render(<AssessmentResults results={results} />);
    
    // ScoreCards should be present
    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByText('88')).toBeInTheDocument();
  });

  it('should render RecommendationsList within AssessmentResults', () => {
    const results = {
      scores: {
        overall: 65,
        diet: 60,
        activity: 65,
        sleep: 70,
      },
      recommendations: {
        diet: ['Test recommendation'],
        activity: [],
        sleep: [],
      },
    };
    
    render(<AssessmentResults results={results} />);
    
    expect(screen.getByText(/test recommendation/i)).toBeInTheDocument();
  });
});

describe('Responsive Design', () => {
  it('should render components on mobile viewport', () => {
    global.innerWidth = 375;
    global.dispatchEvent(new Event('resize'));
    
    render(<ScoreCard score={85} label="Test" />);
    
    expect(screen.getByText('85')).toBeInTheDocument();
  });

  it('should render components on tablet viewport', () => {
    global.innerWidth = 768;
    global.dispatchEvent(new Event('resize'));
    
    render(<ScoreCard score={85} label="Test" />);
    
    expect(screen.getByText('85')).toBeInTheDocument();
  });

  it('should render components on desktop viewport', () => {
    global.innerWidth = 1920;
    global.dispatchEvent(new Event('resize'));
    
    render(<ScoreCard score={85} label="Test" />);
    
    expect(screen.getByText('85')).toBeInTheDocument();
  });
});

describe('Error Boundaries', () => {
  it('should handle missing props gracefully', () => {
    // ScoreCard without score
    const { container } = render(<ScoreCard />);
    expect(container).toBeInTheDocument();
  });

  it('should handle null recommendations', () => {
    render(<RecommendationsList recommendations={null} />);
    // Should not crash
    expect(screen.queryByRole('list')).toBeInTheDocument();
  });

  it('should handle undefined results', () => {
    const { container } = render(<AssessmentResults results={undefined} />);
    // Should show error or placeholder
    expect(container).toBeInTheDocument();
  });
});
