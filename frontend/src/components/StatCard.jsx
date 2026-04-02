/**
 * ============================================================
 * STAT CARD COMPONENT — KPI Metric Display
 * ============================================================
 *
 * Displays a single key metric in a card format, used on the
 * Dashboard page to show total income, expenses, and net balance.
 *
 * Features:
 *   - Formats numbers as US dollar currency (e.g., $12,345.67)
 *   - Shows an optional subtitle text below the value
 *   - Color-coded left border (green, red, or accent purple)
 *
 * Props:
 *   - label : Card heading text (e.g., "Total Income")
 *   - value : Numeric value to display (formatted as currency)
 *   - sub   : (optional) Subtitle text (e.g., "Positive cashflow ↑")
 *   - color : (optional) Color variant: 'green' | 'red' | 'accent' | 'default'
 *
 * Usage:
 *   <StatCard label="Total Income" value={50000} color="green" />
 *   <StatCard label="Net Balance" value={12000} color="accent" sub="Positive cashflow ↑" />
 * ============================================================
 */

import styles from './StatCard.module.css';

export default function StatCard({ label, value, sub, color = 'default' }) {
  // Format the value as a US dollar currency string.
  // - If `value` is a number, format it: 12345.6 → "$12,345.60"
  // - If `value` is not a number (undefined/null), show a dash: "—"
  const formattedValue =
    typeof value === 'number'
      ? `$${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
      : value ?? '—';

  return (
    // The `card` class comes from index.css (global styles).
    // The `styles[color]` adds a color-specific class (e.g., styles.green)
    // which applies a colored left border and value text color.
    <div className={`card ${styles.card} ${styles[color] || ''}`}>
      {/* Small uppercase label at the top */}
      <div className={styles.label}>{label}</div>

      {/* Large currency value */}
      <div className={styles.value}>{formattedValue}</div>

      {/* Optional subtitle text (only renders if `sub` prop is provided) */}
      {sub && <div className={styles.sub}>{sub}</div>}
    </div>
  );
}
