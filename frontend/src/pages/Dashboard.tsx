import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sleepApi, SleepSession, SleepStatistics } from '../api/sleepApi'
import { Moon, Clock, Star, TrendingUp, Plus } from 'lucide-react'
import { format } from 'date-fns'

/**
 * Dashboard Page Component
 * Shows overview of sleep data and quick stats
 */
export default function Dashboard() {
  const [recentSessions, setRecentSessions] = useState<SleepSession[]>([])
  const [statistics, setStatistics] = useState<SleepStatistics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')

      // Fetch recent sessions (last 5)
      const sessions = await sleepApi.getSessions({ limit: 5 })
      setRecentSessions(sessions)

      // Fetch analysis to get statistics
      if (sessions.length > 0) {
        const analysis = await sleepApi.getAnalysis(7) // Last 7 days
        setStatistics(analysis.statistics)
      }
    } catch (err: any) {
      console.error('Failed to fetch dashboard data:', err)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="spinner" />
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Overview of your sleep patterns
          </p>
        </div>
        <Link to="/sleep-log" className="btn btn-primary">
          <Plus size={20} />
          Log Sleep
        </Link>
      </div>

      {/* Statistics Grid */}
      {statistics && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          <StatCard
            icon={<Clock size={24} />}
            title="Avg Sleep Duration"
            value={`${statistics.average_duration.toFixed(1)}h`}
            description="Last 7 days"
            color="var(--primary-color)"
          />
          <StatCard
            icon={<Star size={24} />}
            title="Avg Sleep Quality"
            value={`${statistics.average_quality.toFixed(1)}/10`}
            description="Self-reported rating"
            color="var(--warning-color)"
          />
          <StatCard
            icon={<TrendingUp size={24} />}
            title="Consistency Score"
            value={`${statistics.consistency_score.toFixed(0)}%`}
            description="Sleep schedule regularity"
            color="var(--success-color)"
          />
          <StatCard
            icon={<Moon size={24} />}
            title="Total Sessions"
            value={statistics.total_sessions.toString()}
            description="Tracked sleep sessions"
            color="var(--info-color)"
          />
        </div>
      )}

      {/* Recent Sleep Sessions */}
      <div className="card">
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1.5rem' }}>
          Recent Sleep Sessions
        </h2>

        {recentSessions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            <Moon size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <p>No sleep sessions recorded yet.</p>
            <p style={{ marginTop: '0.5rem' }}>
              <Link to="/sleep-log" style={{ color: 'var(--primary-color)' }}>
                Log your first sleep session
              </Link>
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentSessions.map((session) => (
              <SleepSessionCard key={session.id} session={session} />
            ))}
          </div>
        )}

        {recentSessions.length > 0 && (
          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <Link to="/sleep-log" className="btn btn-secondary">
              View All Sessions
            </Link>
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem',
        marginTop: '2rem'
      }}>
        <Link to="/analysis" className="card" style={{
          textDecoration: 'none',
          color: 'inherit',
          transition: 'transform 0.2s, box-shadow 0.2s',
          cursor: 'pointer'
        }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            📊 View Analysis
          </h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            Detailed charts and trends of your sleep patterns
          </p>
        </Link>

        <Link to="/insights" className="card" style={{
          textDecoration: 'none',
          color: 'inherit',
          transition: 'transform 0.2s, box-shadow 0.2s',
          cursor: 'pointer'
        }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            💡 Get Insights
          </h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            Personalized recommendations based on your sleep data
          </p>
        </Link>
      </div>
    </div>
  )
}

/**
 * Stat Card Component
 */
function StatCard({ icon, title, value, description, color }: {
  icon: React.ReactNode
  title: string
  value: string
  description: string
  color: string
}) {
  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
        <div style={{ padding: '0.75rem', backgroundColor: `${color}20`, borderRadius: 'var(--radius-md)', color }}>
          {icon}
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
            {title}
          </p>
          <p style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            {value}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
            {description}
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * Sleep Session Card Component
 */
function SleepSessionCard({ session }: { session: SleepSession }) {
  const bedTime = new Date(session.bed_time)
  const wakeTime = new Date(session.wake_time)

  return (
    <div style={{
      padding: '1rem',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <div>
        <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
          {format(bedTime, 'MMM d, yyyy')}
        </p>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          {format(bedTime, 'h:mm a')} - {format(wakeTime, 'h:mm a')}
        </p>
      </div>
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
            Duration
          </p>
          <p style={{ fontWeight: 600 }}>
            {session.duration_hours?.toFixed(1)}h
          </p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
            Quality
          </p>
          <p style={{ fontWeight: 600 }}>
            {session.quality_rating}/10
          </p>
        </div>
      </div>
    </div>
  )
}
