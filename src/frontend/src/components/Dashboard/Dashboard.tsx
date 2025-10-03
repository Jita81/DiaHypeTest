import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { logout } from '../../store/slices/authSlice';
import { fetchAssessmentSummary, fetchAssessmentHistory } from '../../store/slices/assessmentSlice';
import { startQuestionnaire } from '../../store/slices/questionnaireSlice';

/**
 * Dashboard Component
 * Main dashboard showing assessment history and options
 */

interface DashboardProps {
  onStartQuestionnaire: () => void;
  onViewResults: () => void;
}

export default function Dashboard({ onStartQuestionnaire, onViewResults }: DashboardProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { summary, assessmentHistory, loading } = useSelector(
    (state: RootState) => state.assessment
  );

  useEffect(() => {
    dispatch(fetchAssessmentSummary());
    dispatch(fetchAssessmentHistory());
  }, [dispatch]);

  const handleStartNewAssessment = async () => {
    await dispatch(startQuestionnaire());
    onStartQuestionnaire();
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  const getRiskLevelColor = (level: string) => {
    const colors = {
      low: 'text-green-600 bg-green-50 border-green-200',
      medium: 'text-yellow-600 bg-yellow-50 border-yellow-200',
      high: 'text-orange-600 bg-orange-50 border-orange-200',
      very_high: 'text-red-600 bg-red-50 border-red-200',
    };
    return colors[level as keyof typeof colors] || colors.medium;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Diet Assessment Dashboard
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Welcome back, {user?.name}!
              </p>
            </div>
            <button onClick={handleLogout} className="btn-secondary">
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Assessment Summary */}
        {summary && summary.totalAssessments > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="card">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Total Assessments
              </h3>
              <p className="text-3xl font-bold text-gray-900">
                {summary.totalAssessments}
              </p>
            </div>

            <div className="card">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Average Score
              </h3>
              <p className="text-3xl font-bold text-gray-900">
                {summary.averageScore.toFixed(1)}%
              </p>
            </div>

            {summary.lastAssessment && (
              <div className="card">
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Latest Risk Level
                </h3>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getRiskLevelColor(
                    summary.lastAssessment.riskLevel
                  )}`}
                >
                  {summary.lastAssessment.riskLevel.replace('_', ' ').toUpperCase()}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Call to Action */}
        <div className="card mb-8 bg-gradient-to-r from-green-50 to-green-100 border-green-200">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0">
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                Start New Diet Assessment
              </h2>
              <p className="text-gray-700">
                Complete a comprehensive questionnaire to receive personalized dietary
                recommendations and insights.
              </p>
            </div>
            <button
              onClick={handleStartNewAssessment}
              className="btn-primary whitespace-nowrap px-8"
            >
              Start Assessment
            </button>
          </div>
        </div>

        {/* Assessment History */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Assessment History
          </h2>

          {loading ? (
            <div className="text-center py-8">
              <div className="spinner inline-block w-8 h-8 border-4 border-gray-200 border-t-green-600 rounded-full" />
              <p className="text-gray-600 mt-2">Loading...</p>
            </div>
          ) : assessmentHistory.length === 0 ? (
            <div className="text-center py-12">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                No assessments yet
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by completing your first diet assessment.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {assessmentHistory.map((assessment) => (
                <div
                  key={assessment.id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-3">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium border ${getRiskLevelColor(
                            assessment.riskLevel
                          )}`}
                        >
                          {assessment.riskLevel.replace('_', ' ').toUpperCase()}
                        </span>
                        <span className="text-sm text-gray-500">
                          {new Date(assessment.completedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-gray-700">
                        Score: {((assessment.overallScore / assessment.maxScore) * 100).toFixed(1)}%
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        // View this assessment
                        onViewResults();
                      }}
                      className="btn-secondary text-sm"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
