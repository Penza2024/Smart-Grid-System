import { useAuth } from '../context/AuthContext';
import '../styles/navigation.css';

type View = 'grid' | 'utility';

interface Props {
  currentView: View;
  onViewChange: (view: View) => void;
}

export function GridNavigation({ currentView, onViewChange }: Props) {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try { await logout(); } catch { /* ignore */ }
  };

  return (
    <nav className="app-navigation">
      <div className="nav-container">
        <div className="nav-brand">
          <div className="nav-logo">
            {/* ZESCO lightning bolt logo */}
            <svg viewBox="0 0 40 40" width="28" height="28" aria-label="ZESCO logo">
              <polygon
                points="24,3 10,23 20,23 16,37 30,17 20,17"
                fill="white"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="nav-title">
            <h1>ZESCO</h1>
            <p>Grid Management System</p>
          </div>
        </div>

        <nav className="nav-menu" aria-label="Main navigation">
          <button
            onClick={() => onViewChange('grid')}
            className={`nav-link ${currentView === 'grid' ? 'active' : ''}`}
            aria-current={currentView === 'grid' ? 'page' : undefined}
          >
            <svg className="nav-icon-svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
            </svg>
            <span>Grid Dashboard</span>
          </button>
          <button
            onClick={() => onViewChange('utility')}
            className={`nav-link ${currentView === 'utility' ? 'active' : ''}`}
            aria-current={currentView === 'utility' ? 'page' : undefined}
          >
            <svg className="nav-icon-svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
            </svg>
            <span>Utility Analytics</span>
          </button>
        </nav>

        <div className="nav-right">
          <div className="nav-status">
            <div className="status-indicator online" />
            <span className="status-text">System Online</span>
          </div>

          {user && (
            <div className="nav-user">
              <span className="nav-user-email">{user.email || user.name || 'Operator'}</span>
              <button onClick={handleLogout} className="nav-logout-btn">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
