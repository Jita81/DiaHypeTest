/**
 * Progress Bar component - Shows questionnaire completion progress
 */

import React from 'react';

interface ProgressBarProps {
  progress: number; // 0-100
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress, className = '' }) => {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return (
    <div className={`progress-container ${className}`} role="progressbar" aria-valuenow={clampedProgress} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${clampedProgress}%` }}
        >
          <span className="progress-text">{clampedProgress}%</span>
        </div>
      </div>
      <p className="progress-label" aria-live="polite">
        {clampedProgress === 100 ? 'Complete!' : `${clampedProgress}% Complete`}
      </p>
    </div>
  );
};
