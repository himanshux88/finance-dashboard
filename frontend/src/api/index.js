/**
 * ============================================================
 * API CLIENT SETUP (using Axios)
 * ============================================================
 *
 * This file creates a pre-configured Axios instance that all
 * our API calls will use. Think of Axios as a helper library
 * that makes it easy to send HTTP requests (GET, POST, PUT,
 * DELETE, etc.) from the browser to our backend server.
 *
 * Why do we create a custom instance instead of using axios directly?
 * - We can set a "baseURL" so we don't repeat it in every call
 * - We can auto-attach the JWT token to every request
 * - We can handle errors (like expired tokens) in one place
 *
 * Backend base URL: http://localhost:5000/api
 * ============================================================
 */

import axios from 'axios';

// Create a custom Axios instance with default settings.
// Every request made using `api.get(...)`, `api.post(...)`, etc.
// will automatically use these settings.
const api = axios.create({
  // The base URL is prepended to every request path.
  // For example, api.get('/auth/login') actually calls:
  //   http://localhost:5000/api/auth/login
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',

  // Tell the server we're sending JSON data in request bodies.
  headers: { 'Content-Type': 'application/json' },
});

// ── REQUEST INTERCEPTOR ─────────────────────────────────────
// This runs BEFORE every request is sent to the server.
// It attaches the JWT (JSON Web Token) from localStorage so
// the backend knows which user is making the request.
api.interceptors.request.use((config) => {
  // Try to get the saved token from the browser's localStorage.
  const token = localStorage.getItem('token');

  // If a token exists, add it to the request's Authorization header.
  // The format "Bearer <token>" is a standard convention for JWTs.
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Return the modified config so the request proceeds.
  return config;
});

// ── RESPONSE INTERCEPTOR ────────────────────────────────────
// This runs AFTER every response comes back from the server.
// We use it to handle authentication errors globally.
api.interceptors.response.use(
  // First function: runs when the response is successful (status 2xx).
  // We just pass it through unchanged.
  (response) => response,

  // Second function: runs when the response is an error.
  (error) => {
    // If the server responds with 401 (Unauthorized), it means
    // the user's token is invalid or expired.
    if (error.response?.status === 401) {
      // Remove the bad token from localStorage.
      localStorage.removeItem('token');

      // Redirect the user to the login page so they can sign in again.
      window.location.href = '/login';
    }

    // Re-throw the error so individual API calls can also handle it
    // (e.g., showing an error toast message to the user).
    return Promise.reject(error);
  }
);

export default api;
