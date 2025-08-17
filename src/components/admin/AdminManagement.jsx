import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit, Trash2, Save, X, UserCheck, UserX, Shield, AlertCircle } from 'lucide-react';
import apiService from '../../services/api';

const AdminUserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  
  const [userForm, setUserForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'nurse',
    fullName: '',
    employeeId: '',
    isActive: true
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const usersData = await apiService.getAllUsers();
      setUsers(usersData || []);
    } catch (error) {
      setError('Failed to load users: ' + error.message);
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async () => {
    if (!userForm.username || !userForm.email || !userForm.password || !userForm.fullName) {
      setError('Please fill in all required fields');
      return;
    }

    if (userForm.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const userData = {
        ...userForm,
        employeeId: userForm.employeeId || generateEmployeeId(userForm.role)
      };

      const newUser = await apiService.createUser(userData);
      setUsers([newUser, ...users]);
      
      setUserForm({
        username: '',
        email: '',
        password: '',
        role: 'nurse',
        fullName: '',
        employeeId: '',
        isActive: true
      });
      setShowAddUser(false);
    } catch (error) {
      setError('Failed to create user: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setUserForm({
      username: user.username,
      email: user.email,
      password: '',
      role: user.role,
      fullName: user.fullName,
      employeeId: user.employeeId,
      isActive: user.isActive !== false
    });
  };

  const handleUpdateUser = async () => {
    if (!userForm.username || !userForm.email || !userForm.fullName) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const updateData = {
        username: userForm.username,
        email: userForm.email,
        role: userForm.role,
        fullName: userForm.fullName,
        employeeId: userForm.employeeId,
        isActive: userForm.isActive
      };

      if (userForm.password) {
        if (userForm.password.length < 6) {
          setError('Password must be at least 6 characters');
          return;
        }
        updateData.password = userForm.password;
      }

      const updatedUser = await apiService.updateUser(editingUser._id, updateData);
      setUsers(users.map(u => u._id === editingUser._id ? updatedUser : u));
      
      setEditingUser(null);
      setUserForm({
        username: '',
        email: '',
        password: '',
        role: 'nurse',
        fullName: '',
        employeeId: '',
        isActive: true
      });
    } catch (error) {
      setError('Failed to update user: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (window.confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
      try {
        setLoading(true);
        setError('');
        await apiService.deleteUser(userId);
        setUsers(users.filter(u => u._id !== userId));
      } catch (error) {
        setError('Failed to delete user: ' + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      setError('');
      const newStatus = !currentStatus;
      await apiService.updateUser(userId, { isActive: newStatus });
      setUsers(users.map(u => u._id === userId ? { ...u, isActive: newStatus } : u));
    } catch (error) {
      setError('Failed to update user status: ' + error.message);
    }
  };

  const generateEmployeeId = (role) => {
    const prefix = role.substring(0, 3).toUpperCase();
    const number = String(users.length + 1).padStart(3, '0');
    return `${prefix}${number}`;
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'doctor': return 'role-badge role-doctor';
      case 'nurse': return 'role-badge role-nurse';
      case 'admin': return 'role-badge role-admin';
      default: return 'role-badge role-default';
    }
  };

  const cancelForm = () => {
    setShowAddUser(false);
    setEditingUser(null);
    setUserForm({
      username: '',
      email: '',
      password: '',
      role: 'nurse',
      fullName: '',
      employeeId: '',
      isActive: true
    });
    setError('');
  };

  if (loading && users.length === 0) {
    return (
      <div className="user-management">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-management">
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Manage doctors, nurses, and administrative staff</p>
        </div>
        <button 
          className="add-user-btn"
          onClick={() => setShowAddUser(true)}
        >
          <Plus />
          Add New User
        </button>
      </div>

      {error && (
        <div className="error-banner">
          <AlertCircle />
          <span>{error}</span>
          <button onClick={() => setError('')}>×</button>
        </div>
      )}

      <div className="users-overview">
        <div className="overview-card">
          <h3>Total Staff</h3>
          <div className="overview-number">{users.length}</div>
        </div>
        <div className="overview-card">
          <h3>Doctors</h3>
          <div className="overview-number">{users.filter(u => u.role === 'doctor').length}</div>
        </div>
        <div className="overview-card">
          <h3>Nurses</h3>
          <div className="overview-number">{users.filter(u => u.role === 'nurse').length}</div>
        </div>
        <div className="overview-card">
          <h3>Admins</h3>
          <div className="overview-number">{users.filter(u => u.role === 'admin').length}</div>
        </div>
      </div>

      {(showAddUser || editingUser) && (
        <div className="user-form-modal">
          <div className="form-content">
            <div className="form-header">
              <h3>{editingUser ? 'Edit User' : 'Add New User'}</h3>
              <button onClick={cancelForm} className="close-btn">
                <X />
              </button>
            </div>

            <div className="form-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    value={userForm.fullName}
                    onChange={(e) => setUserForm({...userForm, fullName: e.target.value})}
                    placeholder="Dr. John Smith"
                  />
                </div>
                <div className="form-group">
                  <label>Role *</label>
                  <select
                    value={userForm.role}
                    onChange={(e) => setUserForm({...userForm, role: e.target.value})}
                  >
                    <option value="doctor">Doctor</option>
                    <option value="nurse">Nurse</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Username *</label>
                  <input
                    type="text"
                    value={userForm.username}
                    onChange={(e) => setUserForm({...userForm, username: e.target.value})}
                    placeholder="john.smith"
                  />
                </div>
                <div className="form-group">
                  <label>Employee ID</label>
                  <input
                    type="text"
                    value={userForm.employeeId}
                    onChange={(e) => setUserForm({...userForm, employeeId: e.target.value})}
                    placeholder="DOC001"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                  placeholder="john.smith@hospital.com"
                />
              </div>

              <div className="form-group">
                <label>Password {editingUser ? '(leave blank to keep current)' : '*'}</label>
                <input
                  type="password"
                  value={userForm.password}
                  onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                  placeholder={editingUser ? "Enter new password" : "Minimum 6 characters"}
                />
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={userForm.isActive}
                    onChange={(e) => setUserForm({...userForm, isActive: e.target.checked})}
                  />
                  Active User
                </label>
              </div>
            </div>

            <div className="form-actions">
              <button onClick={cancelForm} className="btn-secondary">
                Cancel
              </button>
              <button 
                onClick={editingUser ? handleUpdateUser : handleAddUser}
                className="btn-primary"
                disabled={loading}
              >
                <Save />
                {editingUser ? 'Update User' : 'Create User'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="users-table">
        <div className="table-header">
          <h3>Staff Directory</h3>
          <span className="user-count">({users.length} users)</span>
        </div>

        {users.length === 0 ? (
          <div className="no-users">
            <Users style={{ width: '48px', height: '48px', color: '#ccc', margin: '0 auto 15px' }} />
            <h3>No users found</h3>
            <p>Add your first staff member to get started</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="users-table-content">
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Role</th>
                  <th>Contact</th>
                  <th>Employee ID</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="user-info">
                        <div className="user-name">{user.fullName}</div>
                        <div className="username">@{user.username}</div>
                      </div>
                    </td>
                    <td>
                      <span className={getRoleBadgeClass(user.role)}>
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    </td>
                    <td>
                      <div className="contact-info">
                        <div>{user.email}</div>
                      </div>
                    </td>
                    <td>{user.employeeId || 'N/A'}</td>
                    <td>
                      <button
                        onClick={() => handleToggleUserStatus(user._id, user.isActive)}
                        className={`status-toggle ${user.isActive !== false ? 'active' : 'inactive'}`}
                      >
                        {user.isActive !== false ? (
                          <>
                            <UserCheck />
                            Active
                          </>
                        ) : (
                          <>
                            <UserX />
                            Inactive
                          </>
                        )}
                      </button>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="action-btn edit"
                          title="Edit User"
                        >
                          <Edit />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user._id, user.fullName)}
                          className="action-btn delete"
                          title="Delete User"
                        >
                          <Trash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style jsx>{`
        .user-management {
          padding: 20px;
          background-color: #f8f9fa;
          min-height: calc(100vh - 64px);
          width: 100%;
          box-sizing: border-box;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .page-title {
          margin: 0;
          color: #333;
          font-size: 24px;
        }

        .page-subtitle {
          margin: 5px 0 0 0;
          color: #666;
          font-size: 14px;
        }

        .add-user-btn {
          background-color: #007bff;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 4px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
        }

        .add-user-btn:hover {
          background-color: #0056b3;
        }

        .users-overview {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 20px;
        }

        .overview-card {
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          text-align: center;
        }

        .overview-number {
          font-size: 32px;
          font-weight: bold;
          color: #007bff;
          margin-top: 10px;
        }

        .user-form-modal {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 2000;
        }

        .form-content {
          background: white;
          border-radius: 8px;
          width: 90%;
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        }

        .form-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #e9ecef;
          background-color: #f8f9fa;
        }

        .close-btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: 5px;
          border-radius: 4px;
        }

        .form-body {
          padding: 20px;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          margin-bottom: 15px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          margin-bottom: 15px;
        }

        .form-group label {
          margin-bottom: 5px;
          color: #333;
          font-weight: 500;
          font-size: 14px;
        }

        .form-group input,
        .form-group select {
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
        }

        .form-group input:focus,
        .form-group select:focus {
          outline: none;
          border-color: #007bff;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }

        .form-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
          padding: 15px 20px;
          border-top: 1px solid #e9ecef;
          background-color: #f8f9fa;
        }

        .btn-primary {
          background: #007bff;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 4px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .btn-secondary {
          background: #6c757d;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 4px;
          cursor: pointer;
        }

        .users-table {
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          overflow: hidden;
        }

        .table-header {
          padding: 15px 20px;
          border-bottom: 1px solid #ddd;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        .users-table-content {
          width: 100%;
          border-collapse: collapse;
        }

        .users-table-content th {
          background-color: #f8f9fa;
          padding: 12px 15px;
          text-align: left;
          font-weight: 600;
          color: #333;
          font-size: 14px;
          border-bottom: 1px solid #ddd;
        }

        .users-table-content td {
          padding: 12px 15px;
          border-bottom: 1px solid #f0f0f0;
          font-size: 14px;
        }

        .users-table-content tr:hover {
          background-color: #f8f9fa;
        }

        .user-info {
          display: flex;
          flex-direction: column;
        }

        .user-name {
          font-weight: 600;
          color: #333;
        }

        .username {
          color: #666;
          font-size: 12px;
        }

        .role-badge {
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
          text-align: center;
        }

        .role-doctor {
          background-color: #e7f3ff;
          color: #0066cc;
        }

        .role-nurse {
          background-color: #e8f5e8;
          color: #1e7e34;
        }

        .role-admin {
          background-color: #f3e7ff;
          color: #6f42c1;
        }

        .status-toggle {
          background: none;
          border: 1px solid;
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .status-toggle.active {
          border-color: #28a745;
          color: #28a745;
        }

        .status-toggle.inactive {
          border-color: #dc3545;
          color: #dc3545;
        }

        .action-buttons {
          display: flex;
          gap: 5px;
        }

        .action-btn {
          background: none;
          border: none;
          padding: 4px;
          border-radius: 3px;
          cursor: pointer;
          color: #666;
        }

        .action-btn:hover {
          background-color: #e9ecef;
        }

        .action-btn.edit {
          color: #28a745;
        }

        .action-btn.delete {
          color: #dc3545;
        }

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 60px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #f3f3f3;
          border-top: 3px solid #007bff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 15px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .error-banner {
          background: #f8d7da;
          color: #721c24;
          padding: 10px 15px;
          margin-bottom: 15px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .error-banner button {
          background: none;
          border: none;
          color: #721c24;
          cursor: pointer;
          margin-left: auto;
        }

        .no-users {
          text-align: center;
          padding: 40px;
          color: #666;
        }

        @media (max-width: 768px) {
          .page-header {
            flex-direction: column;
            gap: 15px;
            align-items: stretch;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .users-overview {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default AdminUserManagement;