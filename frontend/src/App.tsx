/**
 * Main App component
 */

import React from 'react';
import { QuestionnairePage } from './pages/QuestionnairePage';
import './styles/App.css';

function App(): JSX.Element {
  return (
    <div className="app">
      <main className="main-content">
        <QuestionnairePage />
      </main>
      <footer className="app-footer">
        <p>&copy; {new Date().getFullYear()} DiaHypeTest. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
