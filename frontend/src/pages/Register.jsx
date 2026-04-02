/**
 * ============================================================
 * REGISTER PAGE
 * ============================================================
 *
 * This page lets new users create an account. It collects:
 *   - Full name
 *   - Email address
 *   - Password (minimum 6 characters)
 *   - Role selection (viewer, analyst, or admin)
 *
 * Flow:
 *   1. User fills out the form
 *   2. User clicks "Create account"
 *   3. We call the backend register API via AuthContext
 *   4. On success → auto-login, show a welcome toast, redirect to /dashboard
 *   5. On failure → show an error toast (e.g., "Email already exists")
 *
 * The page also has a link to the Login page for existing users.
 * ============================================================
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import styles from './Auth.module.css';

export default function Register() {
  // Get the register function from our AuthContext
  const { register } = useAuth();

  // Hook for programmatic navigation (redirect after registration)
  const navigate = useNavigate();

  // ── FORM STATE ──────────────────────────────────────────
  // Stores all form field values. Default role is 'viewer' (least permissions).
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'viewer',
  });

  // Track whether the form is being submitted
  const [loading, setLoading] = useState(false);

  // ── INPUT CHANGE HANDLER (curried function) ─────────────
  // Creates a specific onChange handler for each field.
  // Example: handleFieldChange('name') returns a function that
  // updates only form.name when the user types.
  //
  // The spread operator (...previousForm) copies all existing fields,
  // then [fieldName] overrides just the one field that changed.
  const handleFieldChange = (fieldName) => (event) =>
    setForm((previousForm) => ({ ...previousForm, [fieldName]: event.target.value }));

  // ── FORM SUBMISSION ─────────────────────────────────────
  const handleSubmit = async (event) => {
    // Prevent the default form submission (page reload)
    event.preventDefault();

    setLoading(true);

    try {
      // Send the entire form data to the backend: POST /api/auth/register
      // The AuthContext's register function also saves the token and user.
      const user = await register(form);

      // Registration successful! Show a welcome toast and redirect.
      toast.success(`Account created! Welcome, ${user.name}`);
      navigate('/dashboard');
    } catch (error) {
      // Registration failed! Show the error message from the server.
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  // ── RENDER ──────────────────────────────────────────────
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* App Logo */}
        <div className={styles.logo}>
          <span className={styles.logoIcon}>◆</span> FinanceIQ
        </div>

        {/* Page Title and Subtitle */}
        <h1 className={styles.title}>Create account</h1>
        <p className={styles.sub}>Start managing your finances today</p>

        {/* Registration Form */}
        <form onSubmit={handleSubmit}>
          {/* Full Name Field */}
          <div className="form-group">
            <label className="label">Full Name</label>
            <input
              placeholder="Jane Smith"
              value={form.name}
              onChange={handleFieldChange('name')}
              required
              minLength={2}
            />
          </div>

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
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={handleFieldChange('password')}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>

          {/* Role Selection Dropdown */}
          <div className="form-group">
            <label className="label">Role</label>
            <select value={form.role} onChange={handleFieldChange('role')}>
              <option value="viewer">Viewer — Dashboard only</option>
              <option value="analyst">Analyst — Dashboard + Records</option>
              <option value="admin">Admin — Full access</option>
            </select>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className={`btn btn-primary ${styles.submitBtn}`}
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        {/* Link to Login Page */}
        <p className={styles.switch}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
