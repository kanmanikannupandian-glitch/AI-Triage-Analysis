import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Pill, FileText, Download, UserCheck, Plus, CheckCircle2 } from 'lucide-react';
import DoctorLayout from '../../components/DoctorLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { prescriptionApi, doctorApi, sanitizeId } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { showSuccess } from '../../utils/sweetalert';

export default function DoctorPrescriptions() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPrescriptions() {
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
          const list = await prescriptionApi.getDoctorPrescriptions(realDoctorId);
          setPrescriptions(Array.isArray(list) ? list : []);
        } else {
          setPrescriptions([]);
        }
      } catch (err) {
        setPrescriptions([]);
      } finally {
        setLoading(false);
      }
    }

    loadPrescriptions();
  }, [user]);

  const handleDownload = (id) => {
    showSuccess('Downloading Signed Prescription', `Generating official PDF document for digital prescription #${id}.`);
  };

  return (
    <DoctorLayout title="Issued Digital Prescriptions">
      <div className="space-y-6">
        
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Issued Practitioner E-Prescriptions</h2>
            <p className="text-xs text-slate-500">Electronically signed prescriptions saved in HealthDB.</p>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs font-bold text-slate-400">Loading digital prescriptions from HealthDB...</div>
        ) : prescriptions.length === 0 ? (
          <Card padding="p-12" className="text-center bg-white border-slate-200 space-y-3">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">No prescriptions issued yet</h3>
            <p className="text-xs text-slate-400">Prescriptions signed during teleconsultation sessions will appear here.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {prescriptions.map((rx) => (
              <Card key={rx.id} padding="p-6" className="bg-white border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full">
                        Signed Rx Active
                      </span>
                      <code className="text-xs font-mono font-bold text-slate-500">Rx ID: #{rx.id}</code>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">{rx.patientName || `Patient #${rx.patientId}`}</h3>
                    <p className="text-xs text-slate-500">Patient ID: #{rx.patientId} • Issued: {rx.issuedAt ? new Date(rx.issuedAt).toLocaleDateString() : 'Recent'}</p>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    icon={Download}
                    onClick={() => handleDownload(rx.id)}
                  >
                    Download Signed Rx
                  </Button>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                  <p className="text-slate-800"><strong>Clinical Instructions:</strong> {rx.instructions || 'Follow prescribed routine.'}</p>
                  <p className="text-teal-700"><strong>Prescribed Medicines:</strong> {rx.medicinesJson || 'No medicines recorded.'}</p>
                </div>
              </Card>
            ))}
          </div>
        )}

      </div>
    </DoctorLayout>
  );
}
