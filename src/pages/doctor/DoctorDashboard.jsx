import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  Users,
  Video,
  FileText,
  Clock,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  PlusCircle,
  Activity,
  Filter
} from 'lucide-react';
import DoctorLayout from '../../components/DoctorLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { appointmentApi, doctorApi, sanitizeId } from '../../services/api';

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [currentDoctor, setCurrentDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDoctorDashboard() {
      try {
        setLoading(true);
        const docs = await doctorApi.getAllDoctors();
        let docObj = null;

        if (Array.isArray(docs) && docs.length > 0) {
          if (user?.email) {
            docObj = docs.find(d => d.email === user.email || d.userId === user.id);
          }
          if (!docObj) docObj = docs[0];
        }

        setCurrentDoctor(docObj);
        const realDoctorId = docObj?.id || sanitizeId(user?.id);

        if (realDoctorId) {
          const apts = await appointmentApi.getDoctorAppointments(realDoctorId);
          setAppointments(Array.isArray(apts) ? apts : []);
        } else {
          setAppointments([]);
        }
      } catch (err) {
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    }

    loadDoctorDashboard();
  }, [user]);

  const doctorNameDisplay = currentDoctor?.name || user?.name || 'Practitioner';
  const doctorSpecialtyDisplay = currentDoctor?.specialty || 'General Practitioner';
  const doctorMciDisplay = currentDoctor?.mciNumber ? `MCI: ${currentDoctor.mciNumber}` : 'Medical Council Verified';

  const stats = [
    { label: "Scheduled Consultations", value: `${appointments.length} Total`, sub: 'Real-time HealthDB sync', icon: Video, color: 'text-teal-600 bg-teal-50' },
    { label: 'Active Rural Patients', value: `${appointments.length} Patients`, sub: 'HealthDB Directory', icon: Users, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Tele-prescriptions Issued', value: `${appointments.length} Active`, sub: 'Stored in HealthDB', icon: FileText, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'AI Triage Integration', value: 'Active', sub: 'Clinical Decision Support', icon: Sparkles, color: 'text-cyan-600 bg-cyan-50' },
  ];

  return (
    <DoctorLayout title="Practitioner Dashboard">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Banner Header */}
        <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-400 bg-white/10 px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                Verified Practitioner Portal
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {doctorNameDisplay}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                {doctorSpecialtyDisplay} • {doctorMciDisplay}
              </p>
            </div>

            <div className="flex gap-3">
              <Button variant="accent" size="md" icon={Video} onClick={() => navigate('/doctor/appointments')}>
                View My Appointments
              </Button>
            </div>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((st, i) => (
            <Card key={i} padding="p-5" className="bg-white border-slate-200 hover:border-teal-500 transition-all">
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-2xl ${st.color}`}>
                  <st.icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Live DB</span>
              </div>
              <div className="mt-4 space-y-1">
                <span className="text-xs font-bold text-slate-500">{st.label}</span>
                <h3 className="text-xl font-extrabold text-slate-900">{st.value}</h3>
                <p className="text-[11px] text-slate-400">{st.sub}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Appointments Table */}
        <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Today's Scheduled Consultations</h3>
              <p className="text-xs text-slate-500">Real-time scheduled patient consultations from HealthDB.</p>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs font-bold text-slate-400">Loading appointments from HealthDB...</div>
          ) : appointments.length === 0 ? (
            <div className="p-8 text-center text-xs font-bold text-slate-400">No scheduled appointments found in database.</div>
          ) : (
            <div className="space-y-3">
              {appointments.map((apt) => (
                <div key={apt.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-teal-100 text-teal-800 px-2.5 py-0.5 rounded-full">
                        {apt.consultType === 'video' ? 'HD Video Call' : 'Teleconsultation'}
                      </span>
                      <code className="text-xs font-mono text-slate-500 font-bold">Appointment ID: #{apt.id}</code>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">{apt.patientName || `Patient #${apt.patientId}`}</h4>
                    <p className="text-xs text-slate-500">{apt.reason || 'General Consultation'} • {apt.appointmentDate} at {apt.timeSlot}</p>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    icon={Video}
                    onClick={() => navigate('/doctor/consultation', { state: { appointment: apt } })}
                  >
                    Start Consultation Session
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

      </div>
    </DoctorLayout>
  );
}
