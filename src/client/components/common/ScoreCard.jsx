import './ScoreCard.css';

function ScoreCard({ title, score, icon, color }) {
  const getScoreLevel = (score) => {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'fair';
    return 'poor';
  };

  return (
    <div className={`score-card ${getScoreLevel(score)}`}>
      <div className="score-card-header">
        <span className="score-card-icon">{icon}</span>
        <h4 className="score-card-title">{title}</h4>
      </div>
      <div className="score-card-body">
        <div className="score-bar-container">
          <div
            className="score-bar"
            style={{
              width: `${score}%`,
              backgroundColor: color,
            }}
          />
        </div>
        <div className="score-value-container">
          <span className="score-value" style={{ color }}>
            {score}
          </span>
          <span className="score-max">/ 100</span>
        </div>
      </div>
    </div>
  );
}

export default ScoreCard;
