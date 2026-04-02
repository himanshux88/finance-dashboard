/**
 * ============================================================
 * DASHBOARD PAGE — Overview & Analytics
 * ============================================================
 *
 * The main dashboard page that all logged-in users can see.
 * It fetches analytics data from the backend and displays:
 *
 *   1. Stat Cards — Total income, total expenses, net balance
 *   2. Bar Chart  — Monthly income vs. expense trends (last 12 months)
 *   3. Pie Chart  — Spending breakdown by category
 *   4. Table      — Recent transactions
 *
 * Data is fetched from these backend endpoints:
 *   - GET /api/analytics/summary    → Income, expenses, net balance
 *   - GET /api/analytics/categories → Spending per category
 *   - GET /api/analytics/monthly    → Monthly trends
 *   - GET /api/analytics/recent     → Latest transactions
 *
 * Charts are rendered using the Recharts library:
 * https://recharts.org/en-US/
 * ============================================================
 */

import { useEffect, useState } from 'react';
import { analyticsAPI } from '../api/modules';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import styles from './Dashboard.module.css';

// ── CONSTANTS ─────────────────────────────────────────────

// Short month names for chart labels (index 0 = January)
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Colors used for each slice in the pie chart
const PIE_COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#f43f5e', '#06b6d4', '#8b5cf6', '#ec4899', '#14b8a6'];

