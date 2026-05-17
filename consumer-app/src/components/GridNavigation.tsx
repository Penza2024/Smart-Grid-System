import { useAuth } from '../context/AuthContext';
import '../styles/navigation.css';

export function GridNavigation() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try { await logout(); } catch { /* ignore */ }
  };

  return (
    <nav className="app-navigation">
      <div className="nav-container">
        <div className="nav-brand">
          <div className="nav-logo">
            <img src="/zesco-logo.png" alt="ZESCO" style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: 6 }} />
          </div>
          <div className="nav-title">
            <h1>ZESCO</h1>
            <p>Grid Management System</p>
          </div>
        </div>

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
