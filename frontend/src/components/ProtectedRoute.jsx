/**
 * ============================================================
 * PROTECTED ROUTE COMPONENT — Route Guard
 * ============================================================
 *
 * This component acts as a "guard" for routes that require
 * authentication. It wraps around page components and checks:
 *
 *   1. Is the user logged in?
 *      - NO  → Redirect to /login
 *      - YES → Continue to step 2
 *
 *   2. Does the user have the required role? (optional check)
 *      - NO  → Redirect to /dashboard (they don't have permission)
 *      - YES → Show the page content
 *
 * Usage in App.jsx:
 *   // Any logged-in user can access:
 *   <ProtectedRoute>
 *     <Dashboard />
 *   </ProtectedRoute>
 *
 *   // Only admin users can access:
 *   <ProtectedRoute roles={['admin']}>
 *     <Users />
 *   </ProtectedRoute>
 *
 * Props:
 *   - children : The page component to render if authorized
 *   - roles    : (optional) Array of allowed roles, e.g., ['admin', 'analyst']
 * ============================================================
 */

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  // Get the current user and loading state from AuthContext
  const { user, loading } = useAuth();

  // While we're still checking if the user is logged in
  // (e.g., verifying the JWT token on page load), show a spinner.
  // This prevents a flash of the login page before auth is confirmed.
  if (loading) {
    return (
      <div className="page-center">
        <div className="spinner" />
      </div>
    );
  }

  // If no user is logged in, redirect to the login page.
  // `replace` means this redirect won't be saved in browser history,
  // so the user can't click "Back" to return to a protected page.
  if (!user) return <Navigate to="/login" replace />;

  // If specific roles are required, check if the user's role is in the list.
  // For example, if roles={['admin']} and user.role is 'viewer', redirect.
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  // All checks passed! Render the protected page content.
  return children;
}
