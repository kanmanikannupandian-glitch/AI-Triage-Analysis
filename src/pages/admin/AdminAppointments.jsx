import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Video, Search, Stethoscope, User, AlertCircle } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import Card from '../../components/Card';
import Input from '../../components/Input';
import { appointmentApi } from '../../services/api';

export default function AdminAppointments() {
  const [search, setSearch] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await appointmentApi.getAllAppointments();
      if (Array.isArray(res)) {
        const mapped = res.map((apt) => ({
          id: `APT-2026-${String(apt.id).padStart(4, '0')}`,
          rawId: apt.id,
          patient: apt.patientName || `Patient #${apt.patientId || 1}`,
          doctor: apt.doctorName || `Doctor #${apt.doctorId || 1}`,
          specialty: apt.specialty || 'General Medicine',
          date: apt.appointmentDate || 'Aug 04, 2026',
          time: apt.timeSlot || '04:30 PM',
          type: (apt.consultType || 'video').toLowerCase() === 'video' ? 'HD Video Call' : 'Audio Tele-Call',
          status: (apt.status || 'APPROVED').toUpperCase(),
        }));
        setAppointments(mapped);
      } else {
        setAppointments([]);
      }
    } catch (err) {
      console.error('Failed to fetch appointments from backend:', err);
      setError('Unable to load appointments from HealthDB server.');
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const filtered = appointments.filter(
    (a) =>
      (a.patient || '').toLowerCase().includes(search.toLowerCase()) ||
      (a.doctor || '').toLowerCase().includes(search.toLowerCase()) ||
      (a.id || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="Master Appointments Control">
      <div className="space-y-6">
        
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-80">
            <Input
              placeholder="Search by patient or doctor..."
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Card padding="p-0" className="bg-white border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white font-bold">
                  <th className="p-4">Appointment ID</th>
                  <th className="p-4">Patient Name</th>
                  <th className="p-4">Attending Doctor</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Consultation Mode</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-400 font-medium">
                      Loading appointments from HealthDB...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-400 font-medium">
                      {error ? 'Unable to load appointments.' : 'No appointment records found in database.'}
                    </td>
                  </tr>
                ) : (
                  filtered.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-mono font-bold text-teal-700">{apt.id}</td>
                      <td className="p-4 font-bold text-slate-900">{apt.patient}</td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{apt.doctor}</div>
                        <span className="text-[10px] text-slate-500">{apt.specialty}</span>
                      </td>
                      <td className="p-4 text-slate-700">{apt.date} • {apt.time}</td>
                      <td className="p-4 font-semibold text-teal-700">{apt.type}</td>
                      <td className="p-4">
                        <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                          apt.status === 'COMPLETED'
                            ? 'bg-blue-100 text-blue-800'
                            : apt.status === 'CANCELLED' || apt.status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {apt.status === 'APPROVED' ? 'Scheduled' : apt.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

      </div>
    </AdminLayout>
  );
}
