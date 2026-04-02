/**
 * ============================================================
 * AUTH CONTEXT — Global Authentication State
 * ============================================================
 *
 * What is React Context?
 * React Context lets you share data across ALL components in
 * your app without having to pass props down manually through
 * every level of the component tree (this is called "prop drilling").
 *
 * This file creates an "AuthContext" that stores:
 *   - The currently logged-in user (or null if no one is logged in)
 *   - Functions to login, register, and logout
 *   - Helper booleans: isAdmin, isAnalyst
 *
 * Any component in the app can access this data by calling:
 *   const { user, login, logout } = useAuth();
 *
 * How it works:
 * 1. AuthProvider wraps the entire app (see App.jsx)
 * 2. On first load, it checks if a JWT token exists in localStorage
 * 3. If yes, it calls the backend to verify the token and get user data
 * 4. The user data is then available to all child components
 * ============================================================
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../api/modules';

// Step 1: Create the context object.
// This is like creating a "channel" that components can tune into.
// The default value is null (no user logged in initially).
const AuthContext = createContext(null);

/**
 * AuthProvider component — wraps the entire app to provide auth state.
 *
 * This component manages:
 * - `user`    — The currently logged-in user object (or null)
 * - `loading` — Whether we're still checking if the user is logged in
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children — All child components that need auth access
 */
export function AuthProvider({ children }) {
  // State: the current user (null = not logged in)
  const [user, setUser] = useState(null);

  // State: whether we're still verifying the user's session on page load
  // We start as `true` because we need to check localStorage first
  const [loading, setLoading] = useState(true);

  // ── SESSION RESTORATION ─────────────────────────────────
  // This useEffect runs ONCE when the app first loads.
  // It checks if the user was previously logged in by looking
  // for a JWT token in localStorage.
  useEffect(() => {
    // Check if there's a saved token from a previous session.
    const token = localStorage.getItem('token');

    // If no token exists, the user is not logged in.
    // Set loading to false and stop here.
    if (!token) {
      setLoading(false);
      return;
    }

    // If a token exists, verify it with the backend by calling GET /api/auth/me.
    // This also fetches the user's profile data (name, email, role, etc.).
    authAPI.me()
      .then((response) => {
        // Token is valid! Save the user data.
        // The backend response shape is: { data: { data: { user: {...} } } }
        setUser(response.data.data.user);
      })
      .catch(() => {
        // Token is invalid or expired. Remove it from localStorage.
        localStorage.removeItem('token');
      })
      .finally(() => {
        // Whether the token was valid or not, we're done loading.
        setLoading(false);
      });
  }, []); // Empty dependency array = run only once on mount

  // ── LOGIN FUNCTION ──────────────────────────────────────
  // useCallback wraps this function so it doesn't get recreated
  // on every render. This is a performance optimization — components
  // that depend on `login` won't re-render unnecessarily.
  const login = useCallback(async (email, password) => {
    // Call the backend login API: POST /api/auth/login
    const response = await authAPI.login({ email, password });

    // Extract the user object and JWT token from the response.
    const { user: loggedInUser, token } = response.data.data;

    // Save the token to localStorage so the user stays logged in
    // even if they refresh the page or close the browser.
    localStorage.setItem('token', token);

    // Update our React state with the user data.
    setUser(loggedInUser);

    // Return the user object so the caller (Login page) can use it.
    return loggedInUser;
  }, []);

  // ── REGISTER FUNCTION ───────────────────────────────────
  const register = useCallback(async (formData) => {
    // Call the backend register API: POST /api/auth/register
    const response = await authAPI.register(formData);

    // Extract user and token from the response.
    const { user: newUser, token } = response.data.data;

    // Save the token and update state (auto-login after registration).
    localStorage.setItem('token', token);
    setUser(newUser);

    return newUser;
  }, []);

  // ── LOGOUT FUNCTION ─────────────────────────────────────
  const logout = useCallback(() => {
    // Remove the JWT token from localStorage.
    localStorage.removeItem('token');

    // Clear the user from React state, which will cause
    // ProtectedRoute to redirect to the login page.
    setUser(null);
  }, []);

  // ── ROLE HELPER BOOLEANS ────────────────────────────────
  // These make it easy to check the user's role in any component:
  //   const { isAdmin } = useAuth();
  //   if (isAdmin) { /* show admin-only features */ }
  const isAdmin = user?.role === 'admin';

  // Analysts can do everything analysts can do, AND admins can too.
  // So isAnalyst is true for both 'analyst' and 'admin' roles.
  const isAnalyst = user?.role === 'analyst' || isAdmin;

  // ── PROVIDE VALUES TO CHILDREN ──────────────────────────
  // All components wrapped by AuthProvider can access these values.
  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, isAnalyst }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * useAuth() — Custom hook to access auth state from any component.
 *
 * Usage:
 *   const { user, login, logout, isAdmin } = useAuth();
 *
 * This hook must be used inside a component wrapped by AuthProvider.
 * If used outside, it throws a helpful error message.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
