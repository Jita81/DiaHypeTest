import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from './store';
import { fetchProfile } from './store/slices/authSlice';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './components/Dashboard/Dashboard';
import QuestionnaireContainer from './components/Questionnaire/QuestionnaireContainer';
import AssessmentResults from './components/Assessment/AssessmentResults';
import { syncPendingChanges } from './services/offlineStorage';
import { isOnline } from './services/api';

/**
 * Main Application Component
 * Handles routing and authentication flow
 */

type View = 'login' | 'register' | 'dashboard' | 'questionnaire' | 'results';

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, token } = useSelector((state: RootState) => state.auth);
  const { currentAssessment } = useSelector((state: RootState) => state.assessment);
  const { currentQuestionnaire } = useSelector((state: RootState) => state.questionnaire);

  const [currentView, setCurrentView] = useState<View>('login');
  const [showRegister, setShowRegister] = useState(false);

  // Fetch user profile on mount if token exists
  useEffect(() => {
    if (token && !isAuthenticated) {
      dispatch(fetchProfile());
    }
  }, [token, isAuthenticated, dispatch]);

  // Setup online/offline sync
  useEffect(() => {
    const handleOnline = async () => {
      console.log('Connection restored. Syncing pending changes...');
      try {
        await syncPendingChanges(async (item) => {
          // Implement sync logic based on item type
          console.log('Syncing item:', item);
          return true;
        });
      } catch (error) {
        console.error('Sync failed:', error);
      }
    };

    const handleOffline = () => {
      console.log('Connection lost. Working offline...');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Determine which view to show
  useEffect(() => {
    if (!isAuthenticated) {
      setCurrentView(showRegister ? 'register' : 'login');
    } else if (currentAssessment) {
      setCurrentView('results');
    } else if (currentQuestionnaire) {
      setCurrentView('questionnaire');
    } else {
      setCurrentView('dashboard');
    }
  }, [isAuthenticated, showRegister, currentAssessment, currentQuestionnaire]);

  const handleSwitchToRegister = () => setShowRegister(true);
  const handleSwitchToLogin = () => setShowRegister(false);
  const handleStartQuestionnaire = () => setCurrentView('questionnaire');
  const handleViewResults = () => setCurrentView('results');
  const handleBackToDashboard = () => setCurrentView('dashboard');

  // Offline indicator
  const [online, setOnline] = useState(isOnline());

  useEffect(() => {
    const updateOnlineStatus = () => setOnline(isOnline());
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Offline indicator */}
      {!online && (
        <div className="bg-yellow-500 text-white px-4 py-2 text-center text-sm font-medium">
          You are currently offline. Changes will be synced when connection is restored.
        </div>
      )}

      {/* Main content */}
      {currentView === 'login' && (
        <Login onSwitchToRegister={handleSwitchToRegister} />
      )}

      {currentView === 'register' && (
        <Register onSwitchToLogin={handleSwitchToLogin} />
      )}

      {currentView === 'dashboard' && (
        <Dashboard
          onStartQuestionnaire={handleStartQuestionnaire}
          onViewResults={handleViewResults}
        />
      )}

      {currentView === 'questionnaire' && (
        <QuestionnaireContainer onComplete={handleViewResults} />
      )}

      {currentView === 'results' && (
        <AssessmentResults onBackToDashboard={handleBackToDashboard} />
      )}
    </div>
  );
}

// Add useState import
import { useState } from 'react';

export default App;
