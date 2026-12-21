import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Calendar,
  Clock,
  Video,
  Download,
  Stethoscope,
  ShieldCheck,
  FileText,
  ArrowRight,
  PhoneCall
} from 'lucide-react';
import PatientLayout from '../../components/PatientLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { showSuccess } from '../../utils/sweetalert';
import { sanitizeId } from '../../services/api';

export default function AppointmentConfirmation() {
  const navigate = useNavigate();
  const location = useLocation();

  const details = location.state || {
    doctor: {
      name: 'Dr. Anita Verma',
      specialty: 'General Medicine',
      hospital: 'District Civil Hospital, Anand',
      image: '/doctor1.jpg',
      mci: 'MCI-2021-98420',
    },
    date: '2026-08-14',
    slot: '04:30 PM',
    consultType: 'video',
    appointmentId: 'APT-2026-1',
  };

  const rawId = details.appointmentId ? String(details.appointmentId).replace('APT-2026-', '') : '1';
  const roomName = `SwasthyaAI-Session-${sanitizeId(rawId)}`;

  const handleJoin = () => {
    window.open(`https://meet.jit.si/${roomName}`, '_blank');
  };

  const handleDownloadSlip = () => {
    showSuccess('Appointment Slip', `Downloading official appointment receipt slip for ${details.appointmentId}.`);
  };

  return (
    <PatientLayout title="Appointment Confirmed">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Success Card */}
        <Card padding="p-8" className="bg-white border-slate-200 text-center space-y-6">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <div className="space-y-1">
            <span className="text-xs font-bold text-teal-700 bg-teal-100 px-3 py-1 rounded-full uppercase tracking-wider">
              Booking Confirmed
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 pt-2">
              Teleconsultation Confirmed!
            </h2>
            <p className="text-xs text-slate-500">
              Appointment ID: <code className="bg-slate-100 font-mono px-2 py-0.5 rounded text-teal-800 font-bold">{details.appointmentId}</code>
            </p>
          </div>

          {/* Doctor Details Box */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 text-left flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-teal-100 text-teal-800 font-extrabold text-xl flex items-center justify-center shrink-0">
              {details.doctor.name ? details.doctor.name.replace('Dr. ', '').split(' ').map(n => n[0]).join('').substring(0, 2) : 'DR'}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-100 px-2 py-0.5 rounded">
                {details.doctor.specialty || 'General Medicine'}
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-1">{details.doctor.name}</h3>
              <p className="text-xs text-slate-500">{details.doctor.hospital || 'Civil Hospital'}</p>
            </div>
          </div>

          {/* Date & Time Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            <div className="p-3.5 bg-teal-50/70 border border-teal-100 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-teal-800 block mb-0.5">Date</span>
              <span className="text-sm font-bold text-slate-900">{details.date}</span>
            </div>

            <div className="p-3.5 bg-teal-50/70 border border-teal-100 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-teal-800 block mb-0.5">Time</span>
              <span className="text-sm font-bold text-slate-900">{details.slot}</span>
            </div>

            <div className="p-3.5 bg-teal-50/70 border border-teal-100 rounded-xl">
              <span className="text-[10px] uppercase font-bold text-teal-800 block mb-0.5">Type</span>
              <span className="text-sm font-bold text-slate-900 capitalize">
                {details.consultType} Call
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <Button
              variant="accent"
              fullWidth
              size="lg"
              icon={Video}
              onClick={handleJoin}
            >
              Join Teleconsultation Session
            </Button>

            <Button
              variant="outline"
              fullWidth
              size="lg"
              icon={Download}
              onClick={handleDownloadSlip}
            >
              Download Slip
            </Button>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <button
              onClick={() => navigate('/patient/appointments')}
              className="text-xs font-semibold text-teal-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View All My Appointments</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </Card>
      </div>
    </PatientLayout>
  );
}
