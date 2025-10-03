import ScoreCard from '../common/ScoreCard';
import RecommendationsList from '../common/RecommendationsList';
import './AssessmentResults.css';

function AssessmentResults({ results, onReset }) {
  const { scores, recommendations } = results;

  // Determine overall rating based on score
  const getOverallRating = (score) => {
    if (score >= 80) return { text: 'Excellent', emoji: '🌟', color: '#10b981' };
    if (score >= 60) return { text: 'Good', emoji: '👍', color: '#3b82f6' };
    if (score >= 40) return { text: 'Fair', emoji: '😐', color: '#f59e0b' };
    return { text: 'Needs Improvement', emoji: '💪', color: '#ef4444' };
  };

  const overallRating = getOverallRating(scores.overall);

  return (
    <div className="assessment-results">
      <div className="results-header">
        <h2>Your Lifestyle Assessment Results</h2>
        <p className="results-date">{new Date(results.date).toLocaleDateString()}</p>
      </div>

      {/* Overall Score */}
      <div className="overall-score" style={{ borderColor: overallRating.color }}>
        <div className="score-circle" style={{ background: `conic-gradient(${overallRating.color} ${scores.overall * 3.6}deg, #e5e7eb 0deg)` }}>
          <div className="score-inner">
            <span className="score-value">{scores.overall}</span>
            <span className="score-label">/ 100</span>
          </div>
        </div>
        <div className="score-rating">
          <span className="rating-emoji">{overallRating.emoji}</span>
          <span className="rating-text" style={{ color: overallRating.color }}>
            {overallRating.text}
          </span>
        </div>
      </div>

      {/* Category Scores */}
      <div className="category-scores">
        <ScoreCard
          title="Diet"
          score={scores.diet}
          icon="🍎"
          color="#10b981"
        />
        <ScoreCard
          title="Activity"
          score={scores.activity}
          icon="🏃"
          color="#3b82f6"
        />
        <ScoreCard
          title="Sleep"
          score={scores.sleep}
          icon="😴"
          color="#8b5cf6"
        />
      </div>

      {/* Recommendations */}
      <div className="recommendations-section">
        <h3>Personalized Recommendations</h3>
        <div className="recommendations-grid">
          <RecommendationsList
            title="Diet Improvements"
            icon="🍎"
            recommendations={recommendations.diet}
            color="#10b981"
          />
          <RecommendationsList
            title="Activity Improvements"
            icon="🏃"
            recommendations={recommendations.activity}
            color="#3b82f6"
          />
          <RecommendationsList
            title="Sleep Improvements"
            icon="😴"
            recommendations={recommendations.sleep}
            color="#8b5cf6"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="results-actions">
        <button className="btn btn-primary" onClick={onReset}>
          Start New Assessment
        </button>
      </div>
    </div>
  );
}

export default AssessmentResults;
