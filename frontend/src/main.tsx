/**
 * Main entry point for the DiaHypeTest frontend application.
 * 
 * Initializes React and renders the root App component.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
