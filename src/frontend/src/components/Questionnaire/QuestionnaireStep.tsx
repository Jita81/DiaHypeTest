import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { setResponse } from '../../store/slices/questionnaireSlice';
import { Question } from '../../../../shared/types';

/**
 * QuestionnaireStep Component
 * Renders questions for a specific step
 */

interface QuestionnaireStepProps {
  questions: Question[];
}

export default function QuestionnaireStep({ questions }: QuestionnaireStepProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { responses } = useSelector((state: RootState) => state.questionnaire);

  const handleResponseChange = (questionId: string, value: any) => {
    dispatch(setResponse({ questionId, value }));
  };

  const renderQuestion = (question: Question) => {
    const currentResponse = responses[question.id]?.value;

    switch (question.type) {
      case 'frequency':
      case 'portion':
        return (
          <div key={question.id} className="mb-8">
            <label className="form-label">
              {question.text}
              {question.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {question.description && (
              <p className="text-sm text-gray-600 mb-3">{question.description}</p>
            )}
            <select
              value={currentResponse || ''}
              onChange={(e) => handleResponseChange(question.id, e.target.value)}
              className="form-input"
              required={question.required}
            >
              <option value="">Select an option</option>
              {question.options?.map((option) => (
                <option key={option} value={option}>
                  {formatOption(option)}
                </option>
              ))}
            </select>
          </div>
        );

      case 'number':
        return (
          <div key={question.id} className="mb-8">
            <label className="form-label">
              {question.text}
              {question.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {question.description && (
              <p className="text-sm text-gray-600 mb-3">{question.description}</p>
            )}
            <input
              type="number"
              value={currentResponse || ''}
              onChange={(e) =>
                handleResponseChange(question.id, parseFloat(e.target.value))
              }
              min={question.validation?.min}
              max={question.validation?.max}
              className="form-input"
              required={question.required}
              placeholder="Enter a number"
            />
          </div>
        );

      case 'boolean':
        return (
          <div key={question.id} className="mb-8">
            <label className="form-label">
              {question.text}
              {question.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {question.description && (
              <p className="text-sm text-gray-600 mb-3">{question.description}</p>
            )}
            <div className="flex space-x-4">
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name={question.id}
                  checked={currentResponse === true}
                  onChange={() => handleResponseChange(question.id, true)}
                  className="w-4 h-4 text-green-600 focus:ring-green-500"
                  required={question.required}
                />
                <span className="ml-2 text-gray-700">Yes</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name={question.id}
                  checked={currentResponse === false}
                  onChange={() => handleResponseChange(question.id, false)}
                  className="w-4 h-4 text-green-600 focus:ring-green-500"
                />
                <span className="ml-2 text-gray-700">No</span>
              </label>
            </div>
          </div>
        );

      case 'multiple_choice':
        return (
          <div key={question.id} className="mb-8">
            <label className="form-label">
              {question.text}
              {question.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {question.description && (
              <p className="text-sm text-gray-600 mb-3">{question.description}</p>
            )}
            <div className="space-y-2">
              {question.options?.map((option) => {
                const selected = Array.isArray(currentResponse)
                  ? currentResponse.includes(option)
                  : false;

                return (
                  <label
                    key={option}
                    className="flex items-center cursor-pointer p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={(e) => {
                        const currentValues = (currentResponse as string[]) || [];
                        const newValues = e.target.checked
                          ? [...currentValues, option]
                          : currentValues.filter((v) => v !== option);
                        handleResponseChange(question.id, newValues);
                      }}
                      className="w-4 h-4 text-green-600 focus:ring-green-500 rounded"
                    />
                    <span className="ml-3 text-gray-700">{option}</span>
                  </label>
                );
              })}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const formatOption = (option: string): string => {
    return option
      .replace(/_/g, ' ')
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  if (questions.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">No questions available for this step.</p>
      </div>
    );
  }

  const categoryName = questions[0]?.category
    .replace(/_/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <div>
      <div className="mb-6 pb-4 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900">{categoryName}</h2>
        <p className="text-sm text-gray-600 mt-1">
          {questions.length} question{questions.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div>{questions.map(renderQuestion)}</div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Tip:</strong> Answer honestly for the most accurate assessment.
          Your responses are confidential and used only to generate your personalized
          recommendations.
        </p>
      </div>
    </div>
  );
}
