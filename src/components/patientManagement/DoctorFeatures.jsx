import React, { useState, useEffect } from 'react';
import { Pill, FileText, Plus, Calendar, User, Stethoscope, Save, X, AlertCircle } from 'lucide-react';
import apiService from '../../services/api';

const DoctorFeatures = ({ patient, onClose, onUpdate }) => {
  const [activeTab, setActiveTab] = useState('prescriptions');
  const [prescriptions, setPrescriptions] = useState([]);
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAddPrescription, setShowAddPrescription] = useState(false);
  const [showAddHistory, setShowAddHistory] = useState(false);
  
  const [prescriptionForm, setPrescriptionForm] = useState({
    medication: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
    prescribedDate: new Date().toISOString().split('T')[0]
  });

  const [historyForm, setHistoryForm] = useState({
    condition: '',
    diagnosis: '',
    treatment: '',
    notes: '',
    dateRecorded: new Date().toISOString().split('T')[0],
    severity: 'Medium'
  });

  useEffect(() => {
    loadDoctorData();
  }, [patient]);

  const loadDoctorData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [prescriptionsData, historyData] = await Promise.all([
        apiService.getPatientPrescriptions(patient._id),
        apiService.getPatientMedicalHistory(patient._id)
      ]);
      
      setPrescriptions(prescriptionsData || []);
      setMedicalHistory(historyData || []);
    } catch (error) {
      setError('Failed to load medical data: ' + error.message);
      console.error('Error loading doctor data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPrescription = async () => {
    if (!prescriptionForm.medication || !prescriptionForm.dosage) {
      setError('Please fill in medication and dosage');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const prescriptionData = {
        ...prescriptionForm,
        patientId: patient._id,
        status: 'Active'
      };

      const newPrescription = await apiService.addPrescription(prescriptionData);
      setPrescriptions([newPrescription, ...prescriptions]);
      
      setPrescriptionForm({
        medication: '',
        dosage: '',
        frequency: '',
        duration: '',
        instructions: '',
        prescribedDate: new Date().toISOString().split('T')[0]
      });
      setShowAddPrescription(false);
      
      if (onUpdate) onUpdate();
    } catch (error) {
      setError('Failed to add prescription: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddHistory = async () => {
    if (!historyForm.condition || !historyForm.diagnosis) {
      setError('Please fill in condition and diagnosis');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const historyData = {
        ...historyForm,
        patientId: patient._id
      };

      const newHistory = await apiService.addMedicalHistory(historyData);
      setMedicalHistory([newHistory, ...medicalHistory]);
      
      // Reset form
      setHistoryForm({
        condition: '',
        diagnosis: '',
        treatment: '',
        notes: '',
        dateRecorded: new Date().toISOString().split('T')[0],
        severity: 'Medium'
      });
      setShowAddHistory(false);
      
      if (onUpdate) onUpdate();
    } catch (error) {
      setError('Failed to add medical history: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'High': return '#dc3545';
      case 'Medium': return '#ffc107';
      case 'Low': return '#28a745';
      default: return '#6c757d';
    }
  };

  return (
    <div className="doctor-features-overlay">
      <div className="doctor-features-modal">
        <div className="modal-header">
          <div className="patient-info">
            <User className="patient-icon" />
            <div>
              <h2>Medical Management</h2>
              <p>{patient.firstName} {patient.lastName} - ID: {patient.patientId || patient.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="close-btn">
            <X />
          </button>
        </div>

        {error && (
          <div className="error-banner">
            <AlertCircle />
            <span>{error}</span>
            <button onClick={() => setError('')}>×</button>
          </div>
        )}

        <div className="modal-tabs">
          <button 
            className={`tab-btn ${activeTab === 'prescriptions' ? 'active' : ''}`}
            onClick={() => setActiveTab('prescriptions')}
          >
            <Pill />
            Prescriptions ({prescriptions.length})
          </button>
          <button 
            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <FileText />
            Medical History ({medicalHistory.length})
          </button>
        </div>

        <div className="modal-content">
          {loading && (
            <div className="loading-indicator">
              <div className="spinner"></div>
              <p>Loading medical data...</p>
            </div>
          )}

          {/* Prescriptions Tab */}
          {activeTab === 'prescriptions' && !loading && (
            <div className="prescriptions-section">
              <div className="section-header">
                <h3>Current Prescriptions</h3>
                <button 
                  className="add-btn"
                  onClick={() => setShowAddPrescription(true)}
                >
                  <Plus />
                  Add Prescription
                </button>
              </div>

              {showAddPrescription && (
                <div className="add-form">
                  <h4>New Prescription</h4>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Medication *</label>
                      <input
                        type="text"
                        value={prescriptionForm.medication}
                        onChange={(e) => setPrescriptionForm({...prescriptionForm, medication: e.target.value})}
                        placeholder="e.g., Lisinopril"
                      />
                    </div>
                    <div className="form-group">
                      <label>Dosage *</label>
                      <input
                        type="text"
                        value={prescriptionForm.dosage}
                        onChange={(e) => setPrescriptionForm({...prescriptionForm, dosage: e.target.value})}
                        placeholder="e.g., 10mg"
                      />
                    </div>
                    <div className="form-group">
                      <label>Frequency</label>
                      <select
                        value={prescriptionForm.frequency}
                        onChange={(e) => setPrescriptionForm({...prescriptionForm, frequency: e.target.value})}
                      >
                        <option value="">Select frequency</option>
                        <option value="Once daily">Once daily</option>
                        <option value="Twice daily">Twice daily</option>
                        <option value="Three times daily">Three times daily</option>
                        <option value="Four times daily">Four times daily</option>
                        <option value="As needed">As needed</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Duration</label>
                      <input
                        type="text"
                        value={prescriptionForm.duration}
                        onChange={(e) => setPrescriptionForm({...prescriptionForm, duration: e.target.value})}
                        placeholder="e.g., 30 days"
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Instructions</label>
                    <textarea
                      value={prescriptionForm.instructions}
                      onChange={(e) => setPrescriptionForm({...prescriptionForm, instructions: e.target.value})}
                      placeholder="Special instructions for the patient..."
                      rows="3"
                    />
                  </div>
                  <div className="form-actions">
                    <button className="btn-secondary" onClick={() => setShowAddPrescription(false)}>
                      Cancel
                    </button>
                    <button className="btn-primary" onClick={handleAddPrescription}>
                      <Save />
                      Add Prescription
                    </button>
                  </div>
                </div>
              )}

              <div className="prescriptions-list">
                {prescriptions.length === 0 ? (
                  <div className="empty-state">
                    <Pill className="empty-icon" />
                    <p>No prescriptions recorded</p>
                    <small>Add the first prescription for this patient</small>
                  </div>
                ) : (
                  prescriptions.map((prescription) => (
                    <div key={prescription.id || prescription._id} className="prescription-card">
                      <div className="prescription-header">
                        <h4>{prescription.medication}</h4>
                        <span className={`status-badge ${prescription.status?.toLowerCase()}`}>
                          {prescription.status || 'Active'}
                        </span>
                      </div>
                      <div className="prescription-details">
                        <div className="detail-row">
                          <span className="label">Dosage:</span>
                          <span>{prescription.dosage}</span>
                        </div>
                        <div className="detail-row">
                          <span className="label">Frequency:</span>
                          <span>{prescription.frequency}</span>
                        </div>
                        <div className="detail-row">
                          <span className="label">Duration:</span>
                          <span>{prescription.duration}</span>
                        </div>
                        {prescription.instructions && (
                          <div className="detail-row">
                            <span className="label">Instructions:</span>
                            <span>{prescription.instructions}</span>
                          </div>
                        )}
                        <div className="detail-row">
                          <span className="label">Prescribed:</span>
                          <span>{prescription.prescribedDate}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Medical History Tab */}
          {activeTab === 'history' && !loading && (
            <div className="history-section">
              <div className="section-header">
                <h3>Medical History</h3>
                <button 
                  className="add-btn"
                  onClick={() => setShowAddHistory(true)}
                >
                  <Plus />
                  Add History
                </button>
              </div>

              {showAddHistory && (
                <div className="add-form">
                  <h4>New Medical History Entry</h4>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Condition *</label>
                      <input
                        type="text"
                        value={historyForm.condition}
                        onChange={(e) => setHistoryForm({...historyForm, condition: e.target.value})}
                        placeholder="e.g., Hypertension"
                      />
                    </div>
                    <div className="form-group">
                      <label>Severity</label>
                      <select
                        value={historyForm.severity}
                        onChange={(e) => setHistoryForm({...historyForm, severity: e.target.value})}
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Diagnosis *</label>
                    <input
                      type="text"
                      value={historyForm.diagnosis}
                      onChange={(e) => setHistoryForm({...historyForm, diagnosis: e.target.value})}
                      placeholder="Detailed diagnosis..."
                    />
                  </div>
                  <div className="form-group">
                    <label>Treatment</label>
                    <input
                      type="text"
                      value={historyForm.treatment}
                      onChange={(e) => setHistoryForm({...historyForm, treatment: e.target.value})}
                      placeholder="Treatment plan..."
                    />
                  </div>
                  <div className="form-group">
                    <label>Notes</label>
                    <textarea
                      value={historyForm.notes}
                      onChange={(e) => setHistoryForm({...historyForm, notes: e.target.value})}
                      placeholder="Additional medical notes..."
                      rows="3"
                    />
                  </div>
                  <div className="form-actions">
                    <button className="btn-secondary" onClick={() => setShowAddHistory(false)}>
                      Cancel
                    </button>
                    <button className="btn-primary" onClick={handleAddHistory}>
                      <Save />
                      Add History
                    </button>
                  </div>
                </div>
              )}

              <div className="history-list">
                {medicalHistory.length === 0 ? (
                  <div className="empty-state">
                    <FileText className="empty-icon" />
                    <p>No medical history recorded</p>
                    <small>Add the first medical history entry</small>
                  </div>
                ) : (
                  medicalHistory.map((history) => (
                    <div key={history.id || history._id} className="history-card">
                      <div className="history-header">
                        <h4>{history.condition}</h4>
                        <span 
                          className="severity-badge"
                          style={{ backgroundColor: getSeverityColor(history.severity) }}
                        >
                          {history.severity}
                        </span>
                      </div>
                      <div className="history-details">
                        <div className="detail-row">
                          <span className="label">Diagnosis:</span>
                          <span>{history.diagnosis}</span>
                        </div>
                        {history.treatment && (
                          <div className="detail-row">
                            <span className="label">Treatment:</span>
                            <span>{history.treatment}</span>
                          </div>
                        )}
                        {history.notes && (
                          <div className="detail-row">
                            <span className="label">Notes:</span>
                            <span>{history.notes}</span>
                          </div>
                        )}
                        <div className="detail-row">
                          <span className="label">Date:</span>
                          <span>{history.dateRecorded}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .doctor-features-overlay {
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

        .doctor-features-modal {
          background: white;
          border-radius: 12px;
          width: 90%;
          max-width: 900px;
          max-height: 90vh;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #e9ecef;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .patient-info {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .patient-icon {
          width: 40px;
          height: 40px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          padding: 8px;
        }

        .close-btn {
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          padding: 8px;
          border-radius: 50%;
          transition: background-color 0.2s;
        }

        .close-btn:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        .modal-tabs {
          display: flex;
          background: #f8f9fa;
          border-bottom: 1px solid #e9ecef;
        }

        .tab-btn {
          flex: 1;
          padding: 15px 20px;
          border: none;
          background: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
          transition: all 0.2s;
        }

        .tab-btn:hover {
          background: #e9ecef;
        }

        .tab-btn.active {
          background: white;
          color: #007bff;
          border-bottom: 2px solid #007bff;
        }

        .modal-content {
          padding: 20px;
          max-height: 60vh;
          overflow-y: auto;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .add-btn {
          background: #28a745;
          color: white;
          border: none;
          padding: 10px 15px;
          border-radius: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 14px;
          transition: background-color 0.2s;
        }

        .add-btn:hover {
          background: #1e7e34;
        }

        .add-form {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 20px;
          border: 1px solid #e9ecef;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 15px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .form-group label {
          font-weight: 500;
          color: #333;
          font-size: 14px;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #007bff;
        }

        .form-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
          margin-top: 15px;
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

        .empty-state {
          text-align: center;
          padding: 40px;
          color: #6c757d;
        }

        .empty-icon {
          width: 48px;
          height: 48px;
          margin: 0 auto 15px;
          opacity: 0.5;
        }

        .prescription-card,
        .history-card {
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          padding: 15px;
          margin-bottom: 15px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }

        .prescription-header,
        .history-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .prescription-header h4,
        .history-header h4 {
          margin: 0;
          color: #333;
        }

        .status-badge {
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
        }

        .status-badge.active {
          background: #d4edda;
          color: #155724;
        }

        .severity-badge {
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
          color: white;
        }

        .detail-row {
          display: flex;
          margin-bottom: 5px;
        }

        .detail-row .label {
          font-weight: 500;
          color: #666;
          min-width: 100px;
        }

        .loading-indicator {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 40px;
        }

        .spinner {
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

        @media (max-width: 768px) {
          .doctor-features-modal {
            width: 95%;
            margin: 10px;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .section-header {
            flex-direction: column;
            gap: 10px;
          }
        }
      `}</style>
    </div>
  );
};

export default DoctorFeatures;