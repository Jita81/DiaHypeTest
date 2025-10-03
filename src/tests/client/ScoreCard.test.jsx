import { render, screen } from '@testing-library/react';
import ScoreCard from '../../client/components/common/ScoreCard';

describe('ScoreCard Component', () => {
  it('renders score card with correct data', () => {
    render(
      <ScoreCard
        title="Diet"
        score={85}
        icon="🍎"
        color="#10b981"
      />
    );
    
    expect(screen.getByText('Diet')).toBeInTheDocument();
    expect(screen.getByText('🍎')).toBeInTheDocument();
    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByText('/ 100')).toBeInTheDocument();
  });

  it('applies excellent class for high scores', () => {
    const { container } = render(
      <ScoreCard
        title="Test"
        score={90}
        icon="✓"
        color="#000"
      />
    );
    
    expect(container.querySelector('.score-card.excellent')).toBeInTheDocument();
  });

  it('applies good class for moderate scores', () => {
    const { container } = render(
      <ScoreCard
        title="Test"
        score={70}
        icon="✓"
        color="#000"
      />
    );
    
    expect(container.querySelector('.score-card.good')).toBeInTheDocument();
  });

  it('applies fair class for low-moderate scores', () => {
    const { container } = render(
      <ScoreCard
        title="Test"
        score={50}
        icon="✓"
        color="#000"
      />
    );
    
    expect(container.querySelector('.score-card.fair')).toBeInTheDocument();
  });

  it('applies poor class for low scores', () => {
    const { container } = render(
      <ScoreCard
        title="Test"
        score={30}
        icon="✓"
        color="#000"
      />
    );
    
    expect(container.querySelector('.score-card.poor')).toBeInTheDocument();
  });

  it('renders score bar with correct width', () => {
    const { container } = render(
      <ScoreCard
        title="Test"
        score={75}
        icon="✓"
        color="#ff0000"
      />
    );
    
    const scoreBar = container.querySelector('.score-bar');
    expect(scoreBar).toHaveStyle({ width: '75%' });
    expect(scoreBar).toHaveStyle({ backgroundColor: '#ff0000' });
  });
});
