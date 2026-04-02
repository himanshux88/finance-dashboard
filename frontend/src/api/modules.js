/**
 * ============================================================
 * API MODULES — Organized API Calls by Feature
 * ============================================================
 *
 * This file groups all our API calls into logical modules:
 *   - authAPI     → Login, register, get current user
 *   - usersAPI    → Admin user management
 *   - recordsAPI  → Financial record CRUD
 *   - analyticsAPI → Dashboard statistics & charts
 *
 * Each function returns an Axios Promise. When you call one,
 * the response will be in this shape (set by the backend):
 *   {
 *     data: {
 *       success: true,
 *       message: "...",
 *       data: { ... }    ← The actual data we need
 *     }
 *   }
 *
 * So to get the actual data: response.data.data
 * ============================================================
 */

import api from './index';

// ── AUTH API ────────────────────────────────────────────────
// Handles user authentication (login, register, session check).
// Backend routes: POST /api/auth/register
//                 POST /api/auth/login
//                 GET  /api/auth/me
export const authAPI = {
  /**
   * Register a new user account.
   * @param {Object} data - { name, email, password, role }
   * @returns {Promise} - Resolves with { user, token }
   */
  register: (data) => api.post('/auth/register', data),

  /**
   * Log in with email and password.
   * @param {Object} data - { email, password }
   * @returns {Promise} - Resolves with { user, token }
   */
  login: (data) => api.post('/auth/login', data),

  /**
   * Get the currently logged-in user's profile.
   * Uses the JWT token (auto-attached by the interceptor) to identify the user.
   * @returns {Promise} - Resolves with { user }
   */
  me: () => api.get('/auth/me'),
};

// ── USERS API ───────────────────────────────────────────────
// Admin-only user management (view, change roles, activate/deactivate).
// Backend routes: GET   /api/users
//                 GET   /api/users/:id
//                 PATCH /api/users/:id/role
//                 PATCH /api/users/:id/status
export const usersAPI = {
  /**
   * Get a paginated list of all users (admin only).
   * @param {Object} params - { page, limit, role, status } (all optional)
   * @returns {Promise} - Resolves with { users, pagination }
   */
  getAll: (params) => api.get('/users', { params }),

  /**
   * Get a single user by their ID (admin only).
   * @param {string} id - The MongoDB user ID
   * @returns {Promise} - Resolves with { user }
   */
  getById: (id) => api.get(`/users/${id}`),

  /**
   * Change a user's role (admin only).
   * @param {string} id   - The user's ID
   * @param {string} role - New role: 'viewer', 'analyst', or 'admin'
   * @returns {Promise} - Resolves with updated { user }
   */
  updateRole: (id, role) => api.patch(`/users/${id}/role`, { role }),

  /**
   * Activate or deactivate a user (admin only).
   * @param {string} id     - The user's ID
   * @param {string} status - 'active' or 'inactive'
   * @returns {Promise} - Resolves with updated { user }
   */
  updateStatus: (id, status) => api.patch(`/users/${id}/status`, { status }),
};

// ── RECORDS API ─────────────────────────────────────────────
// Financial record management (CRUD operations).
// Backend routes: GET    /api/records        (analyst & admin can view)
//                 POST   /api/records        (admin only)
//                 PUT    /api/records/:id    (admin only)
//                 DELETE /api/records/:id    (admin only)
export const recordsAPI = {
  /**
   * Get a paginated list of financial records with optional filters.
   * @param {Object} params - { page, limit, type, category, startDate, endDate }
   * @returns {Promise} - Resolves with { records, pagination }
   */
  getAll: (params) => api.get('/records', { params }),

  /**
   * Create a new financial record (admin only).
   * @param {Object} data - { amount, type, category, date, note }
   * @returns {Promise} - Resolves with { record }
   */
  create: (data) => api.post('/records', data),

  /**
   * Update an existing financial record (admin only).
   * @param {string} id   - The record's MongoDB ID
   * @param {Object} data - Updated fields: { amount, type, category, date, note }
   * @returns {Promise} - Resolves with updated { record }
   */
  update: (id, data) => api.put(`/records/${id}`, data),

  /**
   * Delete a financial record (admin only).
   * @param {string} id - The record's MongoDB ID
   * @returns {Promise} - Resolves with empty object
   */
  delete: (id) => api.delete(`/records/${id}`),
};

// ── ANALYTICS API ───────────────────────────────────────────
// Dashboard data for charts and statistics.
// Backend routes: GET /api/analytics/summary
//                 GET /api/analytics/categories
//                 GET /api/analytics/monthly
//                 GET /api/analytics/recent
export const analyticsAPI = {
  /**
   * Get overall financial summary (total income, expenses, net balance).
   * @returns {Promise} - Resolves with { totalIncome, totalExpenses, netBalance }
   */
  getSummary: () => api.get('/analytics/summary'),

  /**
   * Get spending breakdown grouped by category.
   * @returns {Promise} - Resolves with { categories: [...] }
   */
  getCategories: () => api.get('/analytics/categories'),

  /**
   * Get month-by-month income and expense trends (last 12 months).
   * @returns {Promise} - Resolves with { trends: [...] }
   */
  getMonthly: () => api.get('/analytics/monthly'),

  /**
   * Get the most recent transactions.
   * @param {number} limit - How many transactions to fetch (default: 10)
   * @returns {Promise} - Resolves with { transactions: [...] }
   */
  getRecent: (limit = 10) => api.get('/analytics/recent', { params: { limit } }),
};