// ── CUSTOM TOOLTIP COMPONENT ──────────────────────────────
// This is a custom tooltip that appears when hovering over
// bars in the bar chart. Recharts lets you customize tooltips
// by passing a React component.
const CustomTooltip = ({ active, payload, label }) => {
  // `active` — is the tooltip currently visible?
  // `payload` — array of data points being hovered
  // `label` — the x-axis label (e.g., "Jan 24")
  if (!active || !payload?.length) return null;

  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipLabel}>{label}</p>
      {payload.map((dataPoint) => (
        <p key={dataPoint.dataKey} style={{ color: dataPoint.fill }}>
          {dataPoint.dataKey === 'income' ? 'Income' : 'Expense'}: ${dataPoint.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// DASHBOARD COMPONENT
// ══════════════════════════════════════════════════════════
export default function Dashboard() {
  // ── STATE ─────────────────────────────────────────────────
  // Each piece of dashboard data gets its own state variable.
  const [summary, setSummary] = useState(null);         // { totalIncome, totalExpenses, netBalance }
  const [categories, setCategories] = useState([]);      // Array of category breakdowns
  const [monthly, setMonthly] = useState([]);            // Array of monthly trend data (for bar chart)
  const [recent, setRecent] = useState([]);              // Array of recent transactions
  const [loading, setLoading] = useState(true);          // Are we still fetching data?

  // ── DATA FETCHING ─────────────────────────────────────────
  // This useEffect runs once when the component mounts.
  // It fetches all 4 analytics endpoints in parallel using Promise.all.
  //
  // Promise.all takes an array of promises and waits for ALL of them
  // to complete. This is faster than fetching them one-by-one because
  // the requests happen simultaneously.
  useEffect(() => {
    Promise.all([
      analyticsAPI.getSummary(),       // Fetch total income/expenses/balance
      analyticsAPI.getCategories(),    // Fetch category breakdown
      analyticsAPI.getMonthly(),       // Fetch monthly trends
      analyticsAPI.getRecent(8),       // Fetch 8 most recent transactions
    ])
      .then(([summaryResponse, categoriesResponse, monthlyResponse, recentResponse]) => {
        // All 4 API calls succeeded! Extract the data from each response.

        // Summary data: { totalIncome, totalExpenses, netBalance }
        setSummary(summaryResponse.data.data);

        // Categories data: array of { _id: "Food", categoryTotal: 1234.56 }
        setCategories(categoriesResponse.data.data.categories || []);

        // Monthly data needs to be transformed for Recharts.
        // The backend returns: { trends: [{ year, month, entries: [{type, total}] }] }
        // We need to convert it to: [{ name: "Jan 24", income: 5000, expense: 3000 }]
        const monthlyTrends = (monthlyResponse.data.data.trends || []).map((trendItem) => {
          // Create a chart-friendly object with month label and default values
          const chartPoint = {
            name: `${MONTH_NAMES[trendItem.month - 1]} ${String(trendItem.year).slice(2)}`,
            income: 0,
            expense: 0,
          };

          // Fill in the actual income/expense values from the entries array
          (trendItem.entries || []).forEach((entry) => {
            chartPoint[entry.type] = entry.total;
          });

          return chartPoint;
        });
        setMonthly(monthlyTrends);

        // Recent transactions: array of transaction objects
        setRecent(recentResponse.data.data.transactions || []);
      })
      .catch(() => {
        // If any API call fails, show a generic error toast
        toast.error('Failed to load dashboard data');
      })
      .finally(() => {
        // Done loading (whether success or failure)
        setLoading(false);
      });
  }, []); // Empty dependency array = run only once on mount

  // ── HELPER: FORMAT CURRENCY ─────────────────────────────
  // Converts a number to a formatted dollar string.
  // Example: 12345.6 → "$12,345.60"
  const formatCurrency = (amount) =>
    `$${Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  // ── LOADING STATE ───────────────────────────────────────
  // While data is being fetched, show a centered spinner
  if (loading) {
    return (
      <Layout>
        <div className="page-center"><div className="spinner" /></div>
      </Layout>
    );
  }

  // ── PREPARE PIE CHART DATA ──────────────────────────────
  // Take the top 8 categories and format them for Recharts' Pie component.
  // Each item needs a `name` (category name) and `value` (total amount).
  const pieData = categories.slice(0, 8).map((category) => ({
    name: category._id,
    value: parseFloat(category.categoryTotal.toFixed(2)),
  }));

  // ── RENDER ──────────────────────────────────────────────
  return (
    <Layout>
      {/* Page Header — title + current date */}
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <span style={{ fontSize: 13, color: 'var(--text3)' }}>
          {format(new Date(), 'EEEE, MMMM d yyyy')}
        </span>
      </div>

      {/* ── KPI Stat Cards ── */}
      {/* Display the 3 key financial metrics in a grid */}
      <div className={styles.statsGrid}>
        <StatCard label="Total Income"   value={summary?.totalIncome}   color="green" />
        <StatCard label="Total Expenses" value={summary?.totalExpenses} color="red" />
        <StatCard
          label="Net Balance"
          value={summary?.netBalance}
          color={summary?.netBalance >= 0 ? 'accent' : 'red'}
          sub={summary?.netBalance >= 0 ? 'Positive cashflow ↑' : 'Negative cashflow ↓'}
        />
      </div>

      {/* ── Charts Section ── */}
      {/* Two charts side by side: bar chart (wider) + pie chart */}
      <div className={styles.chartsGrid}>

        {/* Monthly Bar Chart — Income vs Expenses over time */}
        <div className="card">
          <h3 className={styles.chartTitle}>Monthly Trends — Last 12 Months</h3>
          {monthly.length > 0 ? (
            <>
              {/* ResponsiveContainer makes the chart resize with its parent */}
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={monthly} barSize={9} barGap={3} barCategoryGap="30%">
                  {/* X-Axis: month labels (e.g., "Jan 24", "Feb 24") */}
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#555b6e', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  {/* Y-Axis: dollar amounts formatted as "$5k", "$10k", etc. */}
                  <YAxis
                    tick={{ fill: '#555b6e', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                  />
                  {/* Custom tooltip on hover */}
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                  {/* Green bars for income */}
                  <Bar dataKey="income"  fill="#22c55e" radius={[4, 4, 0, 0]} />
                  {/* Red bars for expenses */}
                  <Bar dataKey="expense" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              {/* Chart legend below */}
              <div className={styles.legendRow}>
                <span style={{ color: 'var(--green)' }}>● Income</span>
                <span style={{ color: 'var(--red)' }}>● Expenses</span>
              </div>
            </>
          ) : (
            <div className={styles.emptyChart}>No monthly data yet</div>
          )}
        </div>

        {/* Category Pie Chart — Spending breakdown */}
        <div className="card">
          <h3 className={styles.chartTitle}>Spending by Category</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {/* Each pie slice gets a different color from PIE_COLORS */}
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`$${value.toLocaleString()}`, 'Total']}
                  contentStyle={{
                    background: 'var(--bg3)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    fontSize: 13,
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 12, color: 'var(--text2)', paddingTop: 8 }}
                  iconType="circle"
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.emptyChart}>No category data yet</div>
          )}
        </div>
      </div>

      {/* ── Recent Transactions Table ── */}
      <div className="card" style={{ marginTop: 24 }}>
        <h3 className={styles.chartTitle}>Recent Transactions</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Type</th>
                <th>Note</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {/* Loop through each recent transaction and render a table row */}
              {recent.map((transaction) => (
                <tr key={transaction._id}>
                  {/* Date column — formatted as "Jan 15, 2024" */}
                  <td style={{ color: 'var(--text2)', fontSize: 13 }}>
                    {format(new Date(transaction.date), 'MMM d, yyyy')}
                  </td>

                  {/* Category column */}
                  <td>{transaction.category}</td>

                  {/* Type column — green badge for income, red for expense */}
                  <td>
                    <span className={`badge ${transaction.type === 'income' ? 'badge-green' : 'badge-red'}`}>
                      {transaction.type}
                    </span>
                  </td>

                  {/* Note column — shows dash if no note */}
                  <td style={{ color: 'var(--text2)', fontSize: 13, maxWidth: 200 }}>
                    {transaction.note || '—'}
                  </td>

                  {/* Amount column — green with "+" for income, red with "−" for expense */}
                  <td
                    style={{
                      fontWeight: 600,
                      textAlign: 'right',
                      color: transaction.type === 'income' ? 'var(--green)' : 'var(--red)',
                      fontFamily: 'Syne, sans-serif',
                    }}
                  >
                    {transaction.type === 'income' ? '+' : '−'}{formatCurrency(transaction.amount)}
                  </td>
                </tr>
              ))}

              {/* Empty state — shown when there are no transactions */}
              {!recent.length && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text3)', padding: 40 }}>
                    No transactions yet. Add records to see them here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
