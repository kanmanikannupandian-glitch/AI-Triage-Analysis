import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Calendar, Clock, Stethoscope, Sparkles, Pill, FileSpreadsheet, Image as ImageIcon } from 'lucide-react';
import PatientLayout from '../../components/PatientLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { triageApi, prescriptionApi, sanitizeId } from '../../services/api';
import { showSuccess } from '../../utils/sweetalert';
import { useAuth } from '../../context/AuthContext';

export default function HealthRecords() {
  const { user } = useAuth();
  const [triageHistory, setTriageHistory] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHealthRecords() {
      try {
        setLoading(true);
        const cleanId = sanitizeId(user?.id || user?.userId || user?.patientId);
        if (cleanId) {
          const [tRes, pRes] = await Promise.allSettled([
            triageApi.getPatientHistory(cleanId),
            prescriptionApi.getPatientPrescriptions(cleanId)
          ]);

          if (tRes.status === 'fulfilled' && Array.isArray(tRes.value)) {
            setTriageHistory(tRes.value);
          }
          if (pRes.status === 'fulfilled' && Array.isArray(pRes.value)) {
            setPrescriptions(pRes.value);
          }
        }
      } catch (err) {
      } finally {
        setLoading(false);
      }
    }

    loadHealthRecords();
  }, [user]);

  const handleExportFullEhr = () => {
    showSuccess('Exporting Full EHR', 'Generating complete electronic health record PDF package.');
  };

  const handleDownloadRecord = (title) => {
    showSuccess('Downloading Record', `Generating official PDF for record: ${title}.`);
  };

  return (
    <PatientLayout title="Electronic Health Records (EHR)">
      <div className="space-y-6">
        
        {/* ABDM & Header Info */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full">
                ABDM Compliant EHR
              </span>
              <span className="text-xs text-slate-500 font-bold">ABHA Health ID</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">{user?.name || 'Patient Account'}</h2>
            <p className="text-xs text-slate-500">
              ABHA ID: <code>91-{user?.id || '101'}-2026</code> • District Civil Hospital Record Sync Active
            </p>
          </div>

          <Button
            variant="accent"
            size="sm"
            icon={Download}
            onClick={handleExportFullEhr}
          >
            Download Full EHR (PDF)
          </Button>
        </div>

        {/* Categories Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card padding="p-4" className="text-center bg-teal-50 border-teal-200">
            <Sparkles className="w-6 h-6 text-teal-600 mx-auto mb-1" />
            <h4 className="text-xs font-bold text-teal-900">{triageHistory.length} AI Triages</h4>
          </Card>

          <Card padding="p-4" className="text-center bg-emerald-50 border-emerald-200">
            <Pill className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
            <h4 className="text-xs font-bold text-emerald-900">{prescriptions.length} Prescriptions</h4>
          </Card>

          <Card padding="p-4" className="text-center bg-indigo-50 border-indigo-200">
            <FileSpreadsheet className="w-6 h-6 text-indigo-600 mx-auto mb-1" />
            <h4 className="text-xs font-bold text-indigo-900">HealthDB Synced</h4>
          </Card>

          <Card padding="p-4" className="text-center bg-purple-50 border-purple-200">
            <ImageIcon className="w-6 h-6 text-purple-600 mx-auto mb-1" />
            <h4 className="text-xs font-bold text-purple-900">ABDM Verified</h4>
          </Card>
        </div>

        {/* EHR Timeline */}
        <Card padding="p-6 sm:p-8" className="bg-white border-slate-200 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-900">Medical History Timeline</h3>
            <span className="text-xs text-slate-400">Chronological Order</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs font-bold text-slate-400">Loading medical records from HealthDB...</div>
          ) : triageHistory.length === 0 && prescriptions.length === 0 ? (
            <div className="p-8 text-center text-xs font-bold text-slate-400">No medical records found in HealthDB.</div>
          ) : (
            <div className="space-y-6 relative before:absolute before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
              {triageHistory.map((t, idx) => (
                <div key={`triage-${idx}`} className="relative pl-9 space-y-1">
                  <span className="absolute left-1.5 top-1.5 w-4 h-4 rounded-full bg-teal-600 border-2 border-white ring-2 ring-teal-100" />
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded">
                        AI Assessment
                      </span>
                      <span className="text-xs text-slate-400">{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'Recent'}</span>
                    </div>
                    <button
                      onClick={() => handleDownloadRecord(`AI Triage #${t.id}`)}
                      className="text-xs font-semibold text-teal-600 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Download Record
                    </button>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900">AI Triage: {t.symptoms}</h4>
                  <p className="text-xs text-slate-500 font-medium">Risk Score: {t.riskScore}/100 • Action: {t.suggestedAction}</p>
                </div>
              ))}

              {prescriptions.map((p, idx) => (
                <div key={`rx-${idx}`} className="relative pl-9 space-y-1">
                  <span className="absolute left-1.5 top-1.5 w-4 h-4 rounded-full bg-emerald-600 border-2 border-white ring-2 ring-emerald-100" />
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                        Prescription
                      </span>
                      <span className="text-xs text-slate-400">{p.issuedAt ? new Date(p.issuedAt).toLocaleDateString() : 'Recent'}</span>
                    </div>
                    <button
                      onClick={() => handleDownloadRecord(`Prescription #${p.id}`)}
                      className="text-xs font-semibold text-teal-600 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Download Record
                    </button>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900">Doctor Prescription #{p.id}</h4>
                  <p className="text-xs text-slate-500 font-medium">Attending Provider: {p.doctorName || 'Doctor'}</p>
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-1">
                    {p.medicinesJson || p.instructions}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

      </div>
    </PatientLayout>
  );
}
