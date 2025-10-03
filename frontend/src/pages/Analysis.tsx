import { useEffect, useState } from 'react'
import { sleepApi, SleepAnalysis as SleepAnalysisType } from '../api/sleepApi'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

/**
 * Analysis Page Component
 * Shows detailed charts and analysis of sleep patterns
 */
export default function Analysis() {
  const [analysis, setAnalysis] = useState<SleepAnalysisType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [period, setPeriod] = useState(30)

  useEffect(() => {
    fetchAnalysis()
  }, [period])

  const fetchAnalysis = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await sleepApi.getAnalysis(period)
      setAnalysis(data)
    } catch (err: any) {
      if (err.response?.status === 404) {
        setError('No sleep data found for the selected period')
      } else {
        setError('Failed to load analysis')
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
          Sleep Analysis
        </h1>
        <div className="alert alert-warning">{error}</div>
      </div>
    )
  }

  if (!analysis) {
    return null
  }

  const { statistics, trends, patterns } = analysis

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Sleep Analysis
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Detailed analysis of your sleep patterns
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

      {/* Key Statistics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <StatCard title="Avg Duration" value={`${statistics.average_duration.toFixed(1)}h`} />
        <StatCard title="Avg Quality" value={`${statistics.average_quality.toFixed(1)}/10`} />
        {statistics.average_mood && (
          <StatCard title="Avg Mood" value={`${statistics.average_mood.toFixed(1)}/10`} />
        )}
        {statistics.average_energy && (
          <StatCard title="Avg Energy" value={`${statistics.average_energy.toFixed(1)}/10`} />
        )}
        <StatCard title="Consistency" value={`${statistics.consistency_score.toFixed(0)}%`} />
        <StatCard title="Sleep Debt" value={`${statistics.sleep_debt_hours.toFixed(1)}h`} />
      </div>

      {/* Sleep Duration Trend */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
          Sleep Duration Trend
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trends}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            />
            <YAxis tick={{ fontSize: 12 }} label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)'
              }}
            />
            <Legend />
            <Line type="monotone" dataKey="duration" stroke="var(--primary-color)" strokeWidth={2} name="Duration (hours)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Sleep Quality Trend */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
          Sleep Quality & Well-being
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trends}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            />
            <YAxis tick={{ fontSize: 12 }} domain={[0, 10]} label={{ value: 'Rating (1-10)', angle: -90, position: 'insideLeft' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)'
              }}
            />
            <Legend />
            <Line type="monotone" dataKey="quality" stroke="var(--warning-color)" strokeWidth={2} name="Quality" />
            {trends.some(t => t.mood !== undefined) && (
              <Line type="monotone" dataKey="mood" stroke="var(--secondary-color)" strokeWidth={2} name="Mood" />
            )}
            {trends.some(t => t.energy !== undefined) && (
              <Line type="monotone" dataKey="energy" stroke="var(--success-color)" strokeWidth={2} name="Energy" />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Weekday Patterns */}
      {patterns.weekday_patterns && Object.keys(patterns.weekday_patterns).length > 0 && (
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
            Weekday Patterns
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={Object.entries(patterns.weekday_patterns).map(([day, data]: [string, any]) => ({
              day,
              duration: data.avg_duration,
              quality: data.avg_quality
            }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)'
                }}
              />
              <Legend />
              <Bar dataKey="duration" fill="var(--primary-color)" name="Avg Duration (hours)" />
              <Bar dataKey="quality" fill="var(--warning-color)" name="Avg Quality" />
            </BarChart>
          </ResponsiveContainer>
          
          {patterns.average_bedtime && (
            <div style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                <strong>Average Bedtime:</strong> {patterns.average_bedtime}
              </p>
              {patterns.most_consistent_day && (
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  <strong>Best Sleep Day:</strong> {patterns.most_consistent_day}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Simple Stat Card Component
 */
function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
        {title}
      </p>
      <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>
        {value}
      </p>
    </div>
  )
}
