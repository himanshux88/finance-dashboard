/**
 * ============================================================
 * USERS PAGE — User Management (Admin Only)
 * ============================================================
 *
 * This page lets administrators manage all user accounts.
 * Only users with the 'admin' role can access this page
 * (enforced by ProtectedRoute in App.jsx).
 *
 * Features:
 *   - View all users in a paginated table
 *   - Filter by role (viewer/analyst/admin) and status (active/inactive)
 *   - Change a user's role via a dropdown
 *   - Activate or deactivate users
 *   - Self-protection: admins cannot change their own role or status
 *
 * Data is fetched from:   GET   /api/users
 * Role changes via:       PATCH /api/users/:id/role
 * Status changes via:     PATCH /api/users/:id/status
 * ============================================================
 */

import { useState, useCallback } from 'react';
import { usersAPI } from '../api/modules';
import Layout from '../components/Layout';
import Pagination from '../components/Pagination';
import { useFetch } from '../hooks';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import styles from './Users.module.css';

// Map each role to its badge color CSS class name
const ROLE_BADGE_COLORS = {
  admin: 'badge-blue',
  analyst: 'badge-yellow',
  viewer: 'badge-gray',
};

// ══════════════════════════════════════════════════════════
// USERS COMPONENT
// ══════════════════════════════════════════════════════════
export default function Users() {
  // Get the currently logged-in user (to detect "self" rows)
  const { user: currentUser } = useAuth();

  // ── PAGINATION & FILTER STATE ───────────────────────────
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    role: '',     // '' (all), 'viewer', 'analyst', or 'admin'
    status: '',   // '' (all), 'active', or 'inactive'
  });

  // ── DATA FETCHING ───────────────────────────────────────
  // Create a stable fetch function that changes when filters or page change.
  const fetchUsers = useCallback(
    () => usersAPI.getAll({ ...filters, page, limit: 10 }),
    [filters, page]
  );

  // useFetch handles loading state and provides a refetch function.
  const { data, loading, refetch } = useFetch(fetchUsers, [filters, page]);

  // ── FILTER INPUT HANDLER ────────────────────────────────
  // Creates an onChange handler for each filter dropdown.
  // Resets to page 1 when a filter changes.
  const handleFilterChange = (fieldName) => (event) => {
    setFilters((previousFilters) => ({ ...previousFilters, [fieldName]: event.target.value }));
    setPage(1);
  };

  // ── ROLE CHANGE HANDLER ─────────────────────────────────
  // Called when an admin changes a user's role via the dropdown.
  // Sends: PATCH /api/users/:id/role with { role: newRole }
  const handleRoleChange = async (userId, newRole) => {
    try {
      await usersAPI.updateRole(userId, newRole);
      toast.success('Role updated');
      refetch();  // Refresh the table to show the updated role
    } catch {
      toast.error('Failed to update role');
    }
  };

  // ── STATUS TOGGLE HANDLER ──────────────────────────────
  // Toggles a user between "active" and "inactive" status.
  // Shows a confirmation dialog before making the change.
  const handleStatusToggle = async (userId, currentStatus) => {
    // Determine the new status (toggle between active/inactive)
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';

    // Ask for confirmation before changing the status
    if (!window.confirm(`Set this user to "${newStatus}"?`)) return;

    try {
      // Send: PATCH /api/users/:id/status with { status: newStatus }
      await usersAPI.updateStatus(userId, newStatus);
      toast.success(`User ${newStatus === 'active' ? 'activated' : 'deactivated'}`);
      refetch();  // Refresh the table
    } catch {
      toast.error('Failed to update status');
    }
  };

  // ── EXTRACT DATA FROM useFetch ──────────────────────────
  // useFetch stores the full response body from the backend.
  // For paginated endpoints (sendPaginated), the shape is:
  //   { success, message, data: [array of users], pagination: {...} }
  const users      = data?.data       || [];
  const pagination = data?.pagination;

  // Check if any filter is active (for showing the "Clear" button)
  const hasActiveFilters = Object.values(filters).some(Boolean);

  // ── RENDER ──────────────────────────────────────────────
  return (
    <Layout>
      {/* Page Header — Title + user count */}
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <span style={{ fontSize: 13, color: 'var(--text3)' }}>
          {pagination?.total ?? 0} user{pagination?.total !== 1 ? 's' : ''}
        </span>
      </div>

      {/* ── Filters Section ── */}
      <div className={`card ${styles.filters}`}>
        {/* Role Filter */}
        <select value={filters.role} onChange={handleFilterChange('role')}>
          <option value="">All Roles</option>
          <option value="viewer">Viewer</option>
          <option value="analyst">Analyst</option>
          <option value="admin">Admin</option>
        </select>

        {/* Status Filter */}
        <select value={filters.status} onChange={handleFilterChange('status')}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        {/* Clear Filters button */}
        {hasActiveFilters && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => { setFilters({ role: '', status: '' }); setPage(1); }}
          >
            ✕ Clear
          </button>
        )}
      </div>

      {/* ── Users Table ── */}
      <div className="card" style={{ marginTop: 16 }}>
        {loading ? (
          <div className="page-center"><div className="spinner" /></div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((userItem) => {
                    // Check if this row is the currently logged-in admin.
                    // We use this to prevent admins from changing their own
                    // role or deactivating themselves (which would lock them out).
                    const isCurrentUser = userItem._id === currentUser?._id;

                    return (
                      <tr key={userItem._id} className={isCurrentUser ? styles.selfRow : ''}>
                        {/* User column — avatar + name */}
                        <td>
                          <div className={styles.userCell}>
                            {/* Avatar: first letter of user's name */}
                            <div className={styles.avatar}>{userItem.name?.[0]?.toUpperCase()}</div>
                            <div>
                              <div className={styles.userName}>{userItem.name}</div>
                              {/* Show a "You" tag for the current user's row */}
                              {isCurrentUser && <span className={styles.selfTag}>You</span>}
                            </div>
                          </div>
                        </td>

                        {/* Email column */}
                        <td style={{ color: 'var(--text2)', fontSize: 13 }}>{userItem.email}</td>

                        {/* Role column */}
                        <td>
                          {isCurrentUser ? (
                            // For the current user: show a static badge (can't change own role)
                            <span className={`badge ${ROLE_BADGE_COLORS[userItem.role]}`}>{userItem.role}</span>
                          ) : (
                            // For other users: show a dropdown to change their role
                            <select
                              value={userItem.role}
                              onChange={(event) => handleRoleChange(userItem._id, event.target.value)}
                              className={styles.roleSelect}
                            >
                              <option value="viewer">Viewer</option>
                              <option value="analyst">Analyst</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}
                        </td>

                        {/* Status column — green badge for active, gray for inactive */}
                        <td>
                          <span className={`badge ${userItem.status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                            {userItem.status}
                          </span>
                        </td>

                        {/* Joined date */}
                        <td style={{ color: 'var(--text2)', fontSize: 13, whiteSpace: 'nowrap' }}>
                          {format(new Date(userItem.createdAt), 'MMM d, yyyy')}
                        </td>

                        {/* Actions column */}
                        <td>
                          {isCurrentUser ? (
                            // Can't deactivate yourself — show a dash
                            <span style={{ fontSize: 13, color: 'var(--text3)' }}>—</span>
                          ) : (
                            // Toggle active/inactive status
                            <button
                              className={`btn btn-sm ${userItem.status === 'active' ? 'btn-danger' : 'btn-ghost'}`}
                              onClick={() => handleStatusToggle(userItem._id, userItem.status)}
                            >
                              {userItem.status === 'active' ? 'Deactivate' : 'Activate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {/* Empty state */}
                  {!users.length && (
                    <tr>
                      <td
                        colSpan={6}
                        style={{ textAlign: 'center', color: 'var(--text3)', padding: 48 }}
                      >
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination controls */}
            <Pagination page={page} totalPages={pagination?.totalPages} onPage={setPage} />
          </>
        )}
      </div>
    </Layout>
  );
}
