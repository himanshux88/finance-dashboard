/**
 * ============================================================
 * APP COMPONENT — Main Application Entry Point
 * ============================================================
 *
 * This is the root React component that sets up:
 *   1. Authentication (AuthProvider wraps everything)
 *   2. Routing (BrowserRouter + Routes define URL → page mapping)
 *   3. Toast notifications (Toaster provides pop-up messages)
 *
 * Route Structure:
 *   /login     → Login page        (public — anyone can access)
 *   /register  → Register page     (public — anyone can access)
 *   /dashboard → Dashboard page    (protected — any logged-in user)
 *   /records   → Records page      (protected — analyst & admin only)
 *   /users     → User management   (protected — admin only)
 *   /*         → Redirects to /dashboard (catch-all for unknown URLs)
 *
 * The ProtectedRoute component guards authenticated pages:
 *   - If not logged in → redirects to /login
 *   - If logged in but wrong role → redirects to /dashboard
 * ============================================================
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login     from './pages/Login';
import Register  from './pages/Register';
import Dashboard from './pages/Dashboard';
import Records   from './pages/Records';
import Users     from './pages/Users';

export default function App() {
  return (
    // AuthProvider makes user/login/logout available to ALL components below
    <AuthProvider>
      {/* BrowserRouter enables client-side routing (URL changes without page reload) */}
      <BrowserRouter>

        {/* Global toast notification container — shows success/error messages */}
        {/* Position: top-right corner of the screen */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,  // Toast disappears after 3.5 seconds
            style: {
              background: '#1a1e27',
              color: '#e8eaf0',
              border: '1px solid #252933',
              fontSize: '14px',
              borderRadius: '10px',
            },
            // Custom icon colors for success and error toasts
            success: { iconTheme: { primary: '#22c55e', secondary: '#0d0f14' } },
            error:   { iconTheme: { primary: '#f43f5e', secondary: '#0d0f14' } },
          }}
        />

        {/* ── Route Definitions ── */}
        <Routes>
          {/* PUBLIC ROUTES — accessible without logging in */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* PROTECTED ROUTE — any logged-in user (viewer, analyst, admin) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* PROTECTED ROUTE — analyst and admin only */}
          <Route
            path="/records"
            element={
              <ProtectedRoute roles={['viewer', 'analyst', 'admin']}>
                <Records />
              </ProtectedRoute>
            }
          />

          {/* PROTECTED ROUTE — admin only */}
          <Route
            path="/users"
            element={
              <ProtectedRoute roles={['admin']}>
                <Users />
              </ProtectedRoute>
            }
          />

          {/* CATCH-ALL — any unknown URL redirects to the dashboard */}
          {/* `replace` prevents this redirect from being saved in browser history */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
