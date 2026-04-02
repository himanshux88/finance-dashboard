/**
 * ============================================================
 * LOGIN PAGE
 * ============================================================
 *
 * This page lets users sign in with their email and password.
 * It also includes "Quick demo login" buttons that pre-fill
 * the form with demo account credentials for easy testing.
 *
 * Flow:
 *   1. User enters email and password (or clicks a demo button)
 *   2. User clicks "Sign in"
 *   3. We call the backend login API via AuthContext
 *   4. On success → show a welcome toast & redirect to /dashboard
 *   5. On failure → show an error toast message
 *
 * If the user doesn't have an account, there's a link to
 * the Register page at the bottom.
 * ============================================================
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import styles from './Auth.module.css';

export default function Login() {
  // Get the login function from our AuthContext
  const { login } = useAuth();

  // useNavigate gives us a function to programmatically change the URL
  const navigate = useNavigate();

  // ── FORM STATE ──────────────────────────────────────────
  // This object stores the current values of the email and password fields.
  // When the user types, we update this state which re-renders the inputs.
  const [form, setForm] = useState({ email: '', password: '' });

  // Track whether the form is currently being submitted
  // (used to disable the button and show "Signing in…" text)
  const [loading, setLoading] = useState(false);

  // ── INPUT CHANGE HANDLER (curried function) ─────────────
  // This is a "curried" function — a function that returns another function.
  // It creates a specific handler for each form field.
  //
  // How it works:
  //   handleFieldChange('email')   → returns a function that updates form.email
  //   handleFieldChange('password') → returns a function that updates form.password
  //
  // Why? So we can write this in JSX:
  //   onChange={handleFieldChange('email')}
  // instead of writing a separate handler for each field.
  //
  // The inner function receives the event (e) from the input element,
  // then updates just that one field while keeping the rest unchanged
  // (using the spread operator "...previousForm").
  const handleFieldChange = (fieldName) => (event) =>
    setForm((previousForm) => ({ ...previousForm, [fieldName]: event.target.value }));

  // ── FORM SUBMISSION ─────────────────────────────────────
  const handleSubmit = async (event) => {
    // Prevent the browser's default form submission (which would reload the page)
    event.preventDefault();

    // Set loading to true (disables the button, shows "Signing in…")
    setLoading(true);

    try {
      // Call the login function from AuthContext.
      // This sends a POST request to /api/auth/login with { email, password }.
      const user = await login(form.email, form.password);

      // Login was successful! Show a success toast notification.
      toast.success(`Welcome back, ${user.name}!`);

      // Redirect the user to the dashboard page.
      navigate('/dashboard');
    } catch (error) {
      // Login failed! Show an error toast with the server's error message,
      // or a generic message if the server didn't provide one.
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      // Always set loading back to false, whether login succeeded or failed.
      setLoading(false);
    }
  };

  // ── DEMO LOGIN HELPER ──────────────────────────────────
  // Pre-fills the form with a demo account's email and password.
  // The user still needs to click "Sign in" to actually log in.
  const fillDemoCredentials = (email) =>
    setForm({ email, password: 'password123' });

  // ── RENDER ──────────────────────────────────────────────
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* App Logo */}
        <div className={styles.logo}>
          <span className={styles.logoIcon}>◆</span> FinanceIQ
        </div>

        {/* Page Title and Subtitle */}
        <h1 className={styles.title}>Sign in</h1>
        <p className={styles.sub}>Access your financial dashboard</p>

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          {/* Email Field */}
          <div className="form-group">
            <label className="label">Email</label>
            <input
              type="email"
              placeholder="you@company.com"
              value={form.email}
              onChange={handleFieldChange('email')}
              required
              autoComplete="email"
            />
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label className="label">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleFieldChange('password')}
              required
              autoComplete="current-password"
            />
          </div>

          {/* Submit Button — shows "Signing in…" while loading */}
          <button
            type="submit"
            className={`btn btn-primary ${styles.submitBtn}`}
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        {/* Link to Registration Page */}
        <p className={styles.switch}>
          Don't have an account? <Link to="/register">Register</Link>
        </p>

        {/* Demo Login Section — for quick testing */}
        <div className={styles.demo}>
          <p className={styles.demoTitle}>Quick demo login:</p>
          <div className={styles.demoButtons}>
            <button className="btn btn-ghost btn-sm" onClick={() => fillDemoCredentials('admin@demo.com')}>
              Admin
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => fillDemoCredentials('analyst@demo.com')}>
              Analyst
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => fillDemoCredentials('viewer@demo.com')}>
              Viewer
            </button>
          </div>
          <p className={styles.demoHint}>All use password: <code>password123</code></p>
        </div>
      </div>
    </div>
  );
}
