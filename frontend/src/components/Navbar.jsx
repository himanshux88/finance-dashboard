/**
 * ============================================================
 * NAVBAR COMPONENT — Sidebar Navigation
 * ============================================================
 *
 * This sidebar navigation shows/hides menu items based on the
 * user's role. The role system works like this:
 *   - viewer   → Can only see the Dashboard
 *   - analyst  → Can see Dashboard + Records
 *   - admin    → Can see Dashboard + Records + Users
 *
 * It also shows the current user's name, role badge, and a
 * logout button at the bottom.
 *
 * React Router's NavLink component is used for navigation links.
 * NavLink is special because it knows if its link is currently
 * "active" (matches the current URL), so we can highlight it.
 * ============================================================
 */

import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Navbar.module.css';

// ── NAVIGATION MENU CONFIGURATION ────────────────────────
// Each item defines:
//   - to:    the URL path to navigate to
//   - label: the text shown in the sidebar
//   - icon:  a unicode character used as the icon
//   - roles: which user roles can see this menu item
const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '◈', roles: ['viewer', 'analyst', 'admin'] },
  { to: '/records',   label: 'Records',   icon: '≡', roles: ['viewer', 'analyst', 'admin'] },
  { to: '/users',     label: 'Users',     icon: '⊕', roles: ['admin'] },
];

export default function Navbar() {
  // Get the current user and logout function from AuthContext
  const { user, logout } = useAuth();

  // useNavigate gives us a function to programmatically change the URL
  const navigate = useNavigate();

  // When the user clicks "Sign out":
  // 1. Call logout() to clear the token and user state
  // 2. Navigate to the login page
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Filter the navigation items to only show the ones
  // that the current user's role is allowed to see.
  // For example, a "viewer" will only see the Dashboard link.
  const visibleItems = NAV_ITEMS.filter((navItem) =>
    navItem.roles.includes(user?.role)
  );

  // Map each role to a CSS class name for the colored badge
  // (e.g., admin gets a blue badge, analyst gets yellow, etc.)
  const roleColors = {
    admin: 'badge-blue',
    analyst: 'badge-yellow',
    viewer: 'badge-gray',
  };

  return (
    <aside className={styles.sidebar}>
      {/* ── App Logo ── */}
      <div className={styles.logo}>
        <span className={styles.logoIcon}>◆</span>
        <span className={styles.logoText}>FinanceIQ</span>
      </div>

      {/* ── Navigation Links ── */}
      <nav className={styles.nav}>
        {visibleItems.map((navItem) => (
          <NavLink
            key={navItem.to}
            to={navItem.to}
            // NavLink passes an object with `isActive` to className.
            // We use it to apply the "active" style when this link
            // matches the current URL.
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.navIcon}>{navItem.icon}</span>
            <span>{navItem.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* ── User Info & Logout (bottom of sidebar) ── */}
      <div className={styles.userSection}>
        <div className={styles.userInfo}>
          {/* Avatar: shows the first letter of the user's name */}
          <div className={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
          <div className={styles.userMeta}>
            <div className={styles.userName}>{user?.name}</div>
            {/* Role badge with a color based on the user's role */}
            <span className={`badge ${roleColors[user?.role]}`}>{user?.role}</span>
          </div>
        </div>
        <button className={`btn btn-ghost btn-sm ${styles.logoutBtn}`} onClick={handleLogout}>
          Sign out
        </button>
      </div>
    </aside>
  );
}
