/**
 * Assessment Results component - Displays the risk assessment results
 */

import React from 'react';
import type { AssessmentResult, RiskLevel } from '../types/questionnaire';

interface AssessmentResultsProps {
  result: AssessmentResult;
  onReset: () => void;
}

const riskLevelConfig: Record<RiskLevel, { label: string; color: string; icon: string }> = {
  low: { label: 'Low Risk', color: '#22c55e', icon: '✓' },
  moderate: { label: 'Moderate Risk', color: '#eab308', icon: '!' },
  high: { label: 'High Risk', color: '#f97316', icon: '⚠' },
  very_high: { label: 'Very High Risk', color: '#ef4444', icon: '⚠⚠' }
};

const priorityColors = {
  high: '#ef4444',
  medium: '#f97316',
  low: '#3b82f6'
};

export const AssessmentResults: React.FC<AssessmentResultsProps> = ({ result, onReset }) => {
  const riskConfig = riskLevelConfig[result.riskLevel];

  return (
    <div className="results-container">
      <header className="results-header">
        <h1>Your Assessment Results</h1>
        <p className="results-date">
          Completed on {new Date(result.submittedAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </p>
      </header>

      {/* Overall Risk Score */}
      <section className="overall-score" aria-labelledby="overall-score-heading">
        <h2 id="overall-score-heading">Overall Risk Assessment</h2>
        <div 
          className="risk-badge" 
          style={{ backgroundColor: riskConfig.color }}
          role="status"
          aria-label={`Risk level: ${riskConfig.label}`}
        >
          <span className="risk-icon" aria-hidden="true">{riskConfig.icon}</span>
          <span className="risk-label">{riskConfig.label}</span>
        </div>
        <div className="score-display">
          <div className="score-number">{result.overallScore}</div>
          <div className="score-label">out of 100</div>
        </div>
      </section>

      {/* Category Breakdown */}
      <section className="category-breakdown" aria-labelledby="category-breakdown-heading">
        <h2 id="category-breakdown-heading">Category Breakdown</h2>
        <div className="category-scores">
          {result.categoryScores.map((categoryScore) => {
            const percentage = categoryScore.maxScore > 0 
              ? Math.round((categoryScore.score / categoryScore.maxScore) * 100)
              : 0;
            const categoryRisk = riskLevelConfig[categoryScore.riskLevel];

            return (
              <div key={categoryScore.category} className="category-score-item">
                <div className="category-score-header">
                  <h3>{categoryScore.category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h3>
                  <span 
                    className="category-risk-badge"
                    style={{ backgroundColor: categoryRisk.color }}
                  >
                    {categoryRisk.label}
                  </span>
                </div>
                <div className="category-score-bar">
                  <div 
                    className="category-score-fill"
                    style={{ 
                      width: `${percentage}%`,
                      backgroundColor: categoryRisk.color
                    }}
                    role="progressbar"
                    aria-valuenow={percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${categoryScore.category} risk percentage`}
                  />
                </div>
                <div className="category-score-text">
                  {categoryScore.score} / {categoryScore.maxScore} ({percentage}%)
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recommendations */}
      {result.recommendations.length > 0 && (
        <section className="recommendations" aria-labelledby="recommendations-heading">
          <h2 id="recommendations-heading">Personalized Recommendations</h2>
          <div className="recommendations-list">
            {result.recommendations.map((recommendation, index) => (
              <article 
                key={`${recommendation.category}-${index}`}
                className="recommendation-card"
                style={{ borderLeftColor: priorityColors[recommendation.priority] }}
              >
                <header className="recommendation-header">
                  <h3>{recommendation.title}</h3>
                  <span 
                    className="priority-badge"
                    style={{ backgroundColor: priorityColors[recommendation.priority] }}
                  >
                    {recommendation.priority.toUpperCase()} PRIORITY
                  </span>
                </header>
                <p className="recommendation-description">{recommendation.description}</p>
                <div className="action-items">
                  <h4>Action Steps:</h4>
                  <ul>
                    {recommendation.actionItems.map((item, itemIndex) => (
                      <li key={itemIndex}>{item}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Action Buttons */}
      <div className="results-actions">
        <button 
          onClick={onReset}
          className="btn btn-secondary"
          type="button"
        >
          Take Assessment Again
        </button>
        <button 
          onClick={() => window.print()}
          className="btn btn-primary"
          type="button"
        >
          Print Results
        </button>
      </div>

      {/* Disclaimer */}
      <aside className="disclaimer" role="note">
        <h3>Important Disclaimer</h3>
        <p>
          This assessment is for informational purposes only and is not a substitute for professional 
          medical advice, diagnosis, or treatment. Please consult with a qualified healthcare provider 
          for personalized medical guidance.
        </p>
      </aside>
    </div>
  );
};
