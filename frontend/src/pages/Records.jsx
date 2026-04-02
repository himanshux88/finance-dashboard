/**
 * ============================================================
 * RECORDS PAGE — Financial Record Management
 * ============================================================
 *
 * This page displays all financial records (income & expenses)
 * in a paginated, filterable table. Admin users can also create,
 * edit, and delete records.
 *
 * Features:
 *   - Filter by type (income/expense), category, and date range
 *   - Paginated table (12 records per page)
 *   - Create new records via a modal form (admin only)
 *   - Edit existing records via a modal form (admin only)
 *   - Delete records with confirmation (admin only)
 *
 * Data is fetched from: GET /api/records
 * Create via:           POST /api/records
 * Update via:           PUT /api/records/:id
 * Delete via:           DELETE /api/records/:id
 *
 * Access:
 *   - Analyst & Admin can VIEW records
 *   - Only Admin can CREATE, EDIT, and DELETE records
 * ============================================================
 */

import { useState, useCallback } from 'react';
import { recordsAPI } from '../api/modules';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import styles from './Records.module.css';

// ── CONSTANTS ─────────────────────────────────────────────

// List of available categories for records
const CATEGORIES = [
  'Salary', 'Freelance', 'Investment', 'Business', 'Rental',
  'Food', 'Transport', 'Healthcare', 'Education', 'Entertainment',
  'Utilities', 'Shopping', 'Insurance', 'Tax', 'Other',
];

// Default values for the create/edit form (empty form)
const EMPTY_FORM = {
  amount: '',
  type: 'expense',
  category: 'Food',
  date: new Date().toISOString().split('T')[0],  // Today's date in "YYYY-MM-DD" format
  note: '',
};

