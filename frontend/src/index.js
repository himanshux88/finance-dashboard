/**
 * ============================================================
 * APPLICATION ENTRY POINT
 * ============================================================
 *
 * This is the very first JavaScript file that runs when the
 * React application starts. It does two things:
 *
 *   1. Imports the global CSS styles (index.css)
 *   2. Renders the <App /> component into the HTML page
 *
 * The HTML page (public/index.html) has a <div id="root"></div>,
 * and React takes over that div to render the entire application.
 *
 * React.StrictMode is a development-only wrapper that:
 *   - Highlights potential problems in your code
 *   - Runs effects twice to catch side-effect bugs
 *   - Shows warnings in the browser console
 *   (It does NOT affect the production build at all)
 * ============================================================
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

// Find the <div id="root"> in index.html and create a React root there.
const root = ReactDOM.createRoot(document.getElementById('root'));

// Render our App component inside StrictMode.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
