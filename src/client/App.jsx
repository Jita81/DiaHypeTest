import { useState } from 'react';
import LifestyleAssessment from './components/LifestyleAssessment/LifestyleAssessment';
import AssessmentHistory from './components/AssessmentHistory/AssessmentHistory';
import TrendsView from './components/TrendsView/TrendsView';
import './styles/App.css';

function App() {
  const [activeView, setActiveView] = useState('assessment');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleAssessmentComplete = () => {
    // Trigger refresh of history and trends
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Lifestyle Assessment Dashboard</h1>
        <p className="subtitle">Track your diet, activity, and sleep for better health</p>
      </header>

      <nav className="app-nav" role="navigation" aria-label="Main navigation">
        <button
          className={`nav-button ${activeView === 'assessment' ? 'active' : ''}`}
          onClick={() => setActiveView('assessment')}
          aria-current={activeView === 'assessment' ? 'page' : undefined}
        >
          New Assessment
        </button>
        <button
          className={`nav-button ${activeView === 'history' ? 'active' : ''}`}
          onClick={() => setActiveView('history')}
          aria-current={activeView === 'history' ? 'page' : undefined}
        >
          History
        </button>
        <button
          className={`nav-button ${activeView === 'trends' ? 'active' : ''}`}
          onClick={() => setActiveView('trends')}
          aria-current={activeView === 'trends' ? 'page' : undefined}
        >
          Trends
        </button>
      </nav>

      <main className="app-main">
        {activeView === 'assessment' && (
          <LifestyleAssessment onComplete={handleAssessmentComplete} />
        )}
        {activeView === 'history' && (
          <AssessmentHistory key={refreshTrigger} />
        )}
        {activeView === 'trends' && (
          <TrendsView key={refreshTrigger} />
        )}
      </main>

      <footer className="app-footer">
        <p>&copy; 2025 Lifestyle Assessment. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
