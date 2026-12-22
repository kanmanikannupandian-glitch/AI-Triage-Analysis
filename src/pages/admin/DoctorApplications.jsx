import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  UserCheck,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  Award,
  Stethoscope
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { doctorApi } from '../../services/api';
import { showSuccess, showError, showConfirm, showPrompt } from '../../utils/sweetalert';

export default function DoctorApplications() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState([]);

  const loadDoctors = async () => {
    try {
      setLoading(true);
      const data = statusFilter === 'Pending'
        ? await doctorApi.getPendingApplications()
        : await doctorApi.getAllDoctors();

      if (Array.isArray(data)) {
        const mapped = data.map((d) => {
          const rawStatus = (d.status || 'PENDING').toUpperCase();
          let displayStatus = 'Pending';
          if (rawStatus === 'APPROVED' || rawStatus === 'VERIFIED') {
            displayStatus = 'Approved';
          } else if (rawStatus === 'REJECTED') {
            displayStatus = 'Rejected';
          }

          return {
            id: d.id,
            name: d.name,
            email: d.email,
            phone: d.phone || '+91 98765 43210',
            mci: d.mciNumber || d.mci || 'MCI-2026-REG',
            qualification: d.degree || 'MBBS',
            specialty: d.specialty || 'General Medicine',
            experience: d.experience || '5 Years',
            hospital: d.hospital || 'District Hospital',
            status: displayStatus,
            rawStatus: rawStatus,
            image: d.profilePhotoUrl || d.image || '/doctor1.jpg',
          };
        });

        const filteredList = statusFilter === 'Pending'
          ? mapped.filter(item => item.rawStatus === 'PENDING')
          : mapped;

        setApplications(filteredList);
      }
    } catch (err) {
      console.error('Failed to fetch doctor applications from backend API:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, [statusFilter]);

  const handleApproveQuick = async (app) => {
    const confirmed = await showConfirm(
      'Approve Doctor Application?',
      `Are you sure you want to approve and activate the medical license for ${app.name} (${app.email})?`,
      'Approve Doctor',
      'question'
    );
    if (!confirmed) return;

    try {
      setLoading(true);
      await doctorApi.verifyDoctor(app.id, 'APPROVED', app.email);
      await loadDoctors();
      showSuccess(
        'Doctor Approved!',
        `Doctor application for ${app.name} has been approved and persisted to HealthDB.`
      );
    } catch (err) {
      setLoading(false);
      showError('Approval Failed', err.message || 'Unable to update doctor status in backend.');
    }
  };

  const handleRejectQuick = async (app) => {
    const reason = await showPrompt(
      'Reject Doctor Application',
      'Enter rejection reason for doctor license...',
      'Reject Application'
    );
    if (reason) {
      try {
        setLoading(true);
        await doctorApi.verifyDoctor(app.id, 'REJECTED', app.email);
        await loadDoctors();
        showSuccess(
          'Application Rejected',
          `Doctor application for ${app.name} has been marked REJECTED.`
        );
      } catch (err) {
        setLoading(false);
        showError('Rejection Failed', err.message || 'Unable to update doctor status in backend.');
      }
    }
  };

  const filtered = applications.filter((app) => {
    const matchesSearch =
      (app.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (app.mci || '').toLowerCase().includes(search.toLowerCase()) ||
      (app.specialty || '').toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  return (
    <AdminLayout title="Doctor Onboarding Applications">
      <div className="space-y-6">
        
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-80">
            <Input
              placeholder="Search by doctor, MCI license, specialty..."
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-semibold text-slate-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white text-xs text-slate-800 font-medium py-2.5 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500"
            >
              <option value="Pending">Pending Applications Only</option>
              <option value="All">All Doctor Submissions</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <Card padding="p-0" className="bg-white border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white font-bold">
                  <th className="p-4">Practitioner Details</th>
                  <th className="p-4">Medical License No.</th>
                  <th className="p-4">Qualifications & Specialty</th>
                  <th className="p-4">Experience</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Verification Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-400">
                      {loading ? 'Loading pending doctor applications from database...' : 'No pending doctor applications found.'}
                    </td>
                  </tr>
                ) : (
                  filtered.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={app.image}
                            alt={app.name}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <div className="font-bold text-slate-900 text-sm">{app.name}</div>
                            <p className="text-[11px] text-slate-500">{app.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 font-mono font-bold text-teal-700">{app.mci}</td>

                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{app.specialty}</div>
                        <p className="text-[11px] text-slate-500">{app.qualification}</p>
                      </td>

                      <td className="p-4 text-slate-700 font-medium">{app.experience}</td>

                      <td className="p-4">
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          app.status === 'Approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : app.status === 'Pending'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {app.status}
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            icon={Eye}
                            onClick={() => navigate('/admin/doctor-verification', { state: { application: app } })}
                          >
                            Verify Documents
                          </Button>

                          {app.status === 'Pending' && (
                            <>
                              <Button
                                variant="primary"
                                size="sm"
                                icon={CheckCircle2}
                                onClick={() => handleApproveQuick(app)}
                              >
                                Approve
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                icon={XCircle}
                                onClick={() => handleRejectQuick(app)}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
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
