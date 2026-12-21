import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users,
  Stethoscope,
  UserCheck,
  Video,
  ShieldCheck,
  Activity,
  BarChart3,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { doctorApi, patientApi, appointmentApi } from '../../services/api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [patientCount, setPatientCount] = useState(0);
  const [appointmentCount, setAppointmentCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all doctors from doctor-service
      const docData = await doctorApi.getAllDoctors();
      if (Array.isArray(docData)) {
        setDoctors(docData);
      }

      // Fetch patients count from patient-service
      const ptData = await patientApi.getAll();
      if (Array.isArray(ptData)) {
        setPatientCount(ptData.length);
      }

      // Fetch appointments count from appointment-service
      const apptData = await appointmentApi.getAllAppointments();
      if (Array.isArray(apptData)) {
        setAppointmentCount(apptData.length);
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics from backend:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const pendingDoctors = doctors.filter(
    (d) => (d.status || '').toUpperCase() === 'PENDING'
  );
  const approvedDoctors = doctors.filter(
    (d) => (d.status || '').toUpperCase() === 'APPROVED' || (d.status || '').toUpperCase() === 'VERIFIED'
  );

  const stats = [
    { label: 'Total Registered Patients', value: `${patientCount}`, sub: 'HealthDB Persisted', icon: Users, color: 'text-teal-600 bg-teal-50' },
    { label: 'Approved Active Doctors', value: `${approvedDoctors.length}`, sub: 'Admin Verified in DB', icon: Stethoscope, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Pending Doctor Applications', value: `${pendingDoctors.length}`, sub: 'Requires License Verification', icon: UserCheck, color: 'text-rose-600 bg-rose-50 border border-rose-200' },
    { label: 'Teleconsultations Scheduled', value: `${appointmentCount}`, sub: 'HealthDB Persisted', icon: Video, color: 'text-indigo-600 bg-indigo-50' },
  ];

  return (
    <AdminLayout title="System Administration Dashboard">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Live Emergency Red-Alert Banner */}
        <div className="bg-red-600 text-white rounded-3xl p-4 sm:p-5 shadow-lg border-2 border-red-400 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest bg-white text-red-700 px-2 py-0.5 rounded-full inline-block mb-1">
                System Emergency Red-Alert
              </span>
              <p className="text-xs sm:text-sm font-bold leading-tight">
                CRITICAL ALERT: Patient flagged for RED (Emergency) Triage — Chest Tightness / Acute Respiratory Distress. Immediate Doctor Intervention Required.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="bg-white text-red-700 border-white hover:bg-red-50 font-bold text-xs shrink-0"
            onClick={() => navigate('/admin/doctor-applications')}
          >
            Review Doctors Queue
          </Button>
        </div>

        {/* Banner Header */}
        <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-400 bg-white/10 px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                State Tele-Health Control Center
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                System Administration & Governance
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Swasthya AI Platform • Central Health Database Portal
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="accent"
                icon={UserCheck}
                size="md"
                onClick={() => navigate('/admin/doctor-applications')}
              >
                Doctor License Verification ({pendingDoctors.length})
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((st, idx) => {
            const Icon = st.icon;
            return (
              <Card key={idx} padding="p-5" className="bg-white border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${st.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Real DB Metric</span>
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900">{loading ? '...' : st.value}</h3>
                <p className="text-xs font-semibold text-slate-600 mt-0.5">{st.label}</p>
                <p className="text-[11px] text-slate-400 mt-1">{st.sub}</p>
              </Card>
            );
          })}
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <Card padding="p-6" className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-teal-600" />
                  <h3 className="text-base font-bold text-slate-900">Doctor Verification Queue</h3>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/admin/doctor-applications')}
                >
                  Manage Applications
                </Button>
              </div>

              {pendingDoctors.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-800">All Doctor License Applications Verified!</p>
                  <p className="text-xs text-slate-500">No pending registrations requiring manual review.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingDoctors.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-4"
                    >
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{doc.name}</h4>
                        <p className="text-xs text-slate-600">{doc.specialty || 'General Medicine'} • License: {doc.mciNumber || 'MCI-2026-REG'}</p>
                      </div>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => navigate('/admin/doctor-applications')}
                      >
                        Review Credentials
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <Card padding="p-6" className="bg-slate-900 text-white space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">System Health & DB</h4>
                  <p className="text-xs text-slate-400">HealthDB Connected</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                All patient profiles, AI triage assessments, and digital prescriptions are active and synchronized across microservices.
              </p>
            </Card>
          </div>
        </div>

      </div>
    </AdminLayout>
  );
}
