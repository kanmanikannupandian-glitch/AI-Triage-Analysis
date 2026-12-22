import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

// Module 1 Public Pages
import LandingPage from '../pages/LandingPage';
import CommonLogin from '../pages/CommonLogin';
import PatientRegister from '../pages/PatientRegister';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';

// Module 2 Patient Pages
import PatientDashboard from '../pages/patient/PatientDashboard';
import MyProfile from '../pages/patient/MyProfile';
import SubmitSymptoms from '../pages/patient/SubmitSymptoms';
import AiAnalysisResult from '../pages/patient/AiAnalysisResult';
import DoctorRecommendation from '../pages/patient/DoctorRecommendation';
import AppointmentBooking from '../pages/patient/AppointmentBooking';
import AppointmentConfirmation from '../pages/patient/AppointmentConfirmation';
import MyAppointments from '../pages/patient/MyAppointments';
import HealthRecords from '../pages/patient/HealthRecords';
import MedicalReports from '../pages/patient/MedicalReports';
import Prescriptions from '../pages/patient/Prescriptions';
import PatientSettings from '../pages/patient/PatientSettings';

// Module 3 Doctor Pages
import ApplyDoctor from '../pages/doctor/ApplyDoctor';
import ApplicationSubmitted from '../pages/doctor/ApplicationSubmitted';
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import DoctorPatients from '../pages/doctor/DoctorPatients';
import PatientDetails from '../pages/doctor/PatientDetails';
import DoctorAppointments from '../pages/doctor/DoctorAppointments';
import ConsultationRoom from '../pages/doctor/ConsultationRoom';
import DoctorPrescriptions from '../pages/doctor/DoctorPrescriptions';
import DoctorReports from '../pages/doctor/DoctorReports';
import DoctorProfile from '../pages/doctor/DoctorProfile';
import DoctorSettings from '../pages/doctor/DoctorSettings';

// Module 4 Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import DoctorApplications from '../pages/admin/DoctorApplications';
import DoctorVerification from '../pages/admin/DoctorVerification';
import DoctorsManagement from '../pages/admin/DoctorsManagement';
import PatientsManagement from '../pages/admin/PatientsManagement';
import AdminAppointments from '../pages/admin/AdminAppointments';
import AdminReports from '../pages/admin/AdminReports';
import AdminAnalytics from '../pages/admin/AdminAnalytics';
import AdminSettings from '../pages/admin/AdminSettings';

import NotFound from '../pages/NotFound';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Common Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<CommonLogin />} />
      <Route path="/doctor/login" element={<Navigate to="/login" replace />} />
      <Route path="/admin/login" element={<Navigate to="/login" replace />} />
      <Route path="/register" element={<PatientRegister />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Patient Portal Routes */}
      <Route path="/patient/dashboard" element={<ProtectedRoute allowedRoles={['patient']}><PatientDashboard /></ProtectedRoute>} />
      <Route path="/patient/profile" element={<ProtectedRoute allowedRoles={['patient']}><MyProfile /></ProtectedRoute>} />
      <Route path="/patient/submit-symptoms" element={<ProtectedRoute allowedRoles={['patient']}><SubmitSymptoms /></ProtectedRoute>} />
      <Route path="/patient/ai-analysis" element={<ProtectedRoute allowedRoles={['patient']}><AiAnalysisResult /></ProtectedRoute>} />
      <Route path="/patient/doctors" element={<ProtectedRoute allowedRoles={['patient']}><DoctorRecommendation /></ProtectedRoute>} />
      <Route path="/patient/book-appointment" element={<ProtectedRoute allowedRoles={['patient']}><AppointmentBooking /></ProtectedRoute>} />
      <Route path="/patient/appointment-confirmation" element={<ProtectedRoute allowedRoles={['patient']}><AppointmentConfirmation /></ProtectedRoute>} />
      <Route path="/patient/appointments" element={<ProtectedRoute allowedRoles={['patient']}><MyAppointments /></ProtectedRoute>} />
      <Route path="/patient/health-records" element={<ProtectedRoute allowedRoles={['patient']}><HealthRecords /></ProtectedRoute>} />
      <Route path="/patient/reports" element={<ProtectedRoute allowedRoles={['patient']}><MedicalReports /></ProtectedRoute>} />
      <Route path="/patient/prescriptions" element={<ProtectedRoute allowedRoles={['patient']}><Prescriptions /></ProtectedRoute>} />
      <Route path="/patient/settings" element={<ProtectedRoute allowedRoles={['patient']}><PatientSettings /></ProtectedRoute>} />

      {/* Doctor Portal Routes */}
      <Route path="/doctor/apply" element={<ApplyDoctor />} />
      <Route path="/doctor/application-submitted" element={<ApplicationSubmitted />} />
      <Route path="/doctor/dashboard" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
      <Route path="/doctor/patients" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorPatients /></ProtectedRoute>} />
      <Route path="/doctor/patient-details" element={<ProtectedRoute allowedRoles={['doctor']}><PatientDetails /></ProtectedRoute>} />
      <Route path="/doctor/appointments" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorAppointments /></ProtectedRoute>} />
      <Route path="/doctor/consultation" element={<ProtectedRoute allowedRoles={['doctor']}><ConsultationRoom /></ProtectedRoute>} />
      <Route path="/doctor/prescriptions" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorPrescriptions /></ProtectedRoute>} />
      <Route path="/doctor/reports" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorReports /></ProtectedRoute>} />
      <Route path="/doctor/profile" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorProfile /></ProtectedRoute>} />
      <Route path="/doctor/settings" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorSettings /></ProtectedRoute>} />

      {/* Admin Portal Routes */}
      <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/doctor-applications" element={<ProtectedRoute allowedRoles={['admin']}><DoctorApplications /></ProtectedRoute>} />
      <Route path="/admin/doctor-verification" element={<ProtectedRoute allowedRoles={['admin']}><DoctorVerification /></ProtectedRoute>} />
      <Route path="/admin/doctors-management" element={<ProtectedRoute allowedRoles={['admin']}><DoctorsManagement /></ProtectedRoute>} />
      <Route path="/admin/patients-management" element={<ProtectedRoute allowedRoles={['admin']}><PatientsManagement /></ProtectedRoute>} />
      <Route path="/admin/appointments" element={<ProtectedRoute allowedRoles={['admin']}><AdminAppointments /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><AdminReports /></ProtectedRoute>} />
      <Route path="/admin/analytics" element={<ProtectedRoute allowedRoles={['admin']}><AdminAnalytics /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><AdminSettings /></ProtectedRoute>} />

      {/* 404 Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
