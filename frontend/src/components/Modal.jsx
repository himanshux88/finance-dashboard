/**
 * ============================================================
 * MODAL COMPONENT — Reusable Popup Dialog
 * ============================================================
 *
 * A modal (also called a dialog or popup) displays content on
 * top of the rest of the page. The background is dimmed with a
 * semi-transparent overlay (backdrop).
 *
 * This modal supports two ways to close it:
 *   1. Pressing the Escape key on the keyboard
 *   2. Clicking the dark backdrop area (outside the white box)
 *   3. Clicking the ✕ close button
 *
 * Usage:
 *   <Modal title="Edit Record" onClose={() => setShowModal(false)}>
 *     <p>Your form or content goes here</p>
 *   </Modal>
 *
 * Props:
 *   - title    : Text shown in the modal header
 *   - onClose  : Function called when the modal should close
 *   - children : The content rendered inside the modal body
 * ============================================================
 */

import { useEffect } from 'react';
import styles from './Modal.module.css';

export default function Modal({ title, onClose, children }) {
  // ── ESCAPE KEY HANDLER ────────────────────────────────────
  // This useEffect adds a keyboard listener when the modal opens
  // and removes it when the modal closes (cleanup function).
  useEffect(() => {
    const handleKeyDown = (event) => {
      // If the user presses the Escape key, close the modal
      if (event.key === 'Escape') {
        onClose();
      }
    };

    // Add the listener to the global `window` object
    window.addEventListener('keydown', handleKeyDown);

    // Cleanup: remove the listener when the modal unmounts.
    // This prevents memory leaks and stale event handlers.
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // ── BACKDROP CLICK HANDLER ────────────────────────────────
  // We want clicking the dark overlay to close the modal,
  // BUT clicking inside the modal box should NOT close it.
  //
  // How: We check if the click target (what was clicked) is the
  // same as the currentTarget (the overlay div itself).
  // - Clicking the overlay: target === currentTarget → close
  // - Clicking inside the modal: target is a child element → don't close
  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    // Overlay: the dark semi-transparent background behind the modal
    <div className={styles.overlay} onClick={handleBackdropClick} role="dialog" aria-modal="true">
      {/* Modal box: the actual white content area */}
      <div className={styles.modal}>
        {/* Header: title + close button */}
        <div className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
          <button className={styles.close} onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        {/* Body: the content passed as children */}
        <div className={styles.body}>{children}</div>
      </div>
    </div>
  );
}
