/**
 * Error Message component
 */

import React from 'react';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onRetry }) => {
  return (
    <div className="error-container" role="alert" aria-live="assertive">
      <div className="error-icon" aria-hidden="true">⚠</div>
      <h2 className="error-title">Oops! Something went wrong</h2>
      <p className="error-message">{message}</p>
      {onRetry && (
        <button 
          onClick={onRetry}
          className="btn btn-primary"
          type="button"
        >
          Try Again
        </button>
      )}
    </div>
  );
};
