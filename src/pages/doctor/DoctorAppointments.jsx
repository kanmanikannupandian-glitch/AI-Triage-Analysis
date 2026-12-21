import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, Video, Search, Eye, CheckCircle2, User, AlertCircle } from 'lucide-react';
import DoctorLayout from '../../components/DoctorLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { appointmentApi, doctorApi, sanitizeId } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function DoctorAppointments() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDoctorAppointments() {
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

    loadDoctorAppointments();
  }, [user]);

  return (
    <DoctorLayout title="Consultation Appointments">
      <div className="space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Scheduled Patient Appointments</h2>
            <p className="text-xs text-slate-500">Live consultation queue from HealthDB database.</p>
          </div>
        </div>

        {/* Appointments List */}
        {loading ? (
          <div className="p-12 text-center text-xs font-bold text-slate-400">Loading appointments from HealthDB...</div>
        ) : appointments.length === 0 ? (
          <Card padding="p-12" className="text-center bg-white border-slate-200 space-y-3">
            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">No scheduled appointments found</h3>
            <p className="text-xs text-slate-400">Appointments booked by patients in HealthDB will appear in this queue.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {appointments.map((apt) => (
              <Card key={apt.id} padding="p-5" className="bg-white border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-teal-100 text-teal-800 px-2.5 py-0.5 rounded-full">
                      {apt.consultType === 'video' ? 'HD Video Call' : 'Teleconsultation'}
                    </span>
                    <code className="text-xs font-mono text-slate-500 font-bold">Appointment ID: #{apt.id}</code>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{apt.patientName || `Patient #${apt.patientId}`}</h3>
                  <p className="text-xs text-slate-500">{apt.reason || 'General Consultation'} • {apt.appointmentDate} at {apt.timeSlot}</p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Video}
                    onClick={() => navigate('/doctor/consultation', { state: { appointment: apt } })}
                  >
                    Launch Teleconsultation Session
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

      </div>
    </DoctorLayout>
  );
}
