import React, { useState, useEffect } from 'react';
import { Heart, Thermometer, Activity, FileText, Plus, Save, X, Clock, User, TrendingUp, AlertCircle } from 'lucide-react';
import apiService from '../../services/api';

const NurseFeatures = ({ patient, currentUser, onClose, onUpdate }) => {
  const [activeTab, setActiveTab] = useState('vitals');
  const [vitals, setVitals] = useState([]);
  const [nursingNotes, setNursingNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAddVitals, setShowAddVitals] = useState(false);
  const [showAddNote, setShowAddNote] = useState(false);
  
  const [vitalsForm, setVitalsForm] = useState({
    bloodPressureSystolic: '',
    bloodPressureDiastolic: '',
    heartRate: '',
    temperature: '',
    respiratoryRate: '',
    oxygenSaturation: '',
    weight: '',
    height: '',
    painLevel: '',
    notes: '',
    recordedDate: new Date().toISOString().split('T')[0],
    recordedTime: new Date().toTimeString().slice(0, 5)
  });

  const [noteForm, setNoteForm] = useState({
    category: 'General Care',
    observation: '',
    intervention: '',
    response: '',
    plan: '',
    priority: 'Normal',
    noteDate: new Date().toISOString().split('T')[0],
    noteTime: new Date().toTimeString().slice(0, 5)
  });

  useEffect(() => {
    loadNurseData();
  }, [patient]);

  const loadNurseData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [vitalsData, notesData] = await Promise.all([
        apiService.getPatientVitals(patient._id),
        apiService.getPatientNursingNotes(patient._id)
      ]);
      
      setVitals(vitalsData || []);
      setNursingNotes(notesData || []);
    } catch (error) {
      setError('Failed to load nursing data: ' + error.message);
      console.error('Error loading nurse data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddVitals = async () => {
    if (!vitalsForm.bloodPressureSystolic || !vitalsForm.bloodPressureDiastolic || !vitalsForm.heartRate) {
      setError('Please enter at least blood pressure and heart rate');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const vitalsData = {
        ...vitalsForm,
        patientId: patient._id,
        recordedBy: currentUser.name
      };

      const newVitals = await apiService.addPatientVitals(vitalsData);
      setVitals([newVitals, ...vitals]);
      
      setVitalsForm({
        bloodPressureSystolic: '',
        bloodPressureDiastolic: '',
        heartRate: '',
        temperature: '',
        respiratoryRate: '',
        oxygenSaturation: '',
        weight: '',
        height: '',
        painLevel: '',
        notes: '',
        recordedDate: new Date().toISOString().split('T')[0],
        recordedTime: new Date().toTimeString().slice(0, 5)
      });
      setShowAddVitals(false);
      
      if (onUpdate) onUpdate();
    } catch (error) {
      setError('Failed to add vitals: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!noteForm.observation) {
      setError('Please enter observation details');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const noteData = {
        ...noteForm,
        patientId: patient._id,
        nurseName: currentUser.name
      };

      const newNote = await apiService.addNursingNote(noteData);
      setNursingNotes([newNote, ...nursingNotes]);
      
      setNoteForm({
        category: 'General Care',
        observation: '',
        intervention: '',
        response: '',
        plan: '',
        priority: 'Normal',
        noteDate: new Date().toISOString().split('T')[0],
        noteTime: new Date().toTimeString().slice(0, 5)
      });
      setShowAddNote(false);
      
      if (onUpdate) onUpdate();
    } catch (error) {
      setError('Failed to add nursing note: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getVitalStatus = (type, value) => {
    const ranges = {
      systolic: { low: 90, high: 140 },
      diastolic: { low: 60, high: 90 },
      heartRate: { low: 60, high: 100 },
      temperature: { low: 36.1, high: 37.2 },
      oxygenSaturation: { low: 95, high: 100 }
    };
    
    const range = ranges[type];
    if (!range || !value) return 'normal';
    
    const numValue = parseFloat(value);
    if (numValue < range.low) return 'low';
    if (numValue > range.high) return 'high';
    return 'normal';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return '#dc3545';
      case 'Medium': return '#ffc107';
      case 'Normal': return '#28a745';
      default: return '#6c757d';
    }
  };

  return (
    <div className="nurse-features-overlay">
      <div className="nurse-features-modal">
        <div className="modal-header">
          <div className="patient-info">
            <Heart className="patient-icon" />
            <div>
              <h2>Patient Care Management</h2>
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
            className={`tab-btn ${activeTab === 'vitals' ? 'active' : ''}`}
            onClick={() => setActiveTab('vitals')}
          >
            <Activity />
            Vital Signs ({vitals.length})
          </button>
          <button 
            className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
            onClick={() => setActiveTab('notes')}
          >
            <FileText />
            Nursing Notes ({nursingNotes.length})
          </button>
        </div>

        <div className="modal-content">
          {loading && (
            <div className="loading-indicator">
              <div className="spinner"></div>
              <p>Loading patient care data...</p>
            </div>
          )}

          {activeTab === 'vitals' && !loading && (
            <div className="vitals-section">
              <div className="section-header">
                <h3>Vital Signs</h3>
                <button 
                  className="add-btn"
                  onClick={() => setShowAddVitals(true)}
                >
                  <Plus />
                  Record Vitals
                </button>
              </div>

              {showAddVitals && (
                <div className="add-form">
                  <h4>Record New Vital Signs</h4>
                  <div className="vitals-grid">
                    <div className="vital-group">
                      <label>Blood Pressure *</label>
                      <div className="bp-inputs">
                        <input
                          type="number"
                          placeholder="Systolic"
                          value={vitalsForm.bloodPressureSystolic}
                          onChange={(e) => setVitalsForm({...vitalsForm, bloodPressureSystolic: e.target.value})}
                        />
                        <span>/</span>
                        <input
                          type="number"
                          placeholder="Diastolic"
                          value={vitalsForm.bloodPressureDiastolic}
                          onChange={(e) => setVitalsForm({...vitalsForm, bloodPressureDiastolic: e.target.value})}
                        />
                        <span>mmHg</span>
                      </div>
                    </div>
                    <div className="vital-group">
                      <label>Heart Rate *</label>
                      <div className="input-with-unit">
                        <input
                          type="number"
                          value={vitalsForm.heartRate}
                          onChange={(e) => setVitalsForm({...vitalsForm, heartRate: e.target.value})}
                          placeholder="72"
                        />
                        <span>bpm</span>
                      </div>
                    </div>
                    <div className="vital-group">
                      <label>Temperature</label>
                      <div className="input-with-unit">
                        <input
                          type="number"
                          step="0.1"
                          value={vitalsForm.temperature}
                          onChange={(e) => setVitalsForm({...vitalsForm, temperature: e.target.value})}
                          placeholder="36.5"
                        />
                        <span>°C</span>
                      </div>
                    </div>
                    <div className="vital-group">
                      <label>Respiratory Rate</label>
                      <div className="input-with-unit">
                        <input
                          type="number"
                          value={vitalsForm.respiratoryRate}
                          onChange={(e) => setVitalsForm({...vitalsForm, respiratoryRate: e.target.value})}
                          placeholder="16"
                        />
                        <span>breaths/min</span>
                      </div>
                    </div>
                    <div className="vital-group">
                      <label>Oxygen Saturation</label>
                      <div className="input-with-unit">
                        <input
                          type="number"
                          value={vitalsForm.oxygenSaturation}
                          onChange={(e) => setVitalsForm({...vitalsForm, oxygenSaturation: e.target.value})}
                          placeholder="98"
                        />
                        <span>%</span>
                      </div>
                    </div>
                    <div className="vital-group">
                      <label>Pain Level (0-10)</label>
                      <select
                        value={vitalsForm.painLevel}
                        onChange={(e) => setVitalsForm({...vitalsForm, painLevel: e.target.value})}
                      >
                        <option value="">Select pain level</option>
                        {[0,1,2,3,4,5,6,7,8,9,10].map(level => (
                          <option key={level} value={level}>{level} - {level === 0 ? 'No pain' : level <= 3 ? 'Mild' : level <= 6 ? 'Moderate' : 'Severe'}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Additional Notes</label>
                    <textarea
                      value={vitalsForm.notes}
                      onChange={(e) => setVitalsForm({...vitalsForm, notes: e.target.value})}
                      placeholder="Any additional observations..."
                      rows="3"
                    />
                  </div>
                  <div className="form-actions">
                    <button className="btn-secondary" onClick={() => setShowAddVitals(false)}>
                      Cancel
                    </button>
                    <button className="btn-primary" onClick={handleAddVitals}>
                      <Save />
                      Record Vitals
                    </button>
                  </div>
                </div>
              )}

              <div className="vitals-list">
                {vitals.length === 0 ? (
                  <div className="empty-state">
                    <Activity className="empty-icon" />
                    <p>No vital signs recorded</p>
                    <small>Record the first vital signs for this patient</small>
                  </div>
                ) : (
                  vitals.map((vital) => (
                    <div key={vital.id || vital._id} className="vitals-card">
                      <div className="vitals-header">
                        <div className="vitals-time">
                          <Clock />
                          <span>{vital.recordedDate} at {vital.recordedTime}</span>
                        </div>
                        <div className="recorded-by">
                          <User />
                          <span>{vital.recordedBy}</span>
                        </div>
                      </div>
                      <div className="vitals-grid-display">
                        <div className="vital-item">
                          <Heart className="vital-icon" />
                          <div className="vital-info">
                            <span className="vital-label">Blood Pressure</span>
                            <span className={`vital-value ${getVitalStatus('systolic', vital.bloodPressureSystolic)}`}>
                              {vital.bloodPressureSystolic}/{vital.bloodPressureDiastolic} mmHg
                            </span>
                          </div>
                        </div>
                        <div className="vital-item">
                          <Activity className="vital-icon" />
                          <div className="vital-info">
                            <span className="vital-label">Heart Rate</span>
                            <span className={`vital-value ${getVitalStatus('heartRate', vital.heartRate)}`}>
                              {vital.heartRate} bpm
                            </span>
                          </div>
                        </div>
                        {vital.temperature && (
                          <div className="vital-item">
                            <Thermometer className="vital-icon" />
                            <div className="vital-info">
                              <span className="vital-label">Temperature</span>
                              <span className={`vital-value ${getVitalStatus('temperature', vital.temperature)}`}>
                                {vital.temperature}°C
                              </span>
                            </div>
                          </div>
                        )}
                        {vital.oxygenSaturation && (
                          <div className="vital-item">
                            <TrendingUp className="vital-icon" />
                            <div className="vital-info">
                              <span className="vital-label">O2 Saturation</span>
                              <span className={`vital-value ${getVitalStatus('oxygenSaturation', vital.oxygenSaturation)}`}>
                                {vital.oxygenSaturation}%
                              </span>
                            </div>
                          </div>
                        )}
                        {vital.painLevel && (
                          <div className="vital-item">
                            <AlertCircle className="vital-icon" />
                            <div className="vital-info">
                              <span className="vital-label">Pain Level</span>
                              <span className="vital-value">{vital.painLevel}/10</span>
                            </div>
                          </div>
                        )}
                      </div>
                      {vital.notes && (
                        <div className="vital-notes">
                          <strong>Notes:</strong> {vital.notes}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'notes' && !loading && (
            <div className="notes-section">
              <div className="section-header">
                <h3>Nursing Notes</h3>
                <button 
                  className="add-btn"
                  onClick={() => setShowAddNote(true)}
                >
                  <Plus />
                  Add Note
                </button>
              </div>

              {showAddNote && (
                <div className="add-form">
                  <h4>New Nursing Note</h4>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Category</label>
                      <select
                        value={noteForm.category}
                        onChange={(e) => setNoteForm({...noteForm, category: e.target.value})}
                      >
                        <option value="General Care">General Care</option>
                        <option value="Medication">Medication</option>
                        <option value="Assessment">Assessment</option>
                        <option value="Education">Patient Education</option>
                        <option value="Discharge">Discharge Planning</option>
                        <option value="Emergency">Emergency</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Priority</label>
                      <select
                        value={noteForm.priority}
                        onChange={(e) => setNoteForm({...noteForm, priority: e.target.value})}
                      >
                        <option value="Normal">Normal</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Observation *</label>
                    <textarea
                      value={noteForm.observation}
                      onChange={(e) => setNoteForm({...noteForm, observation: e.target.value})}
                      placeholder="Patient observations and assessments..."
                      rows="3"
                    />
                  </div>
                  <div className="form-group">
                    <label>Intervention</label>
                    <textarea
                      value={noteForm.intervention}
                      onChange={(e) => setNoteForm({...noteForm, intervention: e.target.value})}
                      placeholder="Nursing interventions performed..."
                      rows="2"
                    />
                  </div>
                  <div className="form-group">
                    <label>Patient Response</label>
                    <textarea
                      value={noteForm.response}
                      onChange={(e) => setNoteForm({...noteForm, response: e.target.value})}
                      placeholder="Patient's response to care..."
                      rows="2"
                    />
                  </div>
                  <div className="form-group">
                    <label>Care Plan</label>
                    <textarea
                      value={noteForm.plan}
                      onChange={(e) => setNoteForm({...noteForm, plan: e.target.value})}
                      placeholder="Future care planning..."
                      rows="2"
                    />
                  </div>
                  <div className="form-actions">
                    <button className="btn-secondary" onClick={() => setShowAddNote(false)}>
                      Cancel
                    </button>
                    <button className="btn-primary" onClick={handleAddNote}>
                      <Save />
                      Add Note
                    </button>
                  </div>
                </div>
              )}

              <div className="notes-list">
                {nursingNotes.length === 0 ? (
                  <div className="empty-state">
                    <FileText className="empty-icon" />
                    <p>No nursing notes recorded</p>
                    <small>Add the first nursing note for this patient</small>
                  </div>
                ) : (
                  nursingNotes.map((note) => (
                    <div key={note.id || note._id} className="note-card">
                      <div className="note-header">
                        <div className="note-meta">
                          <span className="note-category">{note.category}</span>
                          <span 
                            className="priority-badge"
                            style={{ backgroundColor: getPriorityColor(note.priority) }}
                          >
                            {note.priority}
                          </span>
                        </div>
                        <div className="note-time">
                          <Clock />
                          <span>{note.noteDate} at {note.noteTime}</span>
                        </div>
                      </div>
                      <div className="note-content">
                        <div className="note-section">
                          <strong>Observation:</strong>
                          <p>{note.observation}</p>
                        </div>
                        {note.intervention && (
                          <div className="note-section">
                            <strong>Intervention:</strong>
                            <p>{note.intervention}</p>
                          </div>
                        )}
                        {note.response && (
                          <div className="note-section">
                            <strong>Response:</strong>
                            <p>{note.response}</p>
                          </div>
                        )}
                        {note.plan && (
                          <div className="note-section">
                            <strong>Plan:</strong>
                            <p>{note.plan}</p>
                          </div>
                        )}
                      </div>
                      <div className="note-footer">
                        <User />
                        <span>{note.nurseName}</span>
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
        .nurse-features-overlay {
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

        .nurse-features-modal {
          background: white;
          border-radius: 12px;
          width: 90%;
          max-width: 1000px;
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
          background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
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
          color: #28a745;
          border-bottom: 2px solid #28a745;
        }

        .modal-content {
          padding: 20px;
          max-height: 65vh;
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

        .vitals-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 15px;
        }

        .vital-group {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .vital-group label {
          font-weight: 500;
          color: #333;
          font-size: 14px;
        }

        .bp-inputs {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .bp-inputs input {
          width: 70px;
          padding: 8px;
          border: 1px solid #ddd;
          border-radius: 4px;
        }

        .input-with-unit {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .input-with-unit input {
          flex: 1;
          padding: 8px;
          border: 1px solid #ddd;
          border-radius: 4px;
        }

        .input-with-unit span {
          color: #666;
          font-size: 14px;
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
          border-color: #28a745;
        }

        .form-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
          margin-top: 15px;
        }

        .btn-primary {
          background: #28a745;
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

        .vitals-card,
        .note-card {
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          padding: 15px;
          margin-bottom: 15px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }

        .vitals-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 1px solid #f0f0f0;
        }

        .vitals-time,
        .recorded-by {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 14px;
          color: #666;
        }

        .vitals-grid-display {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
        }

        .vital-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px;
          background: #f8f9fa;
          border-radius: 6px;
        }

        .vital-icon {
          width: 20px;
          height: 20px;
          color: #28a745;
        }

        .vital-info {
          display: flex;
          flex-direction: column;
        }

        .vital-label {
          font-size: 12px;
          color: #666;
          margin-bottom: 2px;
        }

        .vital-value {
          font-weight: 600;
          font-size: 14px;
        }

        .vital-value.normal {
          color: #28a745;
        }

        .vital-value.high {
          color: #dc3545;
        }

        .vital-value.low {
          color: #ffc107;
        }

        .vital-notes {
          margin-top: 10px;
          padding: 10px;
          background: #f8f9fa;
          border-radius: 4px;
          font-size: 14px;
        }

        .note-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .note-meta {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .note-category {
          background: #e9ecef;
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
        }

        .priority-badge {
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
          color: white;
        }

        .note-time {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 14px;
          color: #666;
        }

        .note-content {
          margin-bottom: 15px;
        }

        .note-section {
          margin-bottom: 10px;
        }

        .note-section strong {
          display: block;
          margin-bottom: 5px;
          color: #333;
        }

        .note-section p {
          margin: 0;
          color: #666;
          line-height: 1.4;
        }

        .note-footer {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #666;
          font-size: 14px;
          padding-top: 10px;
          border-top: 1px solid #f0f0f0;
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
          border-top: 3px solid #28a745;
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
          .nurse-features-modal {
            width: 95%;
            margin: 10px;
          }

          .vitals-grid,
          .form-grid {
            grid-template-columns: 1fr;
          }

          .vitals-grid-display {
            grid-template-columns: 1fr;
          }

          .section-header {
            flex-direction: column;
            gap: 10px;
            align-items: stretch;
          }

          .note-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }
        }
      `}</style>
    </div>
  );
};

export default NurseFeatures;