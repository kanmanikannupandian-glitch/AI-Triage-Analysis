import axios from 'axios';

// Gateway URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8090/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper to sanitize numeric IDs (strips string concatenation bugs like ':1', non-numeric chars)
export const sanitizeId = (id) => {
  if (id === null || id === undefined) return null;
  if (typeof id === 'number') return id;
  const str = String(id).trim();
  if (!str) return null;
  const num = Number(str);
  if (!isNaN(num)) return num;
  const clean = str.replace(/[^0-9]/g, '');
  return clean ? Number(clean) : null;
};

// Attach Authorization Bearer token header dynamically & sanitize request URLs
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.url) {
      // Strip any trailing ':1' or colon-appended parameters from request URLs
      config.url = config.url.replace(/:[0-9]+/g, '');
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth API Module
export const authApi = {
  login: async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },
  register: async (userData) => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },
  getCurrentUser: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
  createUserByAdmin: async (userData) => {
    const response = await apiClient.post('/auth/admin/users', userData);
    return response.data;
  },
  updateUserRole: async (email, role) => {
    const response = await apiClient.put('/auth/users/role', { email, role });
    return response.data;
  },
};

// Patient API Module
export const patientApi = {
  getProfile: async (userId) => {
    const response = await apiClient.get(`/patients/user/${sanitizeId(userId)}`);
    return response.data;
  },
  getById: async (id) => {
    const response = await apiClient.get(`/patients/${sanitizeId(id)}`);
    return response.data;
  },
  createPatient: async (patientData) => {
    const response = await apiClient.post('/patients', patientData);
    return response.data;
  },
  updateProfile: async (id, data) => {
    const response = await apiClient.put(`/patients/${sanitizeId(id)}`, data);
    return response.data;
  },
  updateStatus: async (id, status, email) => {
    const cleanId = sanitizeId(id);
    const response = await apiClient.put(`/patients/${cleanId}/status?status=${encodeURIComponent(status)}`, { status });
    
    // Synchronize auth-service user account status
    if (email) {
      try {
        await apiClient.delete(`/auth/users?email=${encodeURIComponent(email)}`);
      } catch (fErr) {}
    }

    return response.data;
  },
  deletePatient: async (id, email) => {
    const cleanId = sanitizeId(id);
    const response = await apiClient.delete(`/patients/${cleanId}`);

    // Synchronize auth-service user account deletion
    if (email) {
      try {
        await apiClient.delete(`/auth/users?email=${encodeURIComponent(email)}`);
      } catch (fErr) {}
    }
    return response.data;
  },
  getAll: async () => {
    const response = await apiClient.get('/patients');
    return response.data;
  },
};

