import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, Eye, Edit, Trash2, User, Calendar, Phone, Stethoscope, Heart } from 'lucide-react';
import apiService from '../../services/api'; // Import API service
import DoctorFeatures from './DoctorFeatures'; // Import Doctor Features
import './PatientManagement.css'
import NurseFeatures from './NurseFeatures';

const PatientManagement = ({ currentUser }) => {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDoctorFeatures, setShowDoctorFeatures] = useState(false);
  const [showNurseFeatures, setShowNurseFeatures] = useState(false); // NEW: Doctor features modal
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    age: '',
    gender: '',
    phone: '',
    email: '',
    address: '',
    condition: '',
    status: 'Active',
    priority: 'Medium',
    doctor: '',
    admissionDate: '',
    notes: ''
  });
  const [formErrors, setFormErrors] = useState({});

  // Validation function
  const validateForm = () => {
    const errors = {};

    // Required fields
    if (!formData.firstName?.trim()) {
      errors.firstName = 'First name is required';
    } else if (formData.firstName.trim().length < 2) {
      errors.firstName = 'First name must be at least 2 characters';
    }

    if (!formData.lastName?.trim()) {
      errors.lastName = 'Last name is required';
    } else if (formData.lastName.trim().length < 2) {
      errors.lastName = 'Last name must be at least 2 characters';
    }

    if (!formData.age) {
      errors.age = 'Age is required';
    } else if (formData.age < 0 || formData.age > 150) {
      errors.age = 'Age must be between 0 and 150';
    }

    if (!formData.gender) {
      errors.gender = 'Gender is required';
    }

    // Email validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    // Phone validation
    if (formData.phone && !/^[\d\s\-\(\)\+]{10,}$/.test(formData.phone.replace(/\s/g, ''))) {
      errors.phone = 'Please enter a valid phone number (at least 10 digits)';
    }

    // Age validation for numeric input
    if (formData.age && isNaN(formData.age)) {
      errors.age = 'Age must be a number';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Load patients from backend
  useEffect(() => {
    loadPatients();
  }, []);

  // Filter patients when search/filter changes
  useEffect(() => {
    filterPatients();
  }, [searchTerm, statusFilter, priorityFilter, patients]);

  const loadPatients = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiService.getPatients();
      setPatients(response);
      setFilteredPatients(response);
    } catch (error) {
      setError('Failed to load patients: ' + error.message);
      console.error('Error loading patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterPatients = () => {
    let filtered = patients;

    if (searchTerm) {
      filtered = filtered.filter(patient =>
        patient.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.patientId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.condition?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(patient => patient.status === statusFilter);
    }

    if (priorityFilter !== 'all') {
      filtered = filtered.filter(patient => patient.priority === priorityFilter);
    }

    setFilteredPatients(filtered);
  };

  const handleAddPatient = () => {
    setModalMode('add');
    setFormData({
      firstName: '', lastName: '', age: '', gender: '', phone: '', email: '',
      address: '', condition: '', status: 'Active', priority: 'Medium',
      doctor: currentUser.name, admissionDate: '', notes: ''
    });
    setShowModal(true);
  };

  const handleEditPatient = (patient) => {
    setModalMode('edit');
    setSelectedPatient(patient);
    setFormData({
      firstName: patient.firstName || '',
      lastName: patient.lastName || '',
      age: patient.age || '',
      gender: patient.gender || '',
      phone: patient.phone || '',
      email: patient.email || '',
      address: patient.address || '',
      condition: patient.condition || '',
      status: patient.status || 'Active',
      priority: patient.priority || 'Medium',
      doctor: patient.doctor || '',
      admissionDate: patient.admissionDate || '',
      notes: patient.notes || ''
    });
    setShowModal(true);
  };

  const handleViewPatient = (patient) => {
    setModalMode('view');
    setSelectedPatient(patient);
    setFormData(patient);
    setShowModal(true);
  };

  // NEW: Handle doctor features
  const handleDoctorFeatures = (patient) => {
    setSelectedPatient(patient);
    setShowDoctorFeatures(true);
  };

  const handleNurseFeatures = (patient) => {
    setSelectedPatient(patient);
    setShowNurseFeatures(true);
  };

  const handleDeletePatient = async (patientId) => {
    if (window.confirm('Are you sure you want to delete this patient?')) {
      try {
        await apiService.deletePatient(patientId);
        await loadPatients(); // Reload patients after deletion
        setError('');
      } catch (error) {
        setError('Failed to delete patient: ' + error.message);
      }
    }
  };

  const handleSubmit = async () => {
    try {
      setError('');
      
      // Validate form
      if (!validateForm()) {
        setError('Please fix the errors below');
        return;
      }

      if (modalMode === 'add') {
        await apiService.createPatient(formData);
      } else if (modalMode === 'edit') {
        await apiService.updatePatient(selectedPatient._id, formData);
      }
      
      setShowModal(false);
      setFormErrors({}); // Clear errors on success
      await loadPatients(); // Reload patients after create/update
    } catch (error) {
      setError('Failed to save patient: ' + error.message);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error for this field when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Active': return 'status-badge status-active';
      case 'Discharged': return 'status-badge status-discharged';
      case 'Critical': return 'status-badge status-critical';
      default: return 'status-badge status-active';
    }
  };

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'High': return 'priority-badge priority-high';
      case 'Medium': return 'priority-badge priority-medium';
      case 'Low': return 'priority-badge priority-low';
      default: return 'priority-badge priority-medium';
    }
  };

  const canEdit = currentUser.role === 'Doctor' || currentUser.role === 'Administrator';
  const canDelete = currentUser.role === 'Administrator';
  const isDoctor = currentUser.role === 'Doctor';
  const isNurse = currentUser.role === 'Nurse'; // NEW: Check if user is doctor

  if (loading) {
    return (
      <div className="patient-management">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading patients...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-management">
      <div className="patient-header">
        <div>
          <h1 className="header-title">Patient Management</h1>
          <p className="header-subtitle">Manage patient records and medical information</p>
        </div>
        {canEdit && (
          <button onClick={handleAddPatient} className="add-patient-btn">
            <Plus />
            Add New Patient
          </button>
        )}
      </div>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={() => setError('')}>×</button>
        </div>
      )}

      <div className="search-filters">
        <div className="search-row">
          <div className="search-group">
            <label className="search-label">Search Patients</label>
            <input
              type="text"
              className="search-input"
              placeholder="Search by name, ID, or condition..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="search-group">
            <label className="search-label">Status</label>
            <select
              className="search-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="Active">Active</option>
              <option value="Discharged">Discharged</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
          <div className="search-group">
            <label className="search-label">Priority</label>
            <select
              className="search-select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="all">All Priority</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <button className="search-btn" onClick={loadPatients}>
            <Search />
            Refresh
          </button>
        </div>
      </div>

      <div className="patient-stats">
        <div className="stat-card">
          <h3 className="stat-number">{patients.length}</h3>
          <p className="stat-label">Total Patients</p>
          <p className="stat-change stat-increase">Real Database</p>
        </div>
        <div className="stat-card">
          <h3 className="stat-number">{patients.filter(p => p.status === 'Active').length}</h3>
          <p className="stat-label">Active Patients</p>
          <p className="stat-change stat-increase">Live Data</p>
        </div>
        <div className="stat-card">
          <h3 className="stat-number">{patients.filter(p => p.priority === 'High').length}</h3>
          <p className="stat-label">High Priority</p>
          <p className="stat-change stat-decrease">Backend API</p>
        </div>
        <div className="stat-card">
          <h3 className="stat-number">{patients.filter(p => p.status === 'Critical').length}</h3>
          <p className="stat-label">Critical Cases</p>
          <p className="stat-change stat-increase">MongoDB</p>
        </div>
      </div>

      <div className="patients-table">
        <div className="table-header">
          <h3 className="table-title">Patient Records</h3>
          <span className="table-count">({filteredPatients.length} patients)</span>
        </div>

        {filteredPatients.length === 0 ? (
          <div className="no-patients">
            <Users style={{ width: '48px', height: '48px', color: '#ccc', margin: '0 auto 15px' }} />
            <h3>No patients found</h3>
            <p>
              {patients.length === 0 
                ? 'No patients in database. Add your first patient!' 
                : 'Try adjusting your search criteria'
              }
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="patient-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Age/Gender</th>
                  <th>Contact</th>
                  <th>Condition</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Last Visit</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient._id || patient.id}>
                    <td>
                      <div className="patient-name">{patient.firstName} {patient.lastName}</div>
                      <div className="patient-id">ID: {patient.patientId || patient.id}</div>
                    </td>
                    <td>{patient.age} / {patient.gender}</td>
                    <td>
                      <div>{patient.phone}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>{patient.email}</div>
                    </td>
                    <td>{patient.condition}</td>
                    <td>
                      <span className={getStatusBadgeClass(patient.status)}>
                        {patient.status}
                      </span>
                    </td>
                    <td>
                      <span className={getPriorityBadgeClass(patient.priority)}>
                        {patient.priority}
                      </span>
                    </td>
                    <td>{patient.lastVisit}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => handleViewPatient(patient)}
                          className="action-btn view"
                          title="View Details"
                        >
                          <Eye />
                        </button>
                        {isDoctor && (
                          <button
                            onClick={() => handleDoctorFeatures(patient)}
                            className="action-btn doctor"
                            title="Medical Management"
                          >
                            <Stethoscope />
                          </button>
                        )}
                        {isNurse && (
                          <button
                            onClick={() => handleNurseFeatures(patient)}
                            className="action-btn nurse"
                            title="Patient Care"
                          >
                            <Heart />
                          </button>
                        )}
                        {canEdit && (
                          <button
                            onClick={() => handleEditPatient(patient)}
                            className="action-btn edit"
                            title="Edit Patient"
                          >
                            <Edit />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => handleDeletePatient(patient._id)}
                            className="action-btn delete"
                            title="Delete Patient"
                          >
                            <Trash2 />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="patient-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {modalMode === 'add' ? 'Add New Patient' : 
                 modalMode === 'edit' ? 'Edit Patient' : 'Patient Details'}
              </h3>
              <button onClick={() => setShowModal(false)} className="modal-close">
                ×
              </button>
            </div>

            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">First Name *</label>
                  <input
                    type="text"
                    className={`form-input ${formErrors.firstName ? 'form-input-error' : ''}`}
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    disabled={modalMode === 'view'}
                    required
                  />
                  {formErrors.firstName && <span className="error-text">{formErrors.firstName}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name *</label>
                  <input
                    type="text"
                    className={`form-input ${formErrors.lastName ? 'form-input-error' : ''}`}
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    disabled={modalMode === 'view'}
                    required
                  />
                  {formErrors.lastName && <span className="error-text">{formErrors.lastName}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Age *</label>
                  <input
                    type="number"
                    className={`form-input ${formErrors.age ? 'form-input-error' : ''}`}
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    disabled={modalMode === 'view'}
                    min="0"
                    max="150"
                    required
                  />
                  {formErrors.age && <span className="error-text">{formErrors.age}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Gender *</label>
                  <select
                    className={`form-select ${formErrors.gender ? 'form-input-error' : ''}`}
                    value={formData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    disabled={modalMode === 'view'}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {formErrors.gender && <span className="error-text">{formErrors.gender}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className={`form-input ${formErrors.phone ? 'form-input-error' : ''}`}
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    disabled={modalMode === 'view'}
                    placeholder="(555) 123-4567"
                  />
                  {formErrors.phone && <span className="error-text">{formErrors.phone}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className={`form-input ${formErrors.email ? 'form-input-error' : ''}`}
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    disabled={modalMode === 'view'}
                    placeholder="patient@email.com"
                  />
                  {formErrors.email && <span className="error-text">{formErrors.email}</span>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Address</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  disabled={modalMode === 'view'}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Condition</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.condition}
                    onChange={(e) => handleInputChange('condition', e.target.value)}
                    disabled={modalMode === 'view'}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Doctor</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.doctor}
                    onChange={(e) => handleInputChange('doctor', e.target.value)}
                    disabled={modalMode === 'view'}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    disabled={modalMode === 'view'}
                  >
                    <option value="Active">Active</option>
                    <option value="Discharged">Discharged</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select
                    className="form-select"
                    value={formData.priority}
                    onChange={(e) => handleInputChange('priority', e.target.value)}
                    disabled={modalMode === 'view'}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Admission Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.admissionDate}
                  onChange={(e) => handleInputChange('admissionDate', e.target.value)}
                  disabled={modalMode === 'view'}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea
                  className="form-textarea"
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder="Enter any additional notes..."
                  disabled={modalMode === 'view'}
                />
              </div>
            </div>

            <div className="modal-actions">
              <button onClick={() => setShowModal(false)} className="btn btn-secondary">
                {modalMode === 'view' ? 'Close' : 'Cancel'}
              </button>
              {modalMode !== 'view' && (
                <button onClick={handleSubmit} className="btn btn-primary">
                  {modalMode === 'add' ? 'Add Patient' : 'Save Changes'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Doctor Features Modal */}
      {showDoctorFeatures && selectedPatient && (
        <DoctorFeatures
          patient={selectedPatient}
          onClose={() => setShowDoctorFeatures(false)}
          onUpdate={() => loadPatients()}
        />
      )}

      {showNurseFeatures && selectedPatient && (
        <NurseFeatures
          patient={selectedPatient}
          currentUser={currentUser}
          onClose={() => setShowNurseFeatures(false)}
          onUpdate={() => loadPatients()}
        />
      )}
    </div>
  );
};

export default PatientManagement;