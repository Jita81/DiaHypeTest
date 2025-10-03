import { useState, useEffect, FormEvent } from 'react'
import { sleepApi, SleepSession } from '../api/sleepApi'
import { Plus, Edit2, Trash2, X } from 'lucide-react'
import { format } from 'date-fns'

/**
 * Sleep Log Page Component
 * Allows users to create, view, edit, and delete sleep sessions
 */
export default function SleepLog() {
  const [sessions, setSessions] = useState<SleepSession[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingSession, setEditingSession] = useState<SleepSession | null>(null)

  useEffect(() => {
    fetchSessions()
  }, [])

  const fetchSessions = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await sleepApi.getSessions({ limit: 100 })
      setSessions(data)
    } catch (err: any) {
      setError('Failed to load sleep sessions')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (sessionId: number) => {
    if (!confirm('Are you sure you want to delete this sleep session?')) {
      return
    }

    try {
      await sleepApi.deleteSession(sessionId)
      setSessions(sessions.filter(s => s.id !== sessionId))
    } catch (err) {
      alert('Failed to delete session')
      console.error(err)
    }
  }

  const handleEdit = (session: SleepSession) => {
    setEditingSession(session)
    setShowForm(true)
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingSession(null)
    fetchSessions()
  }

  if (loading) {
    return <div className="spinner" />
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Sleep Log
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Track and manage your sleep sessions
          </p>
        </div>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            <Plus size={20} />
            New Session
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Sleep Session Form */}
      {showForm && (
        <SleepSessionForm
          session={editingSession}
          onClose={handleFormClose}
        />
      )}

      {/* Sleep Sessions List */}
      {!showForm && (
        <div className="card">
          {sessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              <p>No sleep sessions recorded yet.</p>
              <button
                onClick={() => setShowForm(true)}
                className="btn btn-primary"
                style={{ marginTop: '1rem' }}
              >
                <Plus size={20} />
                Log Your First Session
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: 600 }}>Date</th>
                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: 600 }}>Bed Time</th>
                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: 600 }}>Wake Time</th>
                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: 600 }}>Duration</th>
                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: 600 }}>Quality</th>
                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: 600 }}>Mood</th>
                    <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: 600 }}>Energy</th>
                    <th style={{ padding: '0.75rem', textAlign: 'right', fontWeight: 600 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((session) => (
                    <tr key={session.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '0.75rem' }}>
                        {format(new Date(session.bed_time), 'MMM d, yyyy')}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {format(new Date(session.bed_time), 'h:mm a')}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {format(new Date(session.wake_time), 'h:mm a')}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {session.duration_hours?.toFixed(1)}h
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <span style={{
                          padding: '0.25rem 0.5rem',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: getQualityColor(session.quality_rating),
                          color: 'white',
                          fontSize: '0.875rem',
                          fontWeight: 500
                        }}>
                          {session.quality_rating}/10
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {session.mood_rating ? `${session.mood_rating}/10` : '-'}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {session.energy_level ? `${session.energy_level}/10` : '-'}
                      </td>
                      <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                        <button
                          onClick={() => handleEdit(session)}
                          className="btn btn-secondary"
                          style={{ padding: '0.5rem', marginRight: '0.5rem' }}
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(session.id!)}
                          className="btn btn-danger"
                          style={{ padding: '0.5rem' }}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Sleep Session Form Component
 */
function SleepSessionForm({ session, onClose }: {
  session: SleepSession | null
  onClose: () => void
}) {
  const isEditing = session !== null

  // Initialize form with current date/time or existing session
  const [bedTime, setBedTime] = useState(
    session ? format(new Date(session.bed_time), "yyyy-MM-dd'T'HH:mm") :
    format(new Date(Date.now() - 8 * 60 * 60 * 1000), "yyyy-MM-dd'T'HH:mm")
  )
  const [wakeTime, setWakeTime] = useState(
    session ? format(new Date(session.wake_time), "yyyy-MM-dd'T'HH:mm") :
    format(new Date(), "yyyy-MM-dd'T'HH:mm")
  )
  const [qualityRating, setQualityRating] = useState(session?.quality_rating || 7)
  const [moodRating, setMoodRating] = useState(session?.mood_rating || 7)
  const [energyLevel, setEnergyLevel] = useState(session?.energy_level || 7)
  const [notes, setNotes] = useState(session?.notes || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const sessionData: SleepSession = {
        bed_time: new Date(bedTime).toISOString(),
        wake_time: new Date(wakeTime).toISOString(),
        quality_rating: qualityRating,
        mood_rating: moodRating,
        energy_level: energyLevel,
        notes: notes || undefined
      }

      if (isEditing && session.id) {
        await sleepApi.updateSession(session.id, sessionData)
      } else {
        await sleepApi.createSession(sessionData)
      }

      onClose()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save sleep session')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card" style={{ marginBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>
          {isEditing ? 'Edit Sleep Session' : 'New Sleep Session'}
        </h2>
        <button onClick={onClose} className="btn btn-secondary" style={{ padding: '0.5rem' }}>
          <X size={20} />
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          <div className="form-group">
            <label htmlFor="bedTime" className="label">Bed Time</label>
            <input
              id="bedTime"
              type="datetime-local"
              className="input"
              value={bedTime}
              onChange={(e) => setBedTime(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="wakeTime" className="label">Wake Time</label>
            <input
              id="wakeTime"
              type="datetime-local"
              className="input"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              required
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div className="form-group">
            <label htmlFor="qualityRating" className="label">
              Sleep Quality: {qualityRating}/10
            </label>
            <input
              id="qualityRating"
              type="range"
              min="1"
              max="10"
              className="input"
              value={qualityRating}
              onChange={(e) => setQualityRating(Number(e.target.value))}
              style={{ padding: '0.5rem 0' }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="moodRating" className="label">
              Mood Rating: {moodRating}/10
            </label>
            <input
              id="moodRating"
              type="range"
              min="1"
              max="10"
              className="input"
              value={moodRating}
              onChange={(e) => setMoodRating(Number(e.target.value))}
              style={{ padding: '0.5rem 0' }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="energyLevel" className="label">
              Energy Level: {energyLevel}/10
            </label>
            <input
              id="energyLevel"
              type="range"
              min="1"
              max="10"
              className="input"
              value={energyLevel}
              onChange={(e) => setEnergyLevel(Number(e.target.value))}
              style={{ padding: '0.5rem 0' }}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="notes" className="label">Notes (Optional)</label>
          <textarea
            id="notes"
            className="input"
            rows={3}
            placeholder="Any notes about your sleep..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            style={{ resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : (isEditing ? 'Update Session' : 'Create Session')}
          </button>
        </div>
      </form>
    </div>
  )
}

/**
 * Helper function to get color based on quality rating
 */
function getQualityColor(rating: number): string {
  if (rating >= 8) return 'var(--success-color)'
  if (rating >= 6) return 'var(--warning-color)'
  return 'var(--danger-color)'
}
