import React, { useState } from 'react';
import { UserPlus, User, Shield } from 'lucide-react';

const UserRegistration = ({ onBack }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: '',
    department: '',
    username: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const [newUser, setNewUser] = useState(null);

  const departments = [
    'Emergency Medicine',
    'Internal Medicine', 
    'Pediatrics',
    'Surgery',
    'Cardiology',
    'Administration'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName) newErrors.firstName = 'First name is required';
    if (!formData.lastName) newErrors.lastName = 'Last name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.role) newErrors.role = 'Role is required';
    if (!formData.department) newErrors.department = 'Department is required';
    if (!formData.username) newErrors.username = 'Username is required';
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    await new Promise(resolve => setTimeout(resolve, 1500));

    const employeeId = `EMP${Date.now().toString().slice(-6)}`;
    const userData = {
      ...formData,
      employeeId,
      createdDate: new Date().toLocaleDateString(),
      status: 'Active'
    };

    setNewUser(userData);
    setRegistrationComplete(true);
    setIsSubmitting(false);
  };

  const handleReset = () => {
    setFormData({
      firstName: '', lastName: '', email: '', phone: '',
      role: '', department: '', username: '', password: ''
    });
    setErrors({});
    setRegistrationComplete(false);
    setNewUser(null);
  };

  if (registrationComplete) {
    return (
      <div className="registration-container">
        <div className="success-message">
          <h3>User Registration Successful!</h3>
          <p>New healthcare staff member has been added to the system.</p>
        </div>

        <div className="user-summary">
          <h4 style={{ marginBottom: '15px', color: '#333' }}>User Details:</h4>
          <div className="summary-item">
            <span className="summary-label">Employee ID:</span>
            <span className="summary-value">{newUser.employeeId}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Name:</span>
            <span className="summary-value">{newUser.firstName} {newUser.lastName}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Email:</span>
            <span className="summary-value">{newUser.email}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Role:</span>
            <span className="summary-value">{newUser.role}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Department:</span>
            <span className="summary-value">{newUser.department}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Username:</span>
            <span className="summary-value">{newUser.username}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Status:</span>
            <span className="summary-value">{newUser.status}</span>
          </div>
        </div>

        <div className="form-actions">
          <button onClick={onBack} className="btn btn-secondary">
            Back to Admin Panel
          </button>
          <button onClick={handleReset} className="btn btn-primary">
            Register Another User
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="registration-container">
      <div className="registration-header">
        <UserPlus style={{ width: '50px', height: '50px', color: '#007bff', margin: '0 auto 15px' }} />
        <h2 className="registration-title">Register New User</h2>
        <p className="registration-subtitle">Add new healthcare staff member</p>
      </div>

      {Object.keys(errors).length > 0 && (
        <div className="error-message">
          Please correct the errors below
        </div>
      )}

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">
            First Name <span className="required">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            value={formData.firstName}
            onChange={(e) => handleInputChange('firstName', e.target.value)}
            placeholder="Enter first name"
          />
          {errors.firstName && <small style={{ color: '#dc3545' }}>{errors.firstName}</small>}
        </div>
        
        <div className="form-group">
          <label className="form-label">
            Last Name <span className="required">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            value={formData.lastName}
            onChange={(e) => handleInputChange('lastName', e.target.value)}
            placeholder="Enter last name"
          />
          {errors.lastName && <small style={{ color: '#dc3545' }}>{errors.lastName}</small>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">
            Email <span className="required">*</span>
          </label>
          <input
            type="email"
            className="form-input"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            placeholder="Enter email address"
          />
          {errors.email && <small style={{ color: '#dc3545' }}>{errors.email}</small>}
        </div>
        
        <div className="form-group">
          <label className="form-label">Phone Number</label>
          <input
            type="tel"
            className="form-input"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            placeholder="Enter phone number"
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">
          Select Role <span className="required">*</span>
        </label>
        <div className="role-selection">
          <button
            type="button"
            className={`role-button ${formData.role === 'Doctor' ? 'selected' : ''}`}
            onClick={() => handleInputChange('role', 'Doctor')}
          >
            <User style={{ color: '#007bff', margin: '0 auto' }} />
            <h4>Doctor</h4>
            <p>Full patient access</p>
          </button>
          
          <button
            type="button"
            className={`role-button ${formData.role === 'Nurse' ? 'selected' : ''}`}
            onClick={() => handleInputChange('role', 'Nurse')}
          >
            <User style={{ color: '#28a745', margin: '0 auto' }} />
            <h4>Nurse</h4>
            <p>Patient care access</p>
          </button>
          
          <button
            type="button"
            className={`role-button ${formData.role === 'Admin' ? 'selected' : ''}`}
            onClick={() => handleInputChange('role', 'Admin')}
          >
            <Shield style={{ color: '#6f42c1', margin: '0 auto' }} />
            <h4>Admin</h4>
            <p>System management</p>
          </button>
        </div>
        {errors.role && <small style={{ color: '#dc3545' }}>{errors.role}</small>}
      </div>

      <div className="form-group">
        <label className="form-label">
          Department <span className="required">*</span>
        </label>
        <select
          className="form-select"
          value={formData.department}
          onChange={(e) => handleInputChange('department', e.target.value)}
        >
          <option value="">Select Department</option>
          {departments.map(dept => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
        {errors.department && <small style={{ color: '#dc3545' }}>{errors.department}</small>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">
            Username <span className="required">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            value={formData.username}
            onChange={(e) => handleInputChange('username', e.target.value)}
            placeholder="Enter username"
          />
          {errors.username && <small style={{ color: '#dc3545' }}>{errors.username}</small>}
        </div>
        
        <div className="form-group">
          <label className="form-label">
            Password <span className="required">*</span>
          </label>
          <input
            type="password"
            className="form-input"
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            placeholder="Enter password (min 6 chars)"
          />
          {errors.password && <small style={{ color: '#dc3545' }}>{errors.password}</small>}
        </div>
      </div>

      <div className="form-actions">
        <button onClick={onBack} className="btn btn-secondary">
          Cancel
        </button>
        <button 
          onClick={handleSubmit} 
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating User...' : 'Register User'}
        </button>
      </div>
    </div>
  );
};

export default UserRegistration;