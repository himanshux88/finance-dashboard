/**
 * ============================================================
 * LAYOUT COMPONENT
 * ============================================================
 *
 * This is a "layout" component — it defines the common structure
 * that wraps every authenticated page (Dashboard, Records, Users).
 *
 * Structure:
 *   ┌──────────┬────────────────────────────┐
 *   │          │                            │
 *   │  Navbar  │     Page Content           │
 *   │ (sidebar)│     (children prop)        │
 *   │          │                            │
 *   └──────────┴────────────────────────────┘
 *
 * The `children` prop is whatever content the parent component
 * passes between <Layout> and </Layout> tags.
 *
 * Usage:
 *   <Layout>
 *     <h1>Dashboard</h1>
 *     <p>Your content goes here</p>
 *   </Layout>
 * ============================================================
 */

import Navbar from './Navbar';
import styles from './Layout.module.css';

export default function Layout({ children }) {
  return (
    <div className={styles.layout}>
      {/* Sidebar navigation (always visible on authenticated pages) */}
      <Navbar />

      {/* Main content area (takes up remaining space next to sidebar) */}
      <main className={styles.main}>
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
