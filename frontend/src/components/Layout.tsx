import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Moon, BarChart3, Lightbulb, LogOut, Home } from 'lucide-react'

/**
 * Main Layout Component
 * Provides navigation and consistent page structure
 */
export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        backgroundColor: 'var(--bg-primary)',
        borderBottom: '1px solid var(--border-color)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div className="container" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '64px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Moon size={28} color="var(--primary-color)" />
            <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Sleep Assessment</h1>
          </div>
          
          <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <Link
              to="/dashboard"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                textDecoration: 'none',
                color: isActive('/dashboard') ? 'var(--primary-color)' : 'var(--text-secondary)',
                fontWeight: isActive('/dashboard') ? 600 : 400,
                transition: 'color 0.2s'
              }}
            >
              <Home size={20} />
              Dashboard
            </Link>
            
            <Link
              to="/sleep-log"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                textDecoration: 'none',
                color: isActive('/sleep-log') ? 'var(--primary-color)' : 'var(--text-secondary)',
                fontWeight: isActive('/sleep-log') ? 600 : 400,
                transition: 'color 0.2s'
              }}
            >
              <Moon size={20} />
              Sleep Log
            </Link>
            
            <Link
              to="/analysis"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                textDecoration: 'none',
                color: isActive('/analysis') ? 'var(--primary-color)' : 'var(--text-secondary)',
                fontWeight: isActive('/analysis') ? 600 : 400,
                transition: 'color 0.2s'
              }}
            >
              <BarChart3 size={20} />
              Analysis
            </Link>
            
            <Link
              to="/insights"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                textDecoration: 'none',
                color: isActive('/insights') ? 'var(--primary-color)' : 'var(--text-secondary)',
                fontWeight: isActive('/insights') ? 600 : 400,
                transition: 'color 0.2s'
              }}
            >
              <Lightbulb size={20} />
              Insights
            </Link>
            
            <div style={{ marginLeft: '1rem', paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginRight: '1rem' }}>
                {user?.username}
              </span>
              <button
                onClick={logout}
                className="btn btn-secondary"
                style={{ padding: '0.5rem 1rem' }}
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '2rem 0' }}>
        <div className="container">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        backgroundColor: 'var(--bg-primary)',
        borderTop: '1px solid var(--border-color)',
        padding: '1.5rem 0',
        textAlign: 'center',
        color: 'var(--text-secondary)',
        fontSize: '0.875rem'
      }}>
        <div className="container">
          © 2025 Sleep Assessment. Track your sleep, improve your health.
        </div>
      </footer>
    </div>
  )
}
