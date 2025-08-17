// MainApplication.jsx - UPDATED WITH USER MANAGEMENT

import React, { useState } from 'react';
import './MainApp.css';
import Header from '../components/header/Header';
import Sidebar from '../components/sidebar/Sidebar';
import DashboardPage from '../components/dashboard/Dashboard';
import AuthenticationSystem from '../components/auth/AuthenticationSystem';
import UserRegistration from '../components/userRegistration/UserRegistration';
import PatientManagement from '../components/patientManagement/PatientManagement';
import AdminUserManagement from '../components/admin/AdminManagement'; // NEW IMPORT
import apiService from '../services/api';

const MainApplicationFramework = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('login');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const users = {
    doctor: { name: 'Dr. Sarah Johnson', role: 'Doctor', id: 'DOC001' },
    nurse: { name: 'Nurse Mike Chen', role: 'Nurse', id: 'NUR001' },
    admin: { name: 'Admin Lisa Wang', role: 'Administrator', id: 'ADM001' }
  };

  const handleLogin = (userType, userData = null) => {
    if (userData) {
      console.log('Login successful with token:', userData.token);
      
      apiService.setToken(userData.token);
      
      setCurrentUser({
        name: userData.name,
        role: userData.role === 'doctor' ? 'Doctor' : 
              userData.role === 'nurse' ? 'Nurse' : 'Administrator',
        id: userData.role.toUpperCase() + '001',
        token: userData.token,
        // Add the original role for API calls
        originalRole: userData.role
      });
    } else {
      const user = users[userType];
      setCurrentUser({
        ...user,
        originalRole: userType // Add original role for compatibility
      });
    }
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    apiService.removeToken();
    setCurrentUser(null);
    setCurrentView('login');
    setSidebarOpen(false);
  };

  const handleNavigation = (view) => {
    setCurrentView(view);
  };

  const handleMenuToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleCloseSidebar = () => {
    setSidebarOpen(false);
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
  };

  // Function to check if user has admin access
  const isAdmin = () => {
    return currentUser && (
      currentUser.role === 'Administrator' || 
      currentUser.originalRole === 'admin'
    );
  };

  return (
    <div className="app-container">
      <Header 
        currentUser={currentUser}
        onLogout={handleLogout}
        onMenuToggle={handleMenuToggle}
      />

      <div className="app-body">
        <Sidebar 
          currentUser={currentUser}
          currentView={currentView}
          sidebarOpen={sidebarOpen}
          onNavigate={handleNavigation}
          onCloseSidebar={handleCloseSidebar}
        />

        <main className={`main-content ${currentUser ? 'with-sidebar' : ''}`}>
          <div className="content-area">
            {currentView === 'login' && (
              <AuthenticationSystem onLogin={handleLogin} />
            )}
            
            {currentView === 'dashboard' && currentUser && (
              <DashboardPage user={currentUser} />
            )}
            
            {currentView === 'patients' && currentUser && (
              <PatientManagement currentUser={currentUser} />
            )}
            
            {/* NEW: User Management - Admin Only */}
            {currentView === 'users' && currentUser && (
              isAdmin() ? (
                <AdminUserManagement />
              ) : (
                <AccessDenied requiredRole="Administrator" />
              )
            )}
            
            {currentView === 'register' && currentUser && (
              <UserRegistration onBack={handleBackToDashboard} />
            )}
            
            {/* Handle other views */}
            {currentView !== 'login' && 
             currentView !== 'dashboard' && 
             currentView !== 'patients' && 
             currentView !== 'register' && 
             currentView !== 'users' && (
              <ComponentPlaceholder view={currentView} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

// NEW: Access Denied Component
const AccessDenied = ({ requiredRole }) => {
  return (
    <div className="access-denied">
      <div className="access-denied-content">
        <div className="access-denied-icon">🚫</div>
        <h2>Access Denied</h2>
        <p>You need {requiredRole} privileges to access this feature.</p>
        <p>Please contact your system administrator if you believe this is an error.</p>
      </div>
      
      <style jsx>{`
        .access-denied {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 60vh;
          padding: 20px;
        }
        
        .access-denied-content {
          text-align: center;
          background: white;
          padding: 40px;
          border-radius: 8px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          max-width: 400px;
        }
        
        .access-denied-icon {
          font-size: 48px;
          margin-bottom: 20px;
        }
        
        .access-denied-content h2 {
          color: #dc3545;
          margin-bottom: 15px;
        }
        
        .access-denied-content p {
          color: #666;
          margin-bottom: 10px;
          line-height: 1.5;
        }
      `}</style>
    </div>
  );
};

const ComponentPlaceholder = ({ view }) => {
  return (
    <div className="component-placeholder">
      <h2>{view.charAt(0).toUpperCase() + view.slice(1)} Component</h2>
      <p>This component will be created next according to the methodology.</p>
      <div style={{ 
        backgroundColor: '#e7f3ff', 
        padding: '15px', 
        borderRadius: '4px', 
        border: '1px solid #b3d9ff',
        marginTop: '20px'
      }}>
        <p style={{ margin: '0', color: '#0066cc' }}>
          Ready for {view} component development
        </p>
      </div>
    </div>
  );
};

export default MainApplicationFramework;