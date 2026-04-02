/**
 * ============================================================
 * PAGINATION COMPONENT
 * ============================================================
 *
 * Shows "← Prev | Page X of Y | Next →" navigation controls.
 * This component is used on pages that display data in pages
 * (e.g., Records and Users tables).
 *
 * If there is only one page (or no pages), this component
 * renders nothing (returns null).
 *
 * Props:
 *   - page       : The current page number (e.g., 1, 2, 3)
 *   - totalPages : Total number of pages available
 *   - onPage     : Callback function called with the new page number
 *                   when the user clicks Prev or Next
 *
 * Usage:
 *   <Pagination page={currentPage} totalPages={10} onPage={setCurrentPage} />
 * ============================================================
 */

import styles from './Pagination.module.css';

export default function Pagination({ page, totalPages, onPage }) {
  // If there are 0 or 1 pages, no pagination is needed — render nothing.
  if (!totalPages || totalPages <= 1) return null;

  return (
    <div className={styles.wrap}>
      {/* Previous Page button — disabled when already on page 1 */}
      <button
        className="btn btn-ghost btn-sm"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        ← Prev
      </button>

      {/* Current page info: "Page 2 of 5" */}
      <span className={styles.info}>
        Page {page} of {totalPages}
      </span>

      {/* Next Page button — disabled when already on the last page */}
      <button
        className="btn btn-ghost btn-sm"
        disabled={page >= totalPages}
        onClick={() => onPage(page + 1)}
      >
        Next →
      </button>
    </div>
  );
}
