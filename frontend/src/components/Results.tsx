/**
 * Results component displaying activity assessment and diabetes risk.
 * 
 * Features:
 * - Visual indicators for risk levels
 * - Activity metrics breakdown
 * - Personalized recommendations
 * - Educational content about diabetes prevention
 */

import type { AssessmentResponse } from '../types/activity';
import '../styles/Results.css';

interface ResultsProps {
  assessment: AssessmentResponse;
  onReset: () => void;
}

const Results = ({ assessment, onReset }: ResultsProps) => {
  const { metrics, risk_assessment } = assessment;

  // Get risk level styling
  const getRiskClass = (level: string): string => {
    switch (level) {
      case 'low':
        return 'risk-low';
      case 'moderate':
        return 'risk-moderate';
      case 'high':
        return 'risk-high';
      case 'very_high':
        return 'risk-very-high';
      default:
        return '';
    }
  };

  const getActivityClass = (level: string): string => {
    switch (level) {
      case 'high':
        return 'activity-high';
      case 'moderate':
        return 'activity-moderate';
      case 'low':
        return 'activity-low';
      default:
        return '';
    }
  };

  const getRiskLevelText = (level: string): string => {
    switch (level) {
      case 'low':
        return 'Low Risk';
      case 'moderate':
        return 'Moderate Risk';
      case 'high':
        return 'High Risk';
      case 'very_high':
        return 'Very High Risk';
      default:
        return level;
    }
  };

  const getActivityLevelText = (level: string): string => {
    switch (level) {
      case 'high':
        return 'High Activity';
      case 'moderate':
        return 'Moderate Activity';
      case 'low':
        return 'Low Activity';
      default:
        return level;
    }
  };

  return (
    <div className="results" role="region" aria-labelledby="results-title">
      <div className="results-header">
        <h2 id="results-title">Your Assessment Results</h2>
        <button 
          onClick={onReset}
          className="btn btn-secondary"
          aria-label="Start new assessment"
        >
          New Assessment
        </button>
      </div>

      <div className="results-grid">
        {/* Diabetes Risk Card */}
        <div className={`result-card risk-card ${getRiskClass(risk_assessment.risk_level)}`}>
          <h3>Diabetes Risk Level</h3>
          <div className="risk-indicator">
            <div className="risk-level-badge">
              {getRiskLevelText(risk_assessment.risk_level)}
            </div>
            <div className="risk-score">
              Score: {risk_assessment.risk_score}/100
            </div>
          </div>
          <p className="risk-description">
            {risk_assessment.activity_contribution}
          </p>
        </div>

        {/* Activity Level Card */}
        <div className={`result-card activity-card ${getActivityClass(metrics.activity_level)}`}>
          <h3>Activity Level</h3>
          <div className="activity-indicator">
            <div className="activity-level-badge">
              {getActivityLevelText(metrics.activity_level)}
            </div>
            <div className="met-minutes">
              {Math.round(metrics.total_met_minutes)} MET-min/week
            </div>
          </div>
          <div className="who-guidelines">
            {risk_assessment.meets_who_guidelines ? (
              <span className="guideline-met">✓ Meets WHO Guidelines</span>
            ) : (
              <span className="guideline-not-met">✗ Below WHO Guidelines</span>
            )}
          </div>
        </div>

        {/* Risk Reduction Card */}
        <div className="result-card benefit-card">
          <h3>Exercise Benefit</h3>
          <div className="benefit-indicator">
            <div className="benefit-percentage">
              {risk_assessment.risk_reduction_percentage}%
            </div>
            <p>Risk reduction from physical activity</p>
          </div>
          <p className="benefit-note">
            Regular exercise is one of the most powerful tools for diabetes prevention.
          </p>
        </div>
      </div>

      {/* Activity Metrics Details */}
      <div className="metrics-section">
        <h3>Activity Breakdown</h3>
        <div className="metrics-grid">
          <div className="metric-item">
            <span className="metric-label">Vigorous Activity</span>
            <span className="metric-value">
              {metrics.total_vigorous_minutes_per_week} min/week
            </span>
            <span className="metric-sub">
              {Math.round(metrics.vigorous_met_minutes)} MET-minutes
            </span>
          </div>
          
          <div className="metric-item">
            <span className="metric-label">Moderate Activity</span>
            <span className="metric-value">
              {metrics.total_moderate_minutes_per_week} min/week
            </span>
            <span className="metric-sub">
              {Math.round(metrics.moderate_met_minutes)} MET-minutes
            </span>
          </div>
          
          <div className="metric-item">
            <span className="metric-label">Walking</span>
            <span className="metric-value">
              {metrics.total_walking_minutes_per_week} min/week
            </span>
            <span className="metric-sub">
              {Math.round(metrics.walking_met_minutes)} MET-minutes
            </span>
          </div>
          
          <div className="metric-item">
            <span className="metric-label">Sedentary Time</span>
            <span className="metric-value">
              {metrics.sitting_hours_per_day} hours/day
            </span>
            <span className="metric-sub">
              {risk_assessment.sedentary_contribution}
            </span>
          </div>
        </div>
      </div>

      {/* Contributing Factors */}
      <div className="factors-section">
        <h3>Risk Factors Analysis</h3>
        <div className="factors-list">
          <div className="factor-item">
            <strong>Physical Activity:</strong> {risk_assessment.activity_contribution}
          </div>
          <div className="factor-item">
            <strong>Age:</strong> {risk_assessment.age_contribution}
          </div>
          {risk_assessment.bmi_contribution && (
            <div className="factor-item">
              <strong>BMI:</strong> {risk_assessment.bmi_contribution}
            </div>
          )}
          <div className="factor-item">
            <strong>Sedentary Behavior:</strong> {risk_assessment.sedentary_contribution}
          </div>
          <div className="factor-item">
            <strong>Family History:</strong> {risk_assessment.family_history_contribution}
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="recommendations-section">
        <h3>Personalized Recommendations</h3>
        <div className="recommendations-list">
          {risk_assessment.recommendations.map((rec, index) => (
            <div key={index} className="recommendation-item">
              <span className="recommendation-icon" aria-hidden="true">💡</span>
              <p>{rec}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Educational Info */}
      <div className="info-section">
        <h3>Understanding Your Results</h3>
        <div className="info-grid">
          <div className="info-card">
            <h4>MET-minutes Explained</h4>
            <p>
              MET (Metabolic Equivalent of Task) measures the energy cost of physical activities.
              MET-minutes combine intensity and duration to quantify total activity. The WHO
              recommends at least 600 MET-minutes per week for health benefits.
            </p>
          </div>
          
          <div className="info-card">
            <h4>Diabetes Prevention</h4>
            <p>
              Research shows that regular physical activity can reduce type 2 diabetes risk by
              30-40%. Exercise improves insulin sensitivity, helps maintain healthy weight, and
              reduces inflammation—all key factors in diabetes prevention.
            </p>
          </div>
          
          <div className="info-card">
            <h4>Next Steps</h4>
            <p>
              Use these results to guide your activity goals. Remember: any increase in activity
              is beneficial. Start small, be consistent, and gradually build up. Consider
              consulting with a healthcare provider for personalized advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Results;
