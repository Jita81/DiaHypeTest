import { useState, useEffect } from 'react';
import { getAssessments, deleteAssessment } from '../../services/api';
import './AssessmentHistory.css';

function AssessmentHistory() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAssessments();
  }, []);

  const loadAssessments = async () => {
    try {
      setLoading(true);
      const response = await getAssessments();
      setAssessments(response.data);
    } catch (err) {
      console.error('Error loading assessments:', err);
      setError('Failed to load assessment history');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this assessment?')) {
      return;
    }

    try {
      await deleteAssessment(id);
      setAssessments(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      console.error('Error deleting assessment:', err);
      alert('Failed to delete assessment');
    }
  };

  if (loading) {
    return (
      <div className="history-loading">
        <div className="spinner"></div>
        <p>Loading history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="history-error">
        <p>{error}</p>
        <button className="btn btn-primary" onClick={loadAssessments}>
          Try Again
        </button>
      </div>
    );
  }

  if (assessments.length === 0) {
    return (
      <div className="history-empty">
        <span className="empty-icon">📊</span>
        <h3>No assessments yet</h3>
        <p>Complete your first lifestyle assessment to see it here</p>
      </div>
    );
  }

  return (
    <div className="assessment-history">
      <h2>Assessment History</h2>
      <p className="history-subtitle">View and manage your past assessments</p>

      <div className="history-list">
        {assessments.map(assessment => (
          <div key={assessment.id} className="history-item">
            <div className="history-item-header">
              <div className="history-date">
                <span className="date-icon">📅</span>
                {new Date(assessment.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
              <button
                className="btn-delete"
                onClick={() => handleDelete(assessment.id)}
                aria-label="Delete assessment"
              >
                🗑️
              </button>
            </div>

            <div className="history-scores">
              <div className="history-score overall">
                <span className="score-label">Overall</span>
                <span className="score-value">{assessment.scores.overall}</span>
              </div>
              <div className="history-score diet">
                <span className="score-label">🍎 Diet</span>
                <span className="score-value">{assessment.scores.diet}</span>
              </div>
              <div className="history-score activity">
                <span className="score-label">🏃 Activity</span>
                <span className="score-value">{assessment.scores.activity}</span>
              </div>
              <div className="history-score sleep">
                <span className="score-label">😴 Sleep</span>
                <span className="score-value">{assessment.scores.sleep}</span>
              </div>
            </div>

            <div className="history-details">
              <div className="detail-group">
                <strong>Diet:</strong> {assessment.diet.waterIntake}L water, {assessment.diet.fruits} fruits, {assessment.diet.vegetables} vegetables
              </div>
              <div className="detail-group">
                <strong>Activity:</strong> {assessment.activity.exerciseDuration} min exercise
                {assessment.activity.steps > 0 && `, ${assessment.activity.steps} steps`}
              </div>
              <div className="detail-group">
                <strong>Sleep:</strong> {assessment.sleep.duration}h, {assessment.sleep.quality} quality
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AssessmentHistory;
