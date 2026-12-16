import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const initials = user?.name?.trim().charAt(0).toUpperCase() || 'U';

  return (
    <nav className="topbar">
      <NavLink className="brand" to="/dashboard">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M12 3 19 6v5c0 4.7-2.9 8-7 10-4.1-2-7-5.3-7-10V6l7-3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="brand-copy">Access control <small>Revocation console</small></span>
      </NavLink>

      <div className="nav-links">
        <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/dashboard">Overview</NavLink>
        {user?.role === 'ADMIN' && (
          <>
            <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/admin/users">Identities</NavLink>
            <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/admin/history">Audit log</NavLink>
          </>
        )}
      </div>

      <div className="nav-actions">
        <span className="avatar" aria-hidden="true">{initials}</span>
        <span className="user-identity">
          <strong>{user?.name}</strong>
          <span>{user?.role}</span>
        </span>
        <button className="button button-danger" onClick={logout}>Sign out</button>
      </div>
    </nav>
  );
}