// ══════════════════════════════════════════════════════════
// RECORDS COMPONENT
// ══════════════════════════════════════════════════════════
export default function Records() {
  // Check if the current user is an admin (for showing create/edit/delete buttons)
  const { isAdmin } = useAuth();

  // ── FILTER & PAGINATION STATE ───────────────────────────
  // These control what data is shown in the table.
  const [filters, setFilters] = useState({
    type: '',       // '' (all), 'income', or 'expense'
    category: '',   // '' (all) or a specific category name
    startDate: '',  // Start of date range filter
    endDate: '',    // End of date range filter
  });
  const [page, setPage] = useState(1);  // Current page number

  // ── MODAL STATE ─────────────────────────────────────────
  // Controls the create/edit modal dialog.
  const [modal, setModal] = useState(null);      // null (closed), 'create', or 'edit'
  const [editing, setEditing] = useState(null);   // The record being edited (null for create)
  const [form, setForm] = useState(EMPTY_FORM);   // Current form field values
  const [submitting, setSubmitting] = useState(false);  // Is the form being submitted?

  // ── DATA FETCHING ───────────────────────────────────────
  // useCallback creates a stable reference to the fetch function.
  // This prevents unnecessary re-fetches — the function only changes
  // when `filters` or `page` change.
  const fetchRecords = useCallback(
    () => recordsAPI.getAll({ ...filters, page, limit: 12 }),
    [filters, page]
  );

  // useFetch automatically calls fetchRecords and manages loading/error states.
  // `refetch` can be called manually after creating/updating/deleting a record.
  const { data, loading, refetch } = useFetch(fetchRecords, [filters, page]);

  // ── FORM INPUT HANDLER (curried function) ───────────────
  // Creates an onChange handler for each form field.
  // Example: handleFormFieldChange('amount') → updates form.amount
  //
  // This is a "curried" function (a function that returns another function).
  // The outer function takes the field name, and the inner function
  // receives the event from the input element.
  const handleFormFieldChange = (fieldName) => (event) =>
    setForm((previousForm) => ({ ...previousForm, [fieldName]: event.target.value }));

  // ── FILTER INPUT HANDLER (curried function) ─────────────
  // Similar to handleFormFieldChange, but for filter inputs.
  // Also resets to page 1 when filters change (so we don't end up
  // on page 5 of a filtered result that only has 2 pages).
  const handleFilterChange = (fieldName) => (event) => {
    setFilters((previousFilters) => ({ ...previousFilters, [fieldName]: event.target.value }));
    setPage(1);  // Reset to first page when filter changes
  };

  // ── MODAL OPEN/CLOSE HANDLERS ──────────────────────────

  // Open the "Create" modal with an empty form
  const openCreateModal = () => {
    setForm(EMPTY_FORM);
    setEditing(null);
    setModal('create');
  };

  // Open the "Edit" modal with the selected record's data pre-filled
  const openEditModal = (record) => {
    setForm({
      amount: record.amount,
      type: record.type,
      category: record.category,
      date: record.date.split('T')[0],  // Convert ISO date to "YYYY-MM-DD"
      note: record.note || '',
    });
    setEditing(record);
    setModal('edit');
  };

  // Close the modal and clear editing state
  const closeModal = () => {
    setModal(null);
    setEditing(null);
  };

  // ── FORM SUBMISSION (Create or Update) ──────────────────
  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      if (modal === 'create') {
        // Creating a new record: POST /api/records
        await recordsAPI.create(form);
        toast.success('Record created successfully');
      } else {
        // Updating an existing record: PUT /api/records/:id
        await recordsAPI.update(editing._id, form);
        toast.success('Record updated');
      }

      closeModal();
      refetch();  // Re-fetch the records table to show the changes
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save record');
    } finally {
      setSubmitting(false);
    }
  };

  // ── DELETE HANDLER ──────────────────────────────────────
  const handleDelete = async (recordId) => {
    // Show a browser confirmation dialog before deleting
    if (!window.confirm('Delete this record? This action cannot be undone.')) return;

    try {
      // DELETE /api/records/:id
      await recordsAPI.delete(recordId);
      toast.success('Record deleted');
      refetch();  // Re-fetch to update the table
    } catch {
      toast.error('Failed to delete record');
    }
  };

  // ── CLEAR ALL FILTERS ───────────────────────────────────
  const clearFilters = () => {
    setFilters({ type: '', category: '', startDate: '', endDate: '' });
    setPage(1);
  };

  // ── HELPER: FORMAT CURRENCY ─────────────────────────────
  // Converts a number to a dollar string: 1234.5 → "$1,234.50"
  const formatCurrency = (amount) =>
    `$${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  // ── EXTRACT DATA FROM useFetch ──────────────────────────
  // useFetch stores the full response body from the backend.
  // For paginated endpoints (sendPaginated), the shape is:
  //   { success, message, data: [array of records], pagination: {...} }
  // So data?.data gives us the records array, and data?.pagination gives pagination info.
  const records    = data?.data       || [];
  const pagination = data?.pagination;

  // Check if any filter is active (for showing the "Clear" button)
  const hasActiveFilters = Object.values(filters).some(Boolean);

  // ── RENDER ──────────────────────────────────────────────
  return (
    <Layout>
      {/* Page Header — Title + "New Record" button (admin only) */}
      <div className="page-header">
        <h1 className="page-title">Financial Records</h1>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openCreateModal}>
            + New Record
          </button>
        )}
      </div>

      {/* ── Filters Section ── */}
      <div className={`card ${styles.filters}`}>
        {/* Type Filter: All / Income / Expense */}
        <select value={filters.type} onChange={handleFilterChange('type')}>
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        {/* Category Filter */}
        <select value={filters.category} onChange={handleFilterChange('category')}>
          <option value="">All Categories</option>
          {CATEGORIES.map((categoryName) => (
            <option key={categoryName} value={categoryName}>{categoryName}</option>
          ))}
        </select>

        {/* Date Range Filter */}
        <div className={styles.dateGroup}>
          <input type="date" value={filters.startDate} onChange={handleFilterChange('startDate')} title="From date" />
          <span className={styles.dateSep}>→</span>
          <input type="date" value={filters.endDate} onChange={handleFilterChange('endDate')} title="To date" />
        </div>

        {/* Clear Filters button — only shown when filters are active */}
        {hasActiveFilters && (
          <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* ── Records Table ── */}
      <div className="card" style={{ marginTop: 16 }}>
        {loading ? (
          // Show spinner while data is loading
          <div className="page-center"><div className="spinner" /></div>
        ) : (
          <>
            {/* Total record count */}
            <div className={styles.tableInfo}>
              <span>{pagination?.total ?? 0} record{pagination?.total !== 1 ? 's' : ''}</span>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                    <th>Note</th>
                    <th>Added By</th>
                    {/* Only show Actions column for admins */}
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {/* Loop through each record and render a table row */}
                  {records.map((record) => (
                    <tr key={record._id}>
                      {/* Date column */}
                      <td style={{ color: 'var(--text2)', fontSize: 13, whiteSpace: 'nowrap' }}>
                        {format(new Date(record.date), 'MMM d, yyyy')}
                      </td>

                      {/* Type badge — green for income, red for expense */}
                      <td>
                        <span className={`badge ${record.type === 'income' ? 'badge-green' : 'badge-red'}`}>
                          {record.type}
                        </span>
                      </td>

                      {/* Category */}
                      <td>{record.category}</td>

                      {/* Amount — colored and prefixed with +/− */}
                      <td
                        style={{
                          fontWeight: 600,
                          textAlign: 'right',
                          fontFamily: 'Syne, sans-serif',
                          color: record.type === 'income' ? 'var(--green)' : 'var(--red)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {record.type === 'income' ? '+' : '−'}{formatCurrency(record.amount)}
                      </td>

                      {/* Note — truncated with ellipsis if too long */}
                      <td style={{ color: 'var(--text2)', fontSize: 13, maxWidth: 200 }}>
                        <span className={styles.noteCell}>{record.note || '—'}</span>
                      </td>

                      {/* Created By — the user who added this record */}
                      <td style={{ color: 'var(--text2)', fontSize: 13 }}>
                        {record.createdBy?.name || '—'}
                      </td>

                      {/* Actions column — Edit & Delete buttons (admin only) */}
                      {isAdmin && (
                        <td>
                          <div className={styles.actions}>
                            <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(record)}>
                              Edit
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(record._id)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}

                  {/* Empty state — when no records match the filters */}
                  {!records.length && (
                    <tr>
                      <td
                        colSpan={isAdmin ? 7 : 6}
                        style={{ textAlign: 'center', color: 'var(--text3)', padding: 48 }}
                      >
                        {hasActiveFilters ? 'No records match your filters.' : 'No records yet.'}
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

      {/* ── Create / Edit Modal ── */}
      {/* Only rendered when `modal` is 'create' or 'edit' (not null) */}
      {modal && (
        <Modal
          title={modal === 'create' ? 'New Financial Record' : 'Edit Record'}
          onClose={closeModal}
        >
          <form onSubmit={handleSubmit}>
            {/* Amount Field */}
            <div className="form-group">
              <label className="label">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={handleFormFieldChange('amount')}
                required
              />
            </div>

            {/* Type and Category — side by side in a grid */}
            <div className={styles.formRow}>
              <div className="form-group">
                <label className="label">Type</label>
                <select value={form.type} onChange={handleFormFieldChange('type')}>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>
              <div className="form-group">
                <label className="label">Category</label>
                <select value={form.category} onChange={handleFormFieldChange('category')}>
                  {CATEGORIES.map((categoryName) => (
                    <option key={categoryName} value={categoryName}>{categoryName}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date Field */}
            <div className="form-group">
              <label className="label">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={handleFormFieldChange('date')}
                required
              />
            </div>

            {/* Note Field (optional) */}
            <div className="form-group">
              <label className="label">Note <span style={{ color: 'var(--text3)', fontWeight: 400 }}>(optional)</span></label>
              <textarea
                rows={3}
                value={form.note}
                onChange={handleFormFieldChange('note')}
                placeholder="Description or reference..."
                maxLength={500}
              />
              {/* Character counter for the note */}
              <span className={styles.charCount}>{form.note.length}/500</span>
            </div>

            {/* Modal Footer — Cancel and Submit buttons */}
            <div className={styles.modalFooter}>
              <button type="button" className="btn btn-ghost" onClick={closeModal}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving…' : modal === 'create' ? 'Create Record' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
