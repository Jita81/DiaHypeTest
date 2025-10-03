import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getTrends } from '../../services/api';
import './TrendsView.css';

function TrendsView() {
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [days, setDays] = useState(30);

  useEffect(() => {
    loadTrends();
  }, [days]);

  const loadTrends = async () => {
    try {
      setLoading(true);
      const response = await getTrends(days);
      
      // Format data for chart
      const chartData = response.data.dates.map((date, index) => ({
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        Overall: response.data.overallScores[index],
        Diet: response.data.dietScores[index],
        Activity: response.data.activityScores[index],
        Sleep: response.data.sleepScores[index],
      }));

      setTrends({ ...response.data, chartData });
    } catch (err) {
      console.error('Error loading trends:', err);
      setError('Failed to load trends data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="trends-loading">
        <div className="spinner"></div>
        <p>Loading trends...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="trends-error">
        <p>{error}</p>
        <button className="btn btn-primary" onClick={loadTrends}>
          Try Again
        </button>
      </div>
    );
  }

  if (!trends || trends.chartData.length === 0) {
    return (
      <div className="trends-empty">
        <span className="empty-icon">📈</span>
        <h3>Not enough data</h3>
        <p>Complete more assessments to see your trends over time</p>
      </div>
    );
  }

  return (
    <div className="trends-view">
      <div className="trends-header">
        <h2>Lifestyle Trends</h2>
        <div className="trends-controls">
          <label htmlFor="days-select">Time Period:</label>
          <select
            id="days-select"
            value={days}
            onChange={(e) => setDays(parseInt(e.target.value))}
            className="days-select"
          >
            <option value="7">Last 7 days</option>
            <option value="14">Last 14 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Average Scores */}
      <div className="averages-section">
        <h3>Average Scores</h3>
        <div className="averages-grid">
          <div className="average-card overall">
            <span className="average-label">Overall</span>
            <span className="average-value">{Math.round(trends.averages.overall)}</span>
          </div>
          <div className="average-card diet">
            <span className="average-icon">🍎</span>
            <span className="average-label">Diet</span>
            <span className="average-value">{Math.round(trends.averages.diet)}</span>
          </div>
          <div className="average-card activity">
            <span className="average-icon">🏃</span>
            <span className="average-label">Activity</span>
            <span className="average-value">{Math.round(trends.averages.activity)}</span>
          </div>
          <div className="average-card sleep">
            <span className="average-icon">😴</span>
            <span className="average-label">Sleep</span>
            <span className="average-value">{Math.round(trends.averages.sleep)}</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="chart-section">
        <h3>Score Trends Over Time</h3>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={trends.chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="Overall" stroke="#6366f1" strokeWidth={3} />
            <Line type="monotone" dataKey="Diet" stroke="#10b981" strokeWidth={2} />
            <Line type="monotone" dataKey="Activity" stroke="#3b82f6" strokeWidth={2} />
            <Line type="monotone" dataKey="Sleep" stroke="#8b5cf6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default TrendsView;
