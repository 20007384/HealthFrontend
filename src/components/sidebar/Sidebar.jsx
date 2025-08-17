// Update your Sidebar.jsx file to include User Management

import './Sider.css';
import React from 'react';
import { User, Home, Users, Lock, BarChart3, UserCog } from 'lucide-react';

const Sidebar = ({ currentUser, currentView, sidebarOpen, onNavigate, onCloseSidebar }) => {
  // Check if user is admin
  const isAdmin = currentUser && (
    currentUser.role === 'Administrator' || 
    currentUser.originalRole === 'admin'
  );

  const navigationItems = [
    { name: 'Dashboard', icon: <Home />, view: 'dashboard' },
    { name: 'Patients', icon: <Users />, view: 'patients' },
    // Add User Management for admins only
    ...(isAdmin ? [
      { name: 'User Management', icon: <UserCog />, view: 'users' }
    ] : []),
    { name: 'Security', icon: <Lock />, view: 'security' },
    { name: 'Performance', icon: <BarChart3 />, view: 'performance' }
  ];

  const handleNavClick = (view) => {
    onNavigate(view);
    onCloseSidebar();
  };

  if (!currentUser) return null;

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`sidebar-overlay ${sidebarOpen ? 'show' : ''}`}
        onClick={onCloseSidebar}
      ></div>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* User Info Section */}
        <div className="sidebar-user-info">
          <div className="user-avatar">
            <User className="user-avatar-icon" />
          </div>
          <div className="user-details">
            <h3>{currentUser.name}</h3>
            <p>{currentUser.role}</p>
            <p className="user-id">ID: {currentUser.id}</p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="navigation">
          {navigationItems.map((item) => (
            <button
              key={item.view}
              onClick={() => handleNavClick(item.view)}
              className={`nav-button ${currentView === item.view ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-text">{item.name}</span>
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;