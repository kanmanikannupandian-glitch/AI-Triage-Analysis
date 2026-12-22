import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  Video,
  Search,
  Filter,
  RefreshCw,
  XCircle,
  FileText,
  Stethoscope,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import PatientLayout from '../../components/PatientLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { appointmentApi, sanitizeId } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { showConfirm, showSuccess, showError } from '../../utils/sweetalert';

export default function MyAppointments() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    const rawId = user?.id || user?.userId || user?.patientId;
    if (rawId) {
      const cleanId = sanitizeId(rawId);
      setLoading(true);
      appointmentApi.getPatientAppointments(cleanId)
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            const mapped = data.map((item) => ({
              id: item.id,
              rawId: item.id,
              doctorName: item.doctorName || `Doctor #${item.doctorId}`,
              specialty: item.specialty || 'General Medicine',
              hospital: 'District Civil Hospital',
              date: item.appointmentDate || 'Scheduled Date',
              time: item.timeSlot || '04:30 PM',
              type: item.consultType === 'video' ? 'HD Video Call' : 'Teleconsultation',
              status: (item.status || 'APPROVED').toLowerCase() === 'approved' || (item.status || '').toLowerCase() === 'pending' ? 'upcoming' : (item.status || '').toLowerCase(),
            }));
            setAppointments(mapped);
          } else {
            setAppointments([]);
          }
          setLoading(false);
        })
        .catch(() => {
          setAppointments([]);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [user]);

  const filteredAppointments = appointments.filter((apt) => {
    const matchesTab = apt.status === activeTab;
    const matchesSearch =
      apt.doctorName.toLowerCase().includes(search.toLowerCase()) ||
      String(apt.id).includes(search);
    return matchesTab && matchesSearch;
  });

  const handleCancel = async (id) => {
    const confirmed = await showConfirm('Cancel Appointment', `Are you sure you want to cancel appointment #${id}?`, 'Yes, Cancel');
    if (confirmed) {
      try {
        await appointmentApi.updateStatus(id, 'CANCELLED');
        setAppointments(appointments.map((apt) => (apt.id === id ? { ...apt, status: 'cancelled' } : apt)));
        showSuccess('Appointment Cancelled', 'Your appointment status has been updated in database.');
      } catch (err) {
        showError('Cancellation Failed', err.response?.data?.error || 'Unable to update appointment status.');
      }
    }
  };

  return (
    <PatientLayout title="My Appointments">
      <div className="space-y-6">
        
        {/* Header Tabs & Search */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Tabs */}
          <div className="flex bg-slate-200/70 p-1 rounded-2xl w-full md:w-auto">
            {['upcoming', 'completed', 'cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                  activeTab === tab
                    ? 'bg-white text-teal-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="w-full md:w-64">
            <Input
              type="text"
              placeholder="Search appointment or doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={Search}
            />
          </div>
        </div>

        {/* Appointment Grid */}
        {loading ? (
          <div className="p-12 text-center text-xs font-bold text-slate-400">Loading appointments from HealthDB...</div>
        ) : filteredAppointments.length === 0 ? (
          <Card padding="p-12" className="text-center bg-white border-slate-200 space-y-3">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">No {activeTab} appointments found</h3>
            <p className="text-xs text-slate-400">Scheduled appointments from HealthDB will appear here.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((apt) => (
              <Card key={apt.id} padding="p-6" className="bg-white border-slate-200 hover:border-teal-500 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-800 font-extrabold text-xl flex items-center justify-center shrink-0">
                    {apt.doctorName ? apt.doctorName.replace('Dr. ', '').split(' ').map(n => n[0]).join('').substring(0, 2) : 'DR'}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full">
                        {apt.type}
                      </span>
                      <code className="text-xs font-mono text-slate-500 font-bold">Appointment ID: #{apt.id}</code>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 mt-1">{apt.doctorName}</h3>
                    <p className="text-xs text-slate-500">{apt.specialty} • {apt.hospital}</p>

                    <div className="flex items-center gap-4 mt-2 text-xs font-semibold text-slate-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-teal-600" />
                        {apt.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-teal-600" />
                        {apt.time}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                  {apt.status === 'upcoming' && (
                    <>
                      <a
                        href={`https://meet.jit.si/SwasthyaAI-Session-${apt.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 text-white hover:bg-teal-700 transition-all shadow-xs"
                      >
                        <Video className="w-4 h-4" />
                        Join Teleconsultation Session
                      </a>
                      <Button
                        variant="danger"
                        size="sm"
                        icon={XCircle}
                        onClick={() => handleCancel(apt.id)}
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                </div>

              </Card>
            ))}
          </div>
        )}

      </div>
    </PatientLayout>
  );
}
