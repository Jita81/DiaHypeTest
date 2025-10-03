/**
 * Main App component for DiaHypeTest Physical Activity Assessment.
 * 
 * Provides the main layout and orchestrates the activity assessment flow:
 * 1. Display introduction and guidelines
 * 2. Collect activity data via form
 * 3. Show assessment results with recommendations
 */

import { useState } from 'react';
import ActivityForm from './components/ActivityForm';
import Results from './components/Results';
import Header from './components/Header';
import Guidelines from './components/Guidelines';
import './styles/App.css';
import type { AssessmentResponse } from './types/activity';

function App() {
  const [results, setResults] = useState<AssessmentResponse | null>(null);
  const [showGuidelines, setShowGuidelines] = useState(false);

  const handleAssessmentComplete = (assessment: AssessmentResponse) => {
    setResults(assessment);
    // Scroll to results
    setTimeout(() => {
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleReset = () => {
    setResults(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app">
      <Header />
      
      <main className="main-content">
        <div className="container">
          <section className="intro-section">
            <h2>Assess Your Physical Activity Level</h2>
            <p className="lead">
              Understanding your physical activity level is crucial for managing diabetes risk.
              Research shows that regular exercise can reduce type 2 diabetes risk by up to 40%.
            </p>
            <button 
              className="btn btn-secondary"
              onClick={() => setShowGuidelines(!showGuidelines)}
              aria-expanded={showGuidelines}
            >
              {showGuidelines ? 'Hide' : 'Show'} Activity Guidelines
            </button>
          </section>

          {showGuidelines && <Guidelines />}

          <section className="form-section">
            <h2>Physical Activity Assessment</h2>
            <p>
              Please answer the following questions about your typical weekly physical activity.
              All information is processed locally and not stored.
            </p>
            <ActivityForm onComplete={handleAssessmentComplete} />
          </section>

          {results && (
            <section id="results" className="results-section">
              <Results assessment={results} onReset={handleReset} />
            </section>
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <p>
            <strong>Disclaimer:</strong> This tool is for educational purposes only and does not
            replace professional medical advice. Always consult with a healthcare provider for
            personalized health assessments.
          </p>
          <p className="footer-credits">
            DiaHypeTest &copy; 2025 | Based on WHO Physical Activity Guidelines
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
