/**
 * ProgressIndicator Component
 * Visual progress indicator for questionnaire
 */

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
  progress: number;
}

export default function ProgressIndicator({
  currentStep,
  totalSteps,
  progress,
}: ProgressIndicatorProps) {
  const categories = [
    { name: 'Proteins', icon: '🥩' },
    { name: 'Carbs', icon: '🍞' },
    { name: 'Fats', icon: '🥑' },
    { name: 'Vegetables', icon: '🥦' },
    { name: 'Fruits', icon: '🍎' },
    { name: 'Dairy', icon: '🥛' },
    { name: 'Hydration', icon: '💧' },
    { name: 'Patterns', icon: '🍽️' },
  ];

  return (
    <div className="card">
      {/* Progress bar */}
      <div className="progress-bar mb-6">
        <div
          className="progress-bar-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Steps */}
      <div className="flex justify-between items-center overflow-x-auto pb-2">
        {categories.map((category, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <div
              key={index}
              className="flex flex-col items-center min-w-[60px]"
            >
              <div
                className={`
                  w-12 h-12 rounded-full flex items-center justify-center text-2xl mb-2
                  transition-all duration-200
                  ${
                    isCompleted
                      ? 'bg-green-100 border-2 border-green-600'
                      : isCurrent
                      ? 'bg-green-600 border-2 border-green-600 scale-110'
                      : 'bg-gray-100 border-2 border-gray-300'
                  }
                `}
              >
                {isCompleted ? '✓' : category.icon}
              </div>
              <span
                className={`
                  text-xs font-medium text-center
                  ${isCurrent ? 'text-green-600' : 'text-gray-600'}
                `}
              >
                {category.name}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 text-center">
        <p className="text-sm text-gray-600">
          {Math.round(progress)}% Complete
        </p>
      </div>
    </div>
  );
}
