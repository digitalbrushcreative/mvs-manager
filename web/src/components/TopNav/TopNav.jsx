import { NavLink, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Crest } from '../Crest/Crest';
import { Avatar } from '../../design-system';
import { useAuth } from '../../lib/auth';
import styles from './TopNav.module.css';

const ICONS = {
  trips: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M18 8c0 4.5-6 10-6 10S6 12.5 6 8a6 6 0 0 1 12 0Z" />
      <circle cx="12" cy="8" r="2" />
    </svg>
  ),
  clubs: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  staff: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <path d="M22 11h-6M19 8v6" />
    </svg>
  ),
};

const NAV_ITEMS = [
  { to: '/admin/trips', label: 'Trips', icon: ICONS.trips },
  { to: '/admin/clubs', label: 'Clubs', icon: ICONS.clubs },
  { to: '/admin/staff', label: 'Staff', icon: ICONS.staff },
];

export function TopNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className={styles.topnav}>
      <div className={styles.brand}>
        <Crest size="md" />
      </div>

      <div className={styles.primary}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => clsx(styles.item, isActive && styles.active)}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>

      <div className={styles.right}>
        <div className={styles.userChip}>
          <Avatar name={user?.name || user?.email || '?'} size="sm" />
          <span className={styles.userName}>{user?.name || user?.email || 'User'}</span>
        </div>
        <button
          type="button"
          className={styles.signOut}
          onClick={async () => {
            await logout();
            navigate('/auth/login');
          }}
        >
          Sign out
        </button>
      </div>
    </nav>
  );
}
