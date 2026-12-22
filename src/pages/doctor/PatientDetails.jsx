import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User,
  Activity,
  AlertTriangle,
  Pill,
  FileText,
  Video,
  ShieldCheck,
  Phone,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import DoctorLayout from '../../components/DoctorLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { patientApi, triageApi, sanitizeId } from '../../services/api';

export default function PatientDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const patientIdFromState = location.state?.patientId || 1;

  const [patient, setPatient] = useState(null);
  const [triage, setTriage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEhrData() {
      try {
        setLoading(true);
        const cleanId = sanitizeId(patientIdFromState);
        if (cleanId) {
          const [pData, tData] = await Promise.allSettled([
            patientApi.getById(cleanId),
            triageApi.getLatestResult(cleanId)
          ]);

          if (pData.status === 'fulfilled') setPatient(pData.value);
          if (tData.status === 'fulfilled') setTriage(tData.value);
        }
      } catch (err) {
      } finally {
        setLoading(false);
      }
    }

    loadEhrData();
  }, [patientIdFromState]);

  const initials = patient?.name ? patient.name.split(' ').map(n => n[0]).join('').substring(0, 2) : 'PT';

  return (
    <DoctorLayout title="Patient Electronic Health Record (EHR)">
      <div className="space-y-6">
        
        {/* Patient Profile Banner */}
        <Card className="bg-white border-slate-200 p-6">
          {loading ? (
            <div className="p-8 text-center text-xs font-bold text-slate-400">Loading EHR Record from HealthDB...</div>
          ) : (
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
                  {initials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-bold text-slate-900">{patient?.name || `Patient #${patientIdFromState}`}</h2>
                    <span className="bg-rose-100 text-rose-800 text-xs font-bold px-2 py-0.5 rounded">
                      Blood Group: {patient?.bloodGroup || 'O+'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Patient ID: <code className="text-teal-700 font-mono">#{patient?.id || patientIdFromState}</code> • {patient?.age || 'N/A'} Yrs • {patient?.gender || 'N/A'} • {patient?.village || 'Rural District'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Contact: {patient?.phone || 'Registered in HealthDB'}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="accent"
                  size="md"
                  icon={Video}
                  onClick={() => navigate('/doctor/consultation', { state: { appointment: { patientId: patient?.id, patientName: patient?.name } } })}
                >
                  Launch Teleconsultation
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* AI Symptom Triage History */}
        <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-teal-600" />
              <h3 className="text-base font-bold text-slate-900">Latest AI Symptom Assessment</h3>
            </div>
            {triage?.severity && (
              <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                triage.severity === 'HIGH' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                Severity: {triage.severity}
              </span>
            )}
          </div>

          {triage ? (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
              <p className="text-slate-800">
                <strong>Reported Symptoms:</strong> {triage.symptoms}
              </p>
              <p className="text-slate-700">
                <strong>AI Diagnostic Match:</strong> {triage.suggestedAction} (Risk Score: {triage.riskScore}/100).
              </p>
              <p className="text-slate-500">
                <strong>Recorded Timestamp:</strong> {triage.createdAt ? new Date(triage.createdAt).toLocaleString() : 'Recent'}
              </p>
            </div>
          ) : (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-400 font-semibold">
              No recent AI triage assessment submitted by patient.
            </div>
          )}
        </Card>

      </div>
    </DoctorLayout>
  );
}
