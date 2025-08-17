// services/api.js - COMPLETE VERSION with Doctor Features

const API_BASE_URL = 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.token = localStorage.getItem('authToken');
  }

  // Set authentication token
  setToken(token) {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  // Remove authentication token
  removeToken() {
    this.token = null;
    localStorage.removeItem('authToken');
  }

  // Get headers with authorization
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    
    return headers;
  }

  // Generic API request method
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: this.getHeaders(),
      ...options,
    };

    try {
      console.log('Making API request to:', url);
      console.log('Headers:', config.headers);
      
      const response = await fetch(url, config);
      
      // Handle 401 - token expired or invalid
      if (response.status === 401) {
        console.log('Token expired or invalid, clearing token');
        this.removeToken();
        throw new Error('Session expired. Please login again.');
      }
      
      // Check if response is OK
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Response Error:', response.status, errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('API Response:', data);
      return data;
    } catch (error) {
      console.error('API Error Details:', error);
      
      // Check if it's a network error
      if (error.message.includes('Failed to fetch')) {
        throw new Error('Cannot connect to server. Please check if backend is running on port 5000.');
      }
      
      throw error;
    }
  }

  // Authentication APIs
  async login(credentials) {
    const response = await this.request('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    if (response.token) {
      this.setToken(response.token);
    }
    
    return response;
  }

  // MFA verification
  async verifyMFA(username, token, tempToken) {
    const response = await this.request('/mfa/verify', {
      method: 'POST',
      body: JSON.stringify({ username, token, tempToken }),
    });
    
    if (response.token) {
      this.setToken(response.token);
    }
    
    return response;
  }

  async register(userData) {
    return await this.request('/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout() {
    this.removeToken();
    return { success: true };
  }

  // Patient APIs
  async getPatients() {
    return await this.request('/patients');
  }

  async createPatient(patientData) {
    return await this.request('/patients', {
      method: 'POST',
      body: JSON.stringify(patientData),
    });
  }

  async updatePatient(patientId, patientData) {
    return await this.request(`/patients/${patientId}`, {
      method: 'PUT',
      body: JSON.stringify(patientData),
    });
  }

  async deletePatient(patientId) {
    return await this.request(`/patients/${patientId}`, {
      method: 'DELETE',
    });
  }

  async searchPatients(query) {
    return await this.request(`/patients/search?query=${encodeURIComponent(query)}`);
  }

  // Doctor Features APIs
  async getPatientPrescriptions(patientId) {
    return await this.request(`/patients/${patientId}/prescriptions`);
  }

  async addPrescription(prescriptionData) {
    return await this.request(`/patients/${prescriptionData.patientId}/prescriptions`, {
      method: 'POST',
      body: JSON.stringify(prescriptionData),
    });
  }

  async getPatientMedicalHistory(patientId) {
    return await this.request(`/patients/${patientId}/history`);
  }

  async addMedicalHistory(historyData) {
    return await this.request(`/patients/${historyData.patientId}/history`, {
      method: 'POST',
      body: JSON.stringify(historyData),
    });
  }

  // Nurse Features APIs
  async getPatientVitals(patientId) {
    return await this.request(`/patients/${patientId}/vitals`);
  }

  async addPatientVitals(vitalsData) {
    return await this.request(`/patients/${vitalsData.patientId}/vitals`, {
      method: 'POST',
      body: JSON.stringify(vitalsData),
    });
  }

  async getPatientNursingNotes(patientId) {
    return await this.request(`/patients/${patientId}/nursing-notes`);
  }

  async addNursingNote(noteData) {
    return await this.request(`/patients/${noteData.patientId}/nursing-notes`, {
      method: 'POST',
      body: JSON.stringify(noteData),
    });
  }

  // Security APIs
  async getSecurityStatus() {
    return await this.request('/security/status');
  }

  // Performance APIs
  async getPerformanceMetrics() {
    return await this.request('/performance/metrics');
  }
  async getAllUsers() {
  return await this.request('/users');
}

async createUser(userData) {
  return await this.request('/users', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
}

async updateUser(userId, userData) {
  return await this.request(`/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(userData),
  });
}

async deleteUser(userId) {
  return await this.request(`/users/${userId}`, {
    method: 'DELETE',
  });
}

}
// Add these methods to your api.js service file

// User Management APIs (Admin only)

const apiService = new ApiService();
export default apiService;