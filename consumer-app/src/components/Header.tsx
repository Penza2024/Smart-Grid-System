import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Zap } from 'lucide-react';
import '../styles/components.css';

interface HeaderProps {
  deviceName: string;
  onNotificationsClick: () => void;
}

export function Header({ deviceName, onNotificationsClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <div className="logo">
          <Zap size={24} />
          <span>Smart Grid</span>
        </div>
        <div className="device-info">
          <h2>{deviceName}</h2>
          <p>Meter: {user?.meter_number}</p>
        </div>
      </div>

      <div className="header-right">
        <button className="header-button" onClick={onNotificationsClick}>
          <Bell size={20} />
        </button>

        <div className="user-menu">
          <span className="user-name">{user?.name}</span>
          <button className="header-button logout-btn" onClick={handleLogout}>
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
