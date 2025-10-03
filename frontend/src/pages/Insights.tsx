import { useEffect, useState } from 'react'
import { sleepApi, HealthInsights as HealthInsightsType } from '../api/sleepApi'
import { AlertCircle, CheckCircle, Info, TrendingUp } from 'lucide-react'

/**
 * Insights Page Component
 * Shows health insights and personalized recommendations
 */
export default function Insights() {
  const [insights, setInsights] = useState<HealthInsightsType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [period, setPeriod] = useState(30)

  useEffect(() => {
    fetchInsights()
  }, [period])

  const fetchInsights = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await sleepApi.getInsights(period)
      setInsights(data)
    } catch (err: any) {
      if (err.response?.status === 404) {
        setError('No sleep data found for the selected period')
      } else {
        setError('Failed to load insights')
      }
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="spinner" />
  }

  if (error) {
    return (
      <div>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem' }}>
          Health Insights
        </h1>
        <div className="alert alert-warning">{error}</div>
      </div>
    )
  }

  if (!insights) {
    return null
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Health Insights
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Personalized recommendations based on your sleep patterns
          </p>
        </div>
        <select
          className="input"
          value={period}
          onChange={(e) => setPeriod(Number(e.target.value))}
          style={{ width: 'auto' }}
        >
          <option value={7}>Last 7 days</option>
          <option value={14}>Last 14 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {/* Overall Health Score */}
      <div className="card" style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>
          Overall Sleep Health Score
        </h2>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <svg width="200" height="200" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke="var(--border-color)"
              strokeWidth="20"
            />
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke={getScoreColor(insights.overall_score)}
              strokeWidth="20"
              strokeDasharray={`${(insights.overall_score / 100) * 502.65} 502.65`}
              strokeLinecap="round"
              transform="rotate(-90 100 100)"
            />
          </svg>
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '3rem',
            fontWeight: 700,
            color: getScoreColor(insights.overall_score)
          }}>
            {Math.round(insights.overall_score)}
          </div>
        </div>
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
          {getScoreMessage(insights.overall_score)}
        </p>
      </div>

      {/* Insights List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        {insights.insights.map((insight, index) => (
          <InsightCard key={index} insight={insight} />
        ))}
      </div>

      {/* Correlations */}
      {Object.keys(insights.correlations).length > 0 && (
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
            Sleep Correlations
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.875rem' }}>
            These correlations show how different aspects of your sleep relate to each other.
            Values range from -1 (negative correlation) to 1 (positive correlation).
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {Object.entries(insights.correlations).map(([key, value]) => (
              <CorrelationBar key={key} name={formatCorrelationName(key)} value={value} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Insight Card Component
 */
function InsightCard({ insight }: { insight: any }) {
  const getSeverityIcon = () => {
    switch (insight.severity) {
      case 'critical':
        return <AlertCircle size={24} color="var(--danger-color)" />
      case 'warning':
        return <AlertCircle size={24} color="var(--warning-color)" />
      case 'info':
        return <Info size={24} color="var(--info-color)" />
      default:
        return <CheckCircle size={24} color="var(--success-color)" />
    }
  }

  const getSeverityStyle = () => {
    switch (insight.severity) {
      case 'critical':
        return { borderLeft: '4px solid var(--danger-color)', backgroundColor: '#fef2f2' }
      case 'warning':
        return { borderLeft: '4px solid var(--warning-color)', backgroundColor: '#fffbeb' }
      case 'info':
        return { borderLeft: '4px solid var(--info-color)', backgroundColor: '#eff6ff' }
      default:
        return { borderLeft: '4px solid var(--success-color)', backgroundColor: '#f0fdf4' }
    }
  }

  return (
    <div className="card" style={getSeverityStyle()}>
      <div style={{ display: 'flex', gap: '1rem' }}>
        <div style={{ flexShrink: 0 }}>
          {getSeverityIcon()}
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            {insight.title}
          </h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.875rem' }}>
            {insight.description}
          </p>
          <div style={{
            padding: '0.75rem',
            backgroundColor: 'var(--bg-primary)',
            borderRadius: 'var(--radius-md)',
            borderLeft: '3px solid var(--primary-color)'
          }}>
            <p style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>
              💡 Recommendation
            </p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              {insight.recommendation}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Correlation Bar Component
 */
function CorrelationBar({ name, value }: { name: string; value: number }) {
  const percentage = Math.abs(value) * 100
  const isPositive = value >= 0

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{name}</span>
        <span style={{
          fontSize: '0.875rem',
          fontWeight: 600,
          color: isPositive ? 'var(--success-color)' : 'var(--danger-color)'
        }}>
          {value > 0 ? '+' : ''}{value.toFixed(3)}
        </span>
      </div>
      <div style={{
        height: '8px',
        backgroundColor: 'var(--border-color)',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden'
      }}>
        <div style={{
          height: '100%',
          width: `${percentage}%`,
          backgroundColor: isPositive ? 'var(--success-color)' : 'var(--danger-color)',
          transition: 'width 0.3s'
        }} />
      </div>
    </div>
  )
}

/**
 * Helper Functions
 */
function getScoreColor(score: number): string {
  if (score >= 80) return 'var(--success-color)'
  if (score >= 60) return 'var(--warning-color)'
  return 'var(--danger-color)'
}

function getScoreMessage(score: number): string {
  if (score >= 80) return 'Excellent! Your sleep health is in great shape.'
  if (score >= 60) return 'Good, but there\'s room for improvement.'
  return 'Needs attention. Consider the recommendations below.'
}

function formatCorrelationName(key: string): string {
  const names: Record<string, string> = {
    'duration_quality': 'Duration ↔ Quality',
    'quality_mood': 'Quality ↔ Mood',
    'duration_energy': 'Duration ↔ Energy',
    'quality_energy': 'Quality ↔ Energy',
    'mood_energy': 'Mood ↔ Energy'
  }
  return names[key] || key
}
