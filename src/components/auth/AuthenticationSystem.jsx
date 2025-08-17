// AuthenticationSystem.jsx - SIMPLE REAL MFA VERSION
// Only update the handleMFASubmit function and add one state

import React, { useState, useEffect } from 'react';
import { Shield, User, Lock, Eye, EyeOff, CheckCircle, AlertTriangle } from 'lucide-react';
import apiService from '../../services/api';
import './AuthenticationSystem.css';

const AuthenticationSystem = ({ onLogin }) => {
  const [authStep, setAuthStep] = useState('role');
  const [selectedRole, setSelectedRole] = useState('');
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [mfaCode, setMfaCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState('');
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [sessionToken, setSessionToken] = useState('');
  const [tempToken, setTempToken] = useState(''); // NEW: for MFA flow

  const roles = {
    doctor: { name: 'Doctor', id: 'DOC001', fullName: 'Dr. Sarah Johnson' },
    nurse: { name: 'Nurse', id: 'NUR001', fullName: 'Nurse Mike Chen' },
    admin: { name: 'Administrator', id: 'ADM001', fullName: 'Admin Lisa Wang' }
  };

  useEffect(() => {
    if (credentials.password) {
      checkPasswordStrength(credentials.password);
    }
  }, [credentials.password]);

  const checkPasswordStrength = (password) => {
    if (password.length < 6) {
      setPasswordStrength('weak');
    } else if (password.length < 10 || !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      setPasswordStrength('medium');
    } else {
      setPasswordStrength('strong');
    }
  };

  const handleRoleSelection = (role) => {
    setSelectedRole(role);
    setAuthStep('credentials');
    setErrorMessage('');
    setCredentials({ ...credentials, username: role });
  };

  const handleCredentialsSubmit = async () => {
    if (!credentials.username || !credentials.password) {
      setErrorMessage('Please enter both username and password');
      return;
    }

    if (passwordStrength === 'weak') {
      setErrorMessage('Password is too weak. Please use a stronger password.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await apiService.login({
        username: credentials.username,
        password: credentials.password
      });

      if (response.mfaRequired) {
        // MFA required - store temp token and proceed to MFA step
        setTempToken(response.tempToken);
        setAuthStep('mfa');
      } else {
        // No MFA required - login complete
        setSessionToken(response.token);
        setAuthStep('success');
        setTimeout(() => {
          onLogin(selectedRole, {
            token: response.token,
            role: selectedRole,
            name: roles[selectedRole].fullName
          });
        }, 2000);
      }
      setIsLoading(false);

    } catch (error) {
      setLoginAttempts(prev => prev + 1);
      setErrorMessage(error.message || 'Invalid username or password');
      setIsLoading(false);
      
      if (loginAttempts >= 2) {
        setErrorMessage('Too many failed attempts. Please try again later.');
        setTimeout(() => {
          setLoginAttempts(0);
          setErrorMessage('');
        }, 10000);
      }
    }
  };

  // UPDATED: Real MFA verification
  const handleMFASubmit = async () => {
    if (mfaCode.length !== 6) {
      setErrorMessage('Please enter a valid 6-character code');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      // Call real MFA verification API
      const response = await apiService.verifyMFA(credentials.username, mfaCode, tempToken);
      
      setSessionToken(response.token);
      setAuthStep('success');
      setIsLoading(false);

      setTimeout(() => {
        onLogin(selectedRole, {
          token: response.token,
          role: selectedRole,
          name: response.user.fullName
        });
      }, 2000);

    } catch (error) {
      setErrorMessage(error.message || 'Invalid MFA code');
      setIsLoading(false);
    }
  };

  const handleBackStep = () => {
    if (authStep === 'credentials') {
      setAuthStep('role');
      setCredentials({ username: '', password: '' });
    } else if (authStep === 'mfa') {
      setAuthStep('credentials');
      setMfaCode('');
    }
    setErrorMessage('');
  };

  const getStepStatus = (step) => {
    const steps = ['role', 'credentials', 'mfa', 'success'];
    const currentIndex = steps.indexOf(authStep);
    const stepIndex = steps.indexOf(step);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return 'inactive';
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">
            <Shield style={{ color: 'white', width: '35px', height: '35px' }} />
          </div>
          <h2 className="auth-title">Secure Authentication</h2>

        </div>

        <div className="auth-step-indicator">
          <div className={`step-dot ${getStepStatus('role')}`}></div>
          <div className={`step-dot ${getStepStatus('credentials')}`}></div>
          <div className={`step-dot ${getStepStatus('mfa')}`}></div>
          <div className={`step-dot ${getStepStatus('success')}`}></div>
        </div>

        {loginAttempts > 0 && loginAttempts < 3 && (
          <div className="login-attempts">
            Failed attempts: {loginAttempts}/3
          </div>
        )}

        {errorMessage && (
          <div className="error-message">
            {errorMessage}
          </div>
        )}

        {authStep === 'role' && (
          <div>
            <h3 style={{ marginBottom: '20px', textAlign: 'center', color: '#2c3e50' }}>
              Select Your Role
            </h3>
            <div className="role-selection">
              <button
                onClick={() => handleRoleSelection('doctor')}
                className="role-button doctor"
              >
                <User />
                <span>Doctor</span>
              </button>
              <button
                onClick={() => handleRoleSelection('nurse')}
                className="role-button nurse"
              >
                <User />
                <span>Nurse</span>
              </button>
              <button
                onClick={() => handleRoleSelection('admin')}
                className="role-button admin"
              >
                <User />
                <span>Administrator</span>
              </button>
            </div>
            
          </div>
        )}

        {authStep === 'credentials' && (
          <div className="auth-form">
            <h3 style={{ marginBottom: '20px', textAlign: 'center', color: '#2c3e50' }}>
              Login as {roles[selectedRole].name}
            </h3>
            
            <div className="form-group">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="form-input"
                value={credentials.username}
                onChange={(e) => setCredentials({...credentials, username: e.target.value})}
                placeholder={`Enter ${selectedRole} username`}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input ${passwordStrength === 'weak' ? 'error' : passwordStrength === 'strong' ? 'success' : ''}`}
                  value={credentials.password}
                  onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '15px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {credentials.password && (
                <div className={`password-strength ${passwordStrength}`}>
                  Password strength: {passwordStrength.toUpperCase()}
                </div>
              )}
            </div>

            <button
              onClick={handleCredentialsSubmit}
              disabled={isLoading || loginAttempts >= 3}
              className="auth-button primary"
            >
              {isLoading ? 'Verifying...' : 'Continue to MFA'}
            </button>

            <button onClick={handleBackStep} className="auth-button secondary">
              Back to Role Selection
            </button>
          </div>
        )}

        {authStep === 'mfa' && (
          <div>
            <div className="mfa-section">
              <h3 style={{ marginBottom: '15px', color: '#2c3e50' }}>
                Two-Factor Authentication
              </h3>
              <p style={{ marginBottom: '20px', color: '#7f8c8d', fontSize: '14px' }}>
                Enter code from Google Authenticator or backup code
              </p>
              
              <input
                type="text"
                className="mfa-code-input"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.toUpperCase().slice(0, 6))}
                placeholder="TEST01"
                maxLength="6"
              />
              
              {/* <div style={{ fontSize: '12px', color: '#95a5a6', marginTop: '10px' }}>
                <strong>For Demo - Use backup codes:</strong>
                <br />TEST01, TEST02, TEST03, TEST04, TEST05
              </div> */}
            </div>

            <button
              onClick={handleMFASubmit}
              disabled={isLoading || mfaCode.length !== 6}
              className="auth-button primary"
            >
              {isLoading ? 'Verifying...' : 'Verify & Login'}
            </button>

            <button onClick={handleBackStep} className="auth-button secondary">
              Back to Credentials
            </button>
          </div>
        )}

        {authStep === 'success' && (
          <div style={{ textAlign: 'center' }}>
            <CheckCircle style={{ width: '60px', height: '60px', color: '#27ae60', margin: '20px auto' }} />
            <h3 style={{ color: '#27ae60', marginBottom: '15px' }}>
              Authentication Successful!
            </h3>
            <p style={{ color: '#7f8c8d', marginBottom: '20px' }}>
              Welcome, {roles[selectedRole].fullName}
            </p>
            
            {sessionToken && (
              <div className="session-info">
                <strong> JWT Token with MFA:</strong>
                <div style={{ 
                  wordBreak: 'break-all', 
                  fontSize: '11px', 
                  marginTop: '8px',
                  fontFamily: 'monospace' 
                }}>
                  {sessionToken.substring(0, 50)}...
                </div>
                <p style={{ marginTop: '8px', fontSize: '12px' }}>
                  MFA Verified  | Session expires in 24 hours
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthenticationSystem;