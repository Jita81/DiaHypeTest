import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store';
import { resetQuestionnaire } from '../../store/slices/questionnaireSlice';
import { clearCurrentAssessment } from '../../store/slices/assessmentSlice';
import { RiskLevel, CategoryScore } from '../../../../shared/types';

/**
 * AssessmentResults Component
 * Displays assessment results with recommendations
 */

interface AssessmentResultsProps {
  onBackToDashboard: () => void;
}

export default function AssessmentResults({ onBackToDashboard }: AssessmentResultsProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { currentAssessment } = useSelector((state: RootState) => state.assessment);

  if (!currentAssessment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No assessment results available</p>
          <button onClick={onBackToDashboard} className="btn-primary mt-4">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleNewAssessment = () => {
    dispatch(resetQuestionnaire());
    dispatch(clearCurrentAssessment());
    onBackToDashboard();
  };

  const getRiskLevelColor = (level: RiskLevel) => {
    const colors = {
      low: 'bg-green-100 text-green-800 border-green-300',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      high: 'bg-orange-100 text-orange-800 border-orange-300',
      very_high: 'bg-red-100 text-red-800 border-red-300',
    };
    return colors[level];
  };

  const getRiskLevelIcon = (level: RiskLevel) => {
    const icons = {
      low: '✓',
      medium: '!',
      high: '⚠',
      very_high: '🚨',
    };
    return icons[level];
  };

  const overallPercentage = (
    (currentAssessment.overallScore / currentAssessment.maxScore) *
    100
  ).toFixed(1);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Your Diet Assessment Results
          </h1>
          <p className="text-gray-600">
            Completed on {new Date(currentAssessment.completedAt).toLocaleDateString()}
          </p>
        </div>

        {/* Overall Score Card */}
        <div className="card mb-8 text-center bg-gradient-to-br from-white to-gray-50">
          <div className="mb-4">
            <div
              className={`inline-flex items-center justify-center w-24 h-24 rounded-full text-4xl font-bold border-4 ${getRiskLevelColor(
                currentAssessment.riskLevel
              )}`}
            >
              {getRiskLevelIcon(currentAssessment.riskLevel)}
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Overall Risk Score: {overallPercentage}%
          </h2>
          <p
            className={`inline-block px-4 py-2 rounded-full text-lg font-medium border-2 ${getRiskLevelColor(
              currentAssessment.riskLevel
            )}`}
          >
            {currentAssessment.riskLevel.replace('_', ' ').toUpperCase()} RISK
          </p>
          <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
            {getRiskLevelMessage(currentAssessment.riskLevel)}
          </p>
        </div>

        {/* Category Scores */}
        <div className="card mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">
            Category Breakdown
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentAssessment.categoryScores.map((category) => (
              <CategoryCard key={category.category} category={category} />
            ))}
          </div>
        </div>

        {/* Risk Factors */}
        {currentAssessment.riskFactors.length > 0 && (
          <div className="card mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              Identified Risk Factors
            </h3>
            <div className="space-y-4">
              {currentAssessment.riskFactors.map((risk, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-2 ${getRiskLevelColor(
                    risk.level
                  )}`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold capitalize">
                        {risk.category.replace(/_/g, ' ')}
                      </h4>
                      <p className="text-sm mt-1">{risk.details}</p>
                      {risk.concerns.length > 0 && (
                        <ul className="mt-2 ml-4 list-disc text-sm space-y-1">
                          {risk.concerns.map((concern, idx) => (
                            <li key={idx}>{concern}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <span className="text-2xl">
                      {getRiskLevelIcon(risk.level)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        <div className="card mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">
            Personalized Recommendations
          </h3>
          <div className="space-y-6">
            {currentAssessment.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="border border-gray-200 rounded-lg p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-semibold text-lg text-gray-900">
                    {rec.title}
                  </h4>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      rec.priority === 'high'
                        ? 'bg-red-100 text-red-800'
                        : rec.priority === 'medium'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {rec.priority.toUpperCase()} PRIORITY
                  </span>
                </div>
                <p className="text-gray-700 mb-4">{rec.description}</p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-2">
                    Action Items:
                  </h5>
                  <ul className="space-y-2">
                    {rec.actionItems.map((item, idx) => (
                      <li key={idx} className="flex items-start">
                        <span className="text-green-600 mr-2">✓</span>
                        <span className="text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                {rec.resources && rec.resources.length > 0 && (
                  <div className="mt-3">
                    <h5 className="font-medium text-gray-700 text-sm mb-1">
                      Resources:
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {rec.resources.map((resource, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded"
                        >
                          {resource}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-center space-x-4">
          <button onClick={onBackToDashboard} className="btn-secondary px-8">
            Back to Dashboard
          </button>
          <button onClick={handleNewAssessment} className="btn-primary px-8">
            Start New Assessment
          </button>
        </div>
      </div>
    </div>
  );
}

function CategoryCard({ category }: { category: CategoryScore }) {
  const getRiskLevelColor = (level: RiskLevel) => {
    const colors = {
      low: 'text-green-600',
      medium: 'text-yellow-600',
      high: 'text-orange-600',
      very_high: 'text-red-600',
    };
    return colors[level];
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-medium text-gray-900 capitalize">
          {category.category.replace(/_/g, ' ')}
        </h4>
        <span className={`font-semibold ${getRiskLevelColor(category.riskLevel)}`}>
          {category.percentage.toFixed(1)}%
        </span>
      </div>
      <div className="progress-bar">
        <div
          className={`h-full rounded-full transition-all ${
            category.riskLevel === 'low'
              ? 'bg-green-600'
              : category.riskLevel === 'medium'
              ? 'bg-yellow-600'
              : category.riskLevel === 'high'
              ? 'bg-orange-600'
              : 'bg-red-600'
          }`}
          style={{ width: `${category.percentage}%` }}
        />
      </div>
      <p className="text-xs text-gray-500 mt-2 capitalize">
        {category.riskLevel.replace('_', ' ')} risk
      </p>
    </div>
  );
}

function getRiskLevelMessage(level: RiskLevel): string {
  const messages = {
    low: 'Great job! Your dietary habits are generally healthy. Keep up the good work and maintain these positive patterns.',
    medium: 'Your diet has some areas that could be improved. Focus on the recommendations below to enhance your nutritional health.',
    high: 'Several dietary concerns have been identified. We recommend making changes in the highlighted areas for better health outcomes.',
    very_high: 'Significant dietary improvements are needed. Please consult with a healthcare professional or registered dietitian for personalized guidance.',
  };
  return messages[level];
}