// Doctor API Module
export const doctorApi = {
  getVerifiedDoctors: async () => {
    const response = await apiClient.get('/doctors');
    return response.data;
  },
  getAllDoctors: async () => {
    const response = await apiClient.get('/doctors/all');
    return response.data;
  },
  getPendingApplications: async () => {
    const response = await apiClient.get('/doctors/applications');
    return response.data;
  },
  getApplications: async () => {
    const response = await apiClient.get('/doctors/all');
    return response.data;
  },
  getById: async (id) => {
    const response = await apiClient.get(`/doctors/${sanitizeId(id)}`);
    return response.data;
  },
  getDoctorById: async (id) => {
    const response = await apiClient.get(`/doctors/${sanitizeId(id)}`);
    return response.data;
  },
  apply: async (doctorData) => {
    const { password, ...doctorProfile } = doctorData;
    const cleanEmail = doctorProfile.email ? doctorProfile.email.trim().toLowerCase() : '';
    const profileToSave = { ...doctorProfile, email: cleanEmail };

    // Register credentials in auth-service first (BCrypt-hashed) so userId matches both services.
    // Public registration always assigns PATIENT; an ADMIN promotes verified doctors to DOCTOR.
    // The plaintext password is stripped above and is NEVER sent to doctor-service.
    if (cleanEmail && password && password.trim()) {
      const authRes = await authApi.register({
        name: profileToSave.name,
        email: cleanEmail,
        password
      });
      if (authRes?.userId) {
        profileToSave.userId = authRes.userId;
      }
    }

    const response = await apiClient.post('/doctors/apply', profileToSave);
    return response.data;
  },
  uploadPhoto: async (id, photoPayload) => {
    const cleanId = sanitizeId(id);
    if (photoPayload instanceof FormData) {
      const response = await apiClient.post(`/doctors/${cleanId}/photo`, photoPayload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } else {
      const payload = typeof photoPayload === 'string' ? { photo: photoPayload } : photoPayload;
      const response = await apiClient.post(`/doctors/${cleanId}/photo`, payload);
      return response.data;
    }
  },
  verifyDoctor: async (id, status, email) => {
    const cleanId = sanitizeId(id);
    const response = await apiClient.put(`/doctors/${cleanId}/verify`, { status });

    // Promote verified applicant account from PATIENT -> DOCTOR (ADMIN JWT required by auth-service)
    const normalizedStatus = status ? status.toUpperCase() : '';
    if (email && (normalizedStatus === 'APPROVED' || normalizedStatus === 'VERIFIED')) {
      await authApi.updateUserRole(email.trim().toLowerCase(), 'DOCTOR');
    }

    return response.data;
  },
  updateStatus: async (id, status, email) => {
    const cleanId = sanitizeId(id);
    const response = await apiClient.put(`/doctors/${cleanId}/status?status=${encodeURIComponent(status)}`, { status });
    return response.data;
  },
  updateDoctor: async (id, doctorData) => {
    const response = await apiClient.put(`/doctors/${sanitizeId(id)}`, doctorData);
    return response.data;
  },
};

// Triage Engine API Module (CRITICAL BUSINESS LOGIC)
export const triageApi = {
  assessTriage: async (healthData) => {
    const sanitizedPayload = {
      ...healthData,
      patientId: sanitizeId(healthData.patientId),
    };
    const response = await apiClient.post('/triage/assess', sanitizedPayload);
    return response.data;
  },
  getLatestResult: async (patientId) => {
    const response = await apiClient.get(`/triage/latest/${sanitizeId(patientId)}`);
    return response.data;
  },
  getPatientHistory: async (patientId) => {
    const response = await apiClient.get(`/triage/history/${sanitizeId(patientId)}`);
    return response.data;
  },
  getAllTriageResults: async () => {
    const response = await apiClient.get('/triage/all');
    return response.data;
  },
};

// Appointment API Module
export const appointmentApi = {
  createAppointment: async (appointmentData) => {
    const sanitizedData = {
      ...appointmentData,
      patientId: sanitizeId(appointmentData.patientId),
      doctorId: sanitizeId(appointmentData.doctorId),
    };
    const response = await apiClient.post('/appointments', sanitizedData);
    return response.data;
  },
  getPatientAppointments: async (patientId) => {
    const response = await apiClient.get(`/appointments/patient/${sanitizeId(patientId)}`);
    return response.data;
  },
  getDoctorAppointments: async (doctorId) => {
    const response = await apiClient.get(`/appointments/doctor/${sanitizeId(doctorId)}`);
    return response.data;
  },
  getAllAppointments: async () => {
    const response = await apiClient.get('/appointments');
    return response.data;
  },
  updateStatus: async (id, status) => {
    const response = await apiClient.put(`/appointments/${sanitizeId(id)}/status`, { status });
    return response.data;
  },
};

// Consultation API Module
export const consultationApi = {
  createOrGet: async (data) => {
    const sanitizedData = {
      ...data,
      patientId: sanitizeId(data.patientId),
      doctorId: sanitizeId(data.doctorId),
      appointmentId: sanitizeId(data.appointmentId),
    };
    const response = await apiClient.post('/consultations', sanitizedData);
    return response.data;
  },
  getById: async (id) => {
    const response = await apiClient.get(`/consultations/${sanitizeId(id)}`);
    return response.data;
  },
  getPatientConsultations: async (patientId) => {
    const response = await apiClient.get(`/consultations/patient/${sanitizeId(patientId)}`);
    return response.data;
  },
  updateNotes: async (id, notes, status) => {
    const response = await apiClient.put(`/consultations/${sanitizeId(id)}`, { consultationNotes: notes, status });
    return response.data;
  },
};

// Prescription API Module
export const prescriptionApi = {
  createPrescription: async (data) => {
    const sanitizedData = {
      ...data,
      patientId: sanitizeId(data.patientId),
      doctorId: sanitizeId(data.doctorId),
    };
    const response = await apiClient.post('/prescriptions', sanitizedData);
    return response.data;
  },
  getPatientPrescriptions: async (patientId) => {
    const response = await apiClient.get(`/prescriptions/patient/${sanitizeId(patientId)}`);
    return response.data;
  },
  getDoctorPrescriptions: async (doctorId) => {
    const response = await apiClient.get(`/prescriptions/doctor/${sanitizeId(doctorId)}`);
    return response.data;
  },
};

// AI Chatbot API Module
export const aiApi = {
  chat: async (message) => {
    const response = await apiClient.post('/ai/chat', { message });
    return response.data;
  },
};

export default apiClient;
