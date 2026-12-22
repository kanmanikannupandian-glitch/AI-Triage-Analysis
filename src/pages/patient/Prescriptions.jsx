import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Pill, Download, Clock, Stethoscope, ShieldCheck, CheckCircle2, UserCheck, FileText } from 'lucide-react';
import PatientLayout from '../../components/PatientLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { prescriptionApi, sanitizeId } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { showSuccess } from '../../utils/sweetalert';

export default function Prescriptions() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const rawId = user?.id || user?.userId || user?.patientId;
    if (rawId) {
      const cleanId = sanitizeId(rawId);
      setLoading(true);
      prescriptionApi.getPatientPrescriptions(cleanId)
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setPrescriptions(data);
          } else {
            setPrescriptions([]);
          }
          setLoading(false);
        })
        .catch(() => {
          setPrescriptions([]);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleDownload = (id) => {
    showSuccess('Downloading Prescription PDF', `Generating official PDF document for digital prescription #${id}.`);
  };

  return (
    <PatientLayout title="Digital Prescriptions">
      <div className="space-y-6">
        
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Doctor Prescriptions & Dosage Guidelines</h2>
            <p className="text-xs text-slate-500">Electronically signed digital prescriptions stored in HealthDB.</p>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs font-bold text-slate-400">Loading digital prescriptions from HealthDB...</div>
        ) : prescriptions.length === 0 ? (
          <Card padding="p-12" className="text-center bg-white border-slate-200 space-y-3">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">No active digital prescriptions found</h3>
            <p className="text-xs text-slate-400">Issued prescriptions from completed teleconsultations will appear here.</p>
          </Card>
        ) : (
          <div className="space-y-6">
            {prescriptions.map((rx) => (
              <Card key={rx.id} padding="p-6" className="bg-white border-slate-200 space-y-4">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full">
                        Digital Rx Active
                      </span>
                      <code className="text-xs font-mono text-slate-500 font-bold">Rx ID: #{rx.id}</code>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">{rx.doctorName || 'Attending Practitioner'}</h3>
                    <p className="text-xs text-slate-500">Issued: {rx.issuedAt ? new Date(rx.issuedAt).toLocaleDateString() : 'Recent'}</p>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    icon={Download}
                    onClick={() => handleDownload(rx.id)}
                  >
                    Download Prescription PDF
                  </Button>
                </div>

                {/* Instructions */}
                <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700">
                  <strong>Doctor Advice & Instructions:</strong> {rx.instructions || 'Follow prescribed medication schedule.'}
                </div>

                {/* Prescribed Medicine List */}
                <div className="p-4 bg-teal-50/50 border border-teal-100 rounded-2xl space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 text-teal-900 font-bold">
                    <Pill className="w-4 h-4 text-teal-600" />
                    <span>Prescribed Medications & Dosage:</span>
                  </div>
                  <p className="text-slate-800 font-medium pl-5">{rx.medicinesJson || 'No medicines specified.'}</p>
                </div>

              </Card>
            ))}
          </div>
        )}

      </div>
    </PatientLayout>
  );
}
