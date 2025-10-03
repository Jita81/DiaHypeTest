import './RecommendationsList.css';

function RecommendationsList({ title, icon, recommendations, color }) {
  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="recommendations-list">
        <h4 className="recommendations-title">
          <span className="recommendations-icon">{icon}</span>
          {title}
        </h4>
        <p className="no-recommendations">Great job! Keep up the good work! 🎉</p>
      </div>
    );
  }

  return (
    <div className="recommendations-list">
      <h4 className="recommendations-title">
        <span className="recommendations-icon">{icon}</span>
        {title}
      </h4>
      <ul className="recommendations-items">
        {recommendations.map((rec, index) => (
          <li key={index} className="recommendation-item">
            <span className="recommendation-bullet" style={{ backgroundColor: color }}>
              ✓
            </span>
            <span className="recommendation-text">{rec}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default RecommendationsList;
