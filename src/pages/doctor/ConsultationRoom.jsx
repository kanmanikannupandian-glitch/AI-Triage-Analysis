import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Video,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
  Sparkles,
  Pill,
  Plus,
  CheckCircle2,
  FileText,
  Activity,
  AlertTriangle,
  Send,
  MessageSquare
} from 'lucide-react';
import DoctorLayout from '../../components/DoctorLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import ConsultationChat from '../../components/ConsultationChat';
import { consultationApi, prescriptionApi, triageApi, appointmentApi, doctorApi, sanitizeId } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { showSuccess, showError } from '../../utils/sweetalert';

export default function ConsultationRoom() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [appointment, setAppointment] = useState(location.state?.appointment || null);
  const [triageResult, setTriageResult] = useState(null);
  const [activeTab, setActiveTab] = useState('prescription');
  const [consultationRecord, setConsultationRecord] = useState(null);
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [prescriptionList, setPrescriptionList] = useState([]);
  const [newMed, setNewMed] = useState({ name: '', dosage: '1-0-1', duration: '3 Days', instruction: 'After food' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function initRoomData() {
      try {
        setLoading(true);
        let aptObj = location.state?.appointment;

        // If no appointment passed in state, retrieve current doctor's active appointment from backend
        if (!aptObj) {
          const docs = await doctorApi.getAllDoctors();
          let matchedDoc = docs.find(d => d.email === user?.email || d.userId === user?.id) || docs[0];
          const docId = matchedDoc?.id || user?.id;
          if (docId) {
            const apts = await appointmentApi.getDoctorAppointments(docId);
            if (Array.isArray(apts) && apts.length > 0) {
              aptObj = apts[0];
            }
          }
        }

        setAppointment(aptObj);

        if (aptObj?.id) {
          // Fetch real latest triage result from backend
          if (aptObj.patientId) {
            try {
              const latestTriage = await triageApi.getLatestResult(aptObj.patientId);
              setTriageResult(latestTriage);
            } catch (e) {}
          }

          // Create or retrieve real consultation record in HealthDB
          const initPayload = {
            appointmentId: Number(aptObj.id),
            patientId: Number(aptObj.patientId || 1),
            doctorId: Number(aptObj.doctorId || user?.id || 1),
            patientName: aptObj.patientName || `Patient #${aptObj.patientId}`,
            doctorName: aptObj.doctorName || user?.name || 'Practitioner',
            vitalsSummary: 'Vitals Recorded',
            consultationNotes: 'Consultation session initiated.'
          };

          const consultRes = await consultationApi.createOrGet(initPayload);
          setConsultationRecord(consultRes);
          if (consultRes.consultationNotes) {
            setClinicalNotes(consultRes.consultationNotes);
          }
        }
      } catch (err) {
        console.error('Room init error:', err);
      } finally {
        setLoading(false);
      }
    }

    initRoomData();
  }, [location.state, user]);

  const realAptId = appointment?.id || 1;
  const roomName = `SwasthyaAI-Session-${realAptId}`;
  const roomId = `consultation_${realAptId}`;

  const handleAddMed = (e) => {
    e.preventDefault();
    if (!newMed.name) return;
    setPrescriptionList([...prescriptionList, newMed]);
    setNewMed({ name: '', dosage: '1-0-1', duration: '3 Days', instruction: 'After food' });
  };

  const handleIssueRx = async () => {
    if (!appointment) {
      showError('Prescription Error', 'No active appointment session found.');
      return;
    }

    const rxPayload = {
      consultationId: Number(consultationRecord?.id || realAptId),
      patientId: Number(appointment.patientId),
      doctorId: Number(appointment.doctorId || user?.id),
      patientName: appointment.patientName || `Patient #${appointment.patientId}`,
      doctorName: appointment.doctorName || user?.name || 'Practitioner',
      medicinesJson: prescriptionList.map(m => `${m.name} (${m.dosage}, ${m.duration}, ${m.instruction})`).join('; '),
      instructions: clinicalNotes || 'Follow prescribed medication schedule.',
    };

    try {
      await prescriptionApi.createPrescription(rxPayload);
      if (consultationRecord?.id) {
        await consultationApi.updateNotes(consultationRecord.id, clinicalNotes || 'Prescription issued', 'COMPLETED');
      }
      showSuccess('Digital Rx Issued', 'Prescription electronically signed and stored in HealthDB!');
    } catch (err) {
      showError('Prescription Failed', err.response?.data?.error || 'Unable to store digital prescription in HealthDB.');
    }
  };

  const handleEndConsultation = async () => {
    if (consultationRecord?.id) {
      try {
        await consultationApi.updateNotes(consultationRecord.id, clinicalNotes || 'Consultation completed', 'COMPLETED');
      } catch (e) {}
    }
    showSuccess('Consultation Ended', 'Session completed and records saved to HealthDB.');
    navigate('/doctor/dashboard');
  };

  return (
    <DoctorLayout title="Live Teleconsultation Session">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Top Room Banner */}
        <div className="bg-slate-900 text-white rounded-3xl p-5 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Live Teleconsultation Active</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">Patient: {appointment?.patientName || 'Loading Patient...'}</h2>
            <p className="text-xs text-slate-400">Jitsi Room: <code className="font-mono text-teal-300">{roomName}</code></p>
          </div>

          <Button variant="danger" size="sm" icon={PhoneOff} onClick={handleEndConsultation}>
            End Consultation Session
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Jitsi Video Screen (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            
            <div className="relative bg-slate-950 rounded-3xl overflow-hidden aspect-video border-2 border-teal-500/30 shadow-2xl flex items-center justify-center">
              <iframe
                src={`https://meet.jit.si/${roomName}#config.prejoinPageEnabled=false&interfaceConfig.TOOLBAR_BUTTONS=['microphone','camera','closedcaptions','desktop','fullscreen','hangup']`}
                title="Jitsi Teleconsultation Room"
                className="w-full h-full border-0"
                allow="camera; microphone; display-capture; autoplay; clipboard-write"
              />
            </div>

            {/* Real Triage Summary Panel */}
            <Card padding="p-4" className="bg-white border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-teal-600" /> Patient AI Triage Assessment (HealthDB)
                </span>
                {triageResult?.severity && (
                  <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                    triageResult.severity === 'HIGH' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {triageResult.severity} RISK
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">
                <strong>Symptoms Reported:</strong> {triageResult?.symptoms || 'General Symptom Evaluation'}
              </p>
              <p className="text-xs text-slate-500">
                <strong>Triage Recommendation:</strong> {triageResult?.suggestedAction || 'Teleconsultation Recommended'}
              </p>
            </Card>

          </div>

          {/* Consultation Side Panel (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Panel Tabs */}
            <div className="flex bg-slate-200/70 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => setActiveTab('prescription')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'prescription' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                Write Rx Prescription
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'chat' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                Real-Time Chat
              </button>
            </div>

            {/* TAB 1: Prescription Writer */}
            {activeTab === 'prescription' && (
              <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Pill className="w-4 h-4 text-teal-600" /> Digital Prescription Writer
                  </h3>
                </div>

                {/* Clinical Notes */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Doctor Clinical Notes (Saved to HealthDB)</label>
                  <textarea
                    rows={2}
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    placeholder="Enter doctor observation and clinical advice..."
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>

                {/* Add Medicine Form */}
                <form onSubmit={handleAddMed} className="space-y-3">
                  <Input
                    label="Medicine Name & Strength"
                    placeholder="e.g. Paracetamol 500mg"
                    value={newMed.name}
                    onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                  />

                  <div className="grid grid-cols-3 gap-2">
                    <Input
                      label="Dosage"
                      value={newMed.dosage}
                      onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })}
                    />
                    <Input
                      label="Duration"
                      value={newMed.duration}
                      onChange={(e) => setNewMed({ ...newMed, duration: e.target.value })}
                    />
                    <Input
                      label="Instruction"
                      value={newMed.instruction}
                      onChange={(e) => setNewMed({ ...newMed, instruction: e.target.value })}
                    />
                  </div>

                  <Button type="submit" variant="secondary" size="sm" fullWidth icon={Plus}>
                    Add Medicine Line
                  </Button>
                </form>

                {/* Prescription List */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-700">Prescribed Medicines ({prescriptionList.length})</h4>
                  <div className="space-y-1.5 text-xs">
                    {prescriptionList.map((item, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900">{item.name}</p>
                          <p className="text-[11px] text-slate-500">{item.dosage} • {item.duration} • {item.instruction}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPrescriptionList(prescriptionList.filter((_, i) => i !== idx))}
                          className="text-rose-500 hover:text-rose-700 font-bold p-1 cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  type="button"
                  variant="primary"
                  fullWidth
                  size="md"
                  icon={Send}
                  onClick={handleIssueRx}
                >
                  Issue Digital Prescription
                </Button>
              </Card>
            )}

            {/* TAB 2: Real-time Firebase Chat */}
            {activeTab === 'chat' && (
              <ConsultationChat
                roomId={roomId}
                currentUser={user}
                userRole="DOCTOR"
              />
            )}

          </div>

        </div>
      </div>
    </DoctorLayout>
  );
}
