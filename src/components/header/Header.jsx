import './Header.css';
import React from 'react';
import { Shield, Menu, LogOut, Bell } from 'lucide-react';

const Header = ({ currentUser, onLogout, onMenuToggle }) => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          {currentUser && (
            <button 
              onClick={onMenuToggle}
              className="menu-button"
            >
              <Menu />
            </button>
          )}
          <div className="logo-section">
            <Shield className="logo-icon" />
            <div className="logo-text">
              <h1>SecureHealth Cloud</h1>
              <p>Healthcare Information System</p>
            </div>
          </div>
        </div>

        {currentUser ? (
          <div className="header-right">
            <Bell className="notification-icon" />
            <div className="user-info">
              <p>{currentUser.name}</p>
              <p>{currentUser.role}</p>
            </div>
            <button onClick={onLogout} className="logout-button">
              <LogOut />
              Logout
            </button>
          </div>
        ) : (
          <span className="login-status">Please Login</span>
        )}
      </div>
    </header>
  );
};

export default Header;