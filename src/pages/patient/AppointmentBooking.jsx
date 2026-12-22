import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  Clock,
  Video,
  PhoneCall,
  CreditCard,
  CheckCircle2,
  ArrowLeft,
  AlertCircle
} from 'lucide-react';
import PatientLayout from '../../components/PatientLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { appointmentApi, sanitizeId } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { showError, showSuccess } from '../../utils/sweetalert';

export default function AppointmentBooking() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const selectedDoctor = location.state?.doctor;

  const [selectedDate, setSelectedDate] = useState('2026-08-14');
  const [selectedSlot, setSelectedSlot] = useState('04:30 PM');
  const [consultType, setConsultType] = useState('video');
  const [symptomReason, setSymptomReason] = useState('Viral Fever & Symptom Evaluation Follow-up');
  const [loading, setLoading] = useState(false);

  const dates = [
    { label: 'Today (Aug 14)', value: '2026-08-14' },
    { label: 'Tomorrow (Aug 15)', value: '2026-08-15' },
    { label: 'Sat (Aug 16)', value: '2026-08-16' },
  ];

  const slots = ['09:30 AM', '11:00 AM', '02:00 PM', '04:30 PM', '06:00 PM'];

  if (!selectedDoctor) {
    return (
      <PatientLayout title="Book Teleconsultation Appointment">
        <div className="max-w-xl mx-auto py-12 text-center space-y-4">
          <Card padding="p-8" className="bg-white border-slate-200 space-y-4">
            <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
            <h2 className="text-xl font-bold text-slate-900">No Doctor Selected</h2>
            <p className="text-xs text-slate-500">Please select a verified medical practitioner from the doctor directory to proceed with booking.</p>
            <Button variant="primary" size="md" onClick={() => navigate('/patient/doctors')}>
              Browse Verified Doctors Directory
            </Button>
          </Card>
        </div>
      </PatientLayout>
    );
  }

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setLoading(true);

    const rawPatientId = user?.id || user?.userId || user?.patientId;
    const cleanPatientId = sanitizeId(rawPatientId);
    const cleanDoctorId = sanitizeId(selectedDoctor.id);

    const payload = {
      patientId: Number(cleanPatientId),
      doctorId: Number(cleanDoctorId),
      patientName: user?.name || 'Patient',
      doctorName: selectedDoctor.name,
      specialty: selectedDoctor.specialty,
      appointmentDate: selectedDate,
      timeSlot: selectedSlot,
      consultType: consultType,
      reason: symptomReason,
      status: 'APPROVED',
    };

    try {
      const createdApp = await appointmentApi.createAppointment(payload);
      setLoading(false);
      await showSuccess('Appointment Scheduled', `Teleconsultation booked with ${selectedDoctor.name} on ${createdApp.appointmentDate || selectedDate} at ${createdApp.timeSlot || selectedSlot}.`);
      navigate('/patient/appointment-confirmation', {
        state: {
          doctor: selectedDoctor,
          date: createdApp.appointmentDate || selectedDate,
          slot: createdApp.timeSlot || selectedSlot,
          consultType: createdApp.consultType || consultType,
          appointmentId: `APT-2026-${createdApp.id}`,
        },
      });
    } catch (err) {
      setLoading(false);
      const errMsg = err.response?.data?.error || err.message || 'Unable to store appointment in HealthDB server.';
      showError('Booking Failed', errMsg);
    }
  };

  return (
    <PatientLayout title="Book Teleconsultation Appointment">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Back Link */}
        <button
          onClick={() => navigate('/patient/doctors')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Doctors Directory
        </button>

        {/* Selected Doctor Summary Card */}
        <Card padding="p-6" className="bg-white border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-16 h-16 rounded-2xl bg-teal-100 text-teal-800 font-extrabold text-xl flex items-center justify-center">
              {selectedDoctor.name ? selectedDoctor.name.replace('Dr. ', '').split(' ').map(n => n[0]).join('').substring(0, 2) : 'DR'}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full">
                Verified Practitioner
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-1">{selectedDoctor.name}</h3>
              <p className="text-xs text-slate-500">{selectedDoctor.specialty} • {selectedDoctor.hospital || 'Civil Hospital'}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 block">Consultation Fee</span>
            <span className="text-lg font-extrabold text-teal-700">{selectedDoctor.fee || '₹150'}</span>
          </div>
        </Card>

        {/* Booking Form */}
        <Card padding="p-6" className="bg-white border-slate-200 space-y-6">
          <form onSubmit={handleConfirmBooking} className="space-y-6">
            
            {/* Date Selection */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">Select Appointment Date</label>
              <div className="grid grid-cols-3 gap-3">
                {dates.map((d) => (
                  <button
                    type="button"
                    key={d.value}
                    onClick={() => setSelectedDate(d.value)}
                    className={`p-3 rounded-2xl text-xs font-bold border transition-all text-center cursor-pointer ${
                      selectedDate === d.value
                        ? 'bg-teal-600 border-teal-600 text-white shadow-md'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Slot Selection */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">Select Available Time Slot</label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                {slots.map((slot) => (
                  <button
                    type="button"
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-2.5 rounded-xl text-xs font-semibold border transition-all text-center cursor-pointer ${
                      selectedSlot === slot
                        ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Consultation Mode */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">Consultation Mode</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setConsultType('video')}
                  className={`p-4 rounded-2xl text-xs font-bold border flex items-center justify-center gap-2 cursor-pointer ${
                    consultType === 'video'
                      ? 'bg-teal-50 border-teal-500 text-teal-900 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <Video className="w-4 h-4 text-teal-600" />
                  <span>HD Video Teleconsultation</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConsultType('audio')}
                  className={`p-4 rounded-2xl text-xs font-bold border flex items-center justify-center gap-2 cursor-pointer ${
                    consultType === 'audio'
                      ? 'bg-teal-50 border-teal-500 text-teal-900 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <PhoneCall className="w-4 h-4 text-teal-600" />
                  <span>Low-Bandwidth Audio Call</span>
                </button>
              </div>
            </div>

            {/* Reason */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Reason for Consultation</label>
              <Input
                type="text"
                value={symptomReason}
                onChange={(e) => setSymptomReason(e.target.value)}
                placeholder="Briefly state your symptoms or consultation reason"
                required
              />
            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <Button type="button" variant="outline" size="sm" onClick={() => navigate('/patient/doctors')}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" loading={loading} icon={CheckCircle2}>
                Confirm & Book Appointment
              </Button>
            </div>

          </form>
        </Card>

      </div>
    </PatientLayout>
  );
}
