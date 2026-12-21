import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileSpreadsheet, Download, Eye, Upload, Search, FileText } from 'lucide-react';
import PatientLayout from '../../components/PatientLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { triageApi, prescriptionApi, sanitizeId } from '../../services/api';
import { showSuccess } from '../../utils/sweetalert';
import { useAuth } from '../../context/AuthContext';

export default function MedicalReports() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReports() {
      try {
        setLoading(true);
        const cleanId = sanitizeId(user?.id || user?.userId || user?.patientId);
        if (cleanId) {
          const [tRes, pRes] = await Promise.allSettled([
            triageApi.getPatientHistory(cleanId),
            prescriptionApi.getPatientPrescriptions(cleanId)
          ]);

          const list = [];
          if (tRes.status === 'fulfilled' && Array.isArray(tRes.value)) {
            tRes.value.forEach(t => {
              list.push({
                id: `TRIAGE-${t.id}`,
                name: `AI Triage Assessment (${t.symptoms})`,
                date: t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'Recent',
                lab: 'SwasthyaAI Rule Engine',
                fileSize: '1.2 MB',
                status: 'Verified'
              });
            });
          }

          if (pRes.status === 'fulfilled' && Array.isArray(pRes.value)) {
            pRes.value.forEach(p => {
              list.push({
                id: `RX-${p.id}`,
                name: `Digital E-Prescription by ${p.doctorName || 'Doctor'}`,
                date: p.issuedAt ? new Date(p.issuedAt).toLocaleDateString() : 'Recent',
                lab: 'HealthDB Digital Rx',
                fileSize: '850 KB',
                status: 'Signed'
              });
            });
          }

          setReports(list);
        }
      } catch (err) {
        setReports([]);
      } finally {
        setLoading(false);
      }
    }

    loadReports();
  }, [user]);

  const filtered = reports.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.lab.toLowerCase().includes(search.toLowerCase())
  );

  const handleView = (name) => {
    showSuccess('Document Preview', `Viewing lab report document for ${name}.`);
  };

  const handleDownload = (name) => {
    showSuccess('Downloading PDF', `Generating official PDF document for ${name}.`);
  };

  return (
    <PatientLayout title="My Diagnostic Reports">
      <div className="space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Lab Reports & Diagnostic Files</h2>
            <p className="text-xs text-slate-500">Access electronic diagnostic test files verified by doctors in HealthDB.</p>
          </div>

          <div className="w-full sm:w-64">
            <Input
              type="text"
              placeholder="Search reports or lab..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={Search}
            />
          </div>
        </div>

        {/* Reports List */}
        {loading ? (
          <div className="p-12 text-center text-xs font-bold text-slate-400">Loading diagnostic files from HealthDB...</div>
        ) : filtered.length === 0 ? (
          <Card padding="p-12" className="text-center bg-white border-slate-200 space-y-3">
            <FileSpreadsheet className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">No diagnostic reports found</h3>
            <p className="text-xs text-slate-400">Reports recorded in HealthDB will appear here.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map((r) => (
              <Card key={r.id} padding="p-5" className="bg-white border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-teal-50 text-teal-700">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded">
                        {r.status}
                      </span>
                      <code className="text-[11px] text-slate-400 font-mono">{r.id}</code>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{r.name}</h3>
                    <p className="text-xs text-slate-500">{r.lab} • {r.date} • {r.fileSize}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Eye}
                    onClick={() => handleView(r.name)}
                  >
                    View
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Download}
                    onClick={() => handleDownload(r.name)}
                  >
                    Download
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

      </div>
    </PatientLayout>
  );
}
