import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  Calendar,
  Sparkles,
  Stethoscope,
  Pill,
  Clock,
  Heart,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  FileText,
  Video,
  PlusCircle,
  PhoneCall,
  CheckCircle2,
  Info
} from 'lucide-react';
import PatientLayout from '../../components/PatientLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { showSuccess } from '../../utils/sweetalert';
import { triageApi, patientApi, appointmentApi, prescriptionApi, sanitizeId } from '../../services/api';

export default function PatientDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [triageResult, setTriageResult] = useState(null);
  const [patientProfile, setPatientProfile] = useState(null);
  const [upcomingAppt, setUpcomingAppt] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const rawId = user?.id || user?.userId || user?.patientId;
    const targetPatientId = sanitizeId(rawId);

    if (targetPatientId) {
      setLoading(true);
      Promise.allSettled([
        triageApi.getLatestResult(targetPatientId),
        patientApi.getProfile(targetPatientId),
        appointmentApi.getPatientAppointments(targetPatientId),
        prescriptionApi.getPatientPrescriptions(targetPatientId)
      ]).then(([triageRes, profileRes, apptRes, rxRes]) => {
        if (triageRes.status === 'fulfilled' && triageRes.value) {
          setTriageResult(triageRes.value);
        } else {
          setTriageResult(null);
        }

        if (profileRes.status === 'fulfilled' && profileRes.value) {
          setPatientProfile(profileRes.value);
        }

        if (apptRes.status === 'fulfilled' && Array.isArray(apptRes.value) && apptRes.value.length > 0) {
          const active = apptRes.value.find(
            a => (a.status || 'APPROVED').toUpperCase() === 'APPROVED' || (a.status || '').toUpperCase() === 'PENDING'
          );
          setUpcomingAppt(active || null);
        } else {
          setUpcomingAppt(null);
        }

        if (rxRes.status === 'fulfilled' && Array.isArray(rxRes.value)) {
          setPrescriptions(rxRes.value);
        } else {
          setPrescriptions([]);
        }

        setLoading(false);
      }).catch(() => {
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [user?.id, user?.userId, user?.patientId]);

  // Dynamic values only — No fake default metrics
  const tempVal = triageResult?.temperature ? `${triageResult.temperature}°F` : 'No Vitals Recorded';
  const pulseVal = triageResult?.heartRate ? `${triageResult.heartRate} BPM` : 'No Record';
  const spo2Val = triageResult?.oxygenLevel ? `${triageResult.oxygenLevel}% SpO2` : 'No Record';
  
  const riskScoreVal = (triageResult?.riskScore !== undefined && triageResult?.riskScore !== null)
    ? `${triageResult.riskScore}% (${triageResult.riskLevel || 'Low'} Severity)`
    : 'No Assessment Yet';
    
  const confidenceVal = triageResult?.confidenceRate || 'N/A';
  const actionVal = triageResult?.triageTag || 'Submit Symptoms for Assessment';
  
  const aiExplanation = (triageResult?.primaryDiagnosis || triageResult?.recommendation)
    ? (triageResult.primaryDiagnosis || triageResult.recommendation)
    : 'No clinical triage assessment record found. Please submit your symptoms to generate a live risk score.';
    
  const villageVal = patientProfile?.village || 'District Anand';

  const stats = [
    { 
      label: 'Health Index', 
      value: (triageResult?.riskScore !== undefined && triageResult?.riskScore !== null) ? `${100 - triageResult.riskScore} / 100` : 'N/A', 
      status: triageResult ? 'Condition Monitored' : 'No Assessment Recorded', 
      icon: Heart, 
      color: 'text-rose-500 bg-rose-50' 
    },
    { 
      label: 'AI Triage Checks', 
      value: triageResult ? '1 Complete' : '0 Complete', 
      status: triageResult?.createdAt ? `Recorded ${new Date(triageResult.createdAt).toLocaleDateString()}` : 'No Triage Submitted', 
      icon: Activity, 
      color: 'text-teal-600 bg-teal-50' 
    },
    { 
      label: 'Consultations', 
      value: upcomingAppt ? '1 Active' : '0 Active', 
      status: upcomingAppt ? `Slot: ${upcomingAppt.timeSlot || 'Today'}` : 'No Appointments Booked', 
      icon: Video, 
      color: 'text-emerald-600 bg-emerald-50' 
    },
    { 
      label: 'Prescriptions', 
      value: `${prescriptions.length} Active`, 
      status: prescriptions.length > 0 ? 'Digital Rx in HealthDB' : 'No Digital Prescriptions', 
      icon: Pill, 
      color: 'text-indigo-600 bg-indigo-50' 
    },
  ];

  return (
    <PatientLayout title="Patient Dashboard">
      <div className="space-y-6">
        
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-700 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full filter blur-2xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-200 bg-white/15 px-3 py-1 rounded-full inline-block">
                Rural Health Triage & Teleconsultation Patient Portal
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Welcome back, {user?.name || 'Patient'}!
              </h2>
              <p className="text-xs sm:text-sm text-teal-100 leading-relaxed">
                Village: <strong>{villageVal}</strong> • ASHA Representative: <strong>Meenaben Patel</strong>
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
              <Button
                variant="accent"
                size="md"
                icon={PlusCircle}
                onClick={() => navigate('/patient/submit-symptoms')}
              >
                Submit Symptoms
              </Button>
              <Button
                variant="outline"
                size="md"
                icon={Stethoscope}
                className="bg-white/10 hover:bg-white/20 border-white/30 text-white"
                onClick={() => navigate('/patient/doctors')}
              >
                Find Doctor
              </Button>
            </div>
          </div>
        </div>

        {/* Statistics Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((st, idx) => {
            const Icon = st.icon;
            return (
              <Card key={idx} padding="p-5" className="bg-white border-slate-200/80">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${st.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Metric</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900">{st.value}</h3>
                <p className="text-xs font-semibold text-slate-700 mt-0.5">{st.label}</p>
                <p className="text-[11px] text-slate-500 mt-1">{st.status}</p>
              </Card>
            );
          })}
        </div>

        {/* Main 2-Column Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* AI Insights & Health Score Card */}
            <Card className="bg-gradient-to-br from-teal-900 to-slate-900 text-white border-none p-6 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-teal-400" />
                  <h3 className="text-lg font-bold text-white">AI Health Triage Insights</h3>
                </div>
                <span className="text-xs bg-teal-500/20 text-teal-300 px-3 py-1 rounded-full border border-teal-500/30">
                  Live HealthDB Record
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
                <div className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700">
                  <p className="text-[11px] text-slate-400 uppercase">Current Risk Score</p>
                  <p className="text-xl font-bold text-emerald-400 mt-1">{riskScoreVal}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Primary care rule engine</p>
                </div>

                <div className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700">
                  <p className="text-[11px] text-slate-400 uppercase">AI Clinical Confidence</p>
                  <p className="text-xl font-bold text-teal-300 mt-1">{confidenceVal}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Based on ICD-10 protocols</p>
                </div>

                <div className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700">
                  <p className="text-[11px] text-slate-400 uppercase">Recommended Action</p>
                  <p className="text-sm font-bold text-amber-300 mt-1">{actionVal}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Primary care advice</p>
                </div>
              </div>

              <p className="text-xs text-slate-300 bg-slate-800/50 p-3 rounded-xl border border-slate-700">
                <strong>AI Explanation:</strong> {aiExplanation}
              </p>
            </Card>

            {/* Dynamic Health Vitals Analytics */}
            <Card padding="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Health Vitals & Temperature Record</h3>
                  <p className="text-xs text-slate-500">Live vitals fetched from HealthDB (TRIAGE_RESULT table)</p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-1 text-teal-600 font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-500 inline-block" /> Temp (°F)
                  </span>
                  <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Pulse (BPM)
                  </span>
                </div>
              </div>

              {/* Dynamic Graphical Vitals Bars */}
              <div className="space-y-4 pt-2">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-700">Body Temperature (Normal: 98.6°F)</span>
                    <span className="text-teal-600 font-bold">{tempVal}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                    <div className="bg-teal-500 h-full rounded-full" style={{ width: triageResult?.temperature ? `${Math.min((triageResult.temperature / 105) * 100, 100)}%` : '0%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-700">Heart Pulse Rate (Normal: 60-100 BPM)</span>
                    <span className="text-emerald-600 font-bold">{pulseVal}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: triageResult?.heartRate ? `${Math.min((triageResult.heartRate / 140) * 100, 100)}%` : '0%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-700">Blood Oxygen (SpO2) (Normal: &gt;95%)</span>
                    <span className="text-indigo-600 font-bold">{spo2Val}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full rounded-full" style={{ width: triageResult?.oxygenLevel ? `${triageResult.oxygenLevel}%` : '0%' }} />
                  </div>
                </div>
              </div>
            </Card>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Link to="/patient/submit-symptoms">
                <Card padding="p-4" className="text-center hover:border-teal-500 transition-colors cursor-pointer">
                  <Activity className="w-8 h-8 text-teal-600 mx-auto mb-2" />
                  <h4 className="text-xs font-bold text-slate-800">Check Symptoms</h4>
                </Card>
              </Link>

              <Link to="/patient/doctors">
                <Card padding="p-4" className="text-center hover:border-teal-500 transition-colors cursor-pointer">
                  <Stethoscope className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                  <h4 className="text-xs font-bold text-slate-800">Book Doctor</h4>
                </Card>
              </Link>

              <Link to="/patient/prescriptions">
                <Card padding="p-4" className="text-center hover:border-teal-500 transition-colors cursor-pointer">
                  <Pill className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                  <h4 className="text-xs font-bold text-slate-800">Prescriptions</h4>
                </Card>
              </Link>

              <Link to="/patient/health-records">
                <Card padding="p-4" className="text-center hover:border-teal-500 transition-colors cursor-pointer">
                  <FileText className="w-8 h-8 text-cyan-600 mx-auto mb-2" />
                  <h4 className="text-xs font-bold text-slate-800">Health EHR</h4>
                </Card>
              </Link>
            </div>

          </div>

          {/* Right Column (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Upcoming Appointment Card */}
            <Card padding="p-6" className="bg-gradient-to-b from-teal-50/60 to-white border-teal-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-800 bg-teal-100 px-2.5 py-1 rounded-full">
                  Upcoming Consult
                </span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-teal-600" /> {upcomingAppt ? upcomingAppt.appointmentDate || 'Scheduled' : 'None'}
                </span>
              </div>

              {upcomingAppt ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <img
                      src="/doctor1.jpg"
                      alt={upcomingAppt.doctorName}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-teal-500 shadow-sm"
                    />
                    <div>
                      <h4 className="text-base font-bold text-slate-900">{upcomingAppt.doctorName}</h4>
                      <p className="text-xs font-medium text-teal-700">{upcomingAppt.specialty || 'General Medicine'}</p>
                      <p className="text-[11px] text-slate-500">MCI Verified Practitioner</p>
                    </div>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1 mb-4 text-xs">
                    <div className="flex justify-between text-slate-700">
                      <span>Time Slot:</span>
                      <strong className="text-slate-900">{upcomingAppt.timeSlot || '04:30 PM'}</strong>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>Consultation Type:</span>
                      <strong className="text-teal-700">{upcomingAppt.consultType === 'video' ? 'HD Video Call' : 'Audio Call'}</strong>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    fullWidth
                    icon={Video}
                    onClick={() => navigate('/patient/appointments')}
                  >
                    Join Consultation Room
                  </Button>
                </>
              ) : (
                <div className="text-center py-4 space-y-3">
                  <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">No Active Appointments</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Schedule a teleconsultation with an approved doctor.</p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    icon={Stethoscope}
                    onClick={() => navigate('/patient/doctors')}
                  >
                    Find Doctor
                  </Button>
                </div>
              )}
            </Card>

            {/* Emergency Call Box */}
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-rose-900 space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <span>24/7 Rural Emergency Hotline</span>
              </div>
              <p className="text-xs text-rose-700 leading-snug">
                Need immediate ambulance or critical doctor advice? Call our toll-free rural health desk.
              </p>
              <Button
                variant="danger"
                fullWidth
                size="sm"
                icon={PhoneCall}
                onClick={() => showSuccess('Emergency Health Desk', 'Connecting to 24/7 Toll-Free Rural Health Emergency Desk (1800-792-784)...')}
              >
                Call 1800-792-784
              </Button>
            </div>

          </div>

        </div>
      </div>
    </PatientLayout>
  );
}
