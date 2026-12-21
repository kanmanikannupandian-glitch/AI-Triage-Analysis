import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Search, UserX, UserCheck, Eye, ShieldCheck, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { patientApi } from '../../services/api';
import { showSuccess, showError, showConfirm } from '../../utils/sweetalert';

export default function PatientsManagement() {
  const [search, setSearch] = useState('');
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPatients = async () => {
    try {
      setLoading(true);
      const res = await patientApi.getAll();
      if (Array.isArray(res)) {
        const mapped = res.map((p) => {
          let displayName = p.name;
          if (!displayName || displayName.trim() === '' || displayName.startsWith('Patient #')) {
            if (p.email && p.email.includes('@')) {
              const prefix = p.email.split('@')[0];
              displayName = prefix.charAt(0).toUpperCase() + prefix.slice(1);
            } else {
              displayName = `Patient ${p.id}`;
            }
          }

          const rawStatus = (p.status || 'Active').trim();
          const displayStatus = rawStatus.equalsIgnoreCase ? (rawStatus.equalsIgnoreCase('SUSPENDED') ? 'Suspended' : 'Active') : (rawStatus.toLowerCase() === 'suspended' ? 'Suspended' : 'Active');

          return {
            id: `SWA-2026-${p.id || '101'}`,
            rawId: p.id,
            name: displayName,
            email: p.email || 'patient@swasthya.org',
            phone: p.phone || '+91 98765 43210',
            village: p.village || 'Anandpur',
            registeredDate: p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'Jan 15, 2026',
            status: displayStatus,
          };
        });
        setPatients(mapped);
      }
    } catch (err) {
      console.error("Failed to fetch patients from DB:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const toggleStatus = async (patient) => {
    const newStatus = patient.status === 'Active' ? 'Suspended' : 'Active';
    const actionVerb = newStatus === 'Suspended' ? 'suspend' : 'enable';
    
    const confirmed = await showConfirm(
      `${newStatus === 'Suspended' ? 'Suspend' : 'Enable'} Patient Account?`,
      `Are you sure you want to ${actionVerb} access for ${patient.name}?`,
      `${newStatus === 'Suspended' ? 'Suspend' : 'Enable'} Account`,
      'warning'
    );
    if (!confirmed) return;

    try {
      setLoading(true);
      await patientApi.updateStatus(patient.rawId, newStatus, patient.email);
      await loadPatients();
      showSuccess(
        `Account ${newStatus}`,
        `Patient account for ${patient.name} has been ${newStatus.toLowerCase()} and saved to HealthDB.`
      );
    } catch (err) {
      console.error('Failed to update status in DB:', err);
      showError('Update Failed', 'Failed to update patient status in database.');
      setLoading(false);
    }
  };

  const handleDelete = async (patient) => {
    const confirmed = await showConfirm(
      'Delete Patient Account?',
      `Are you sure you want to permanently delete account for ${patient.name}? This action cannot be undone.`,
      'Permanently Delete',
      'warning'
    );
    if (!confirmed) return;

    try {
      setLoading(true);
      await patientApi.deletePatient(patient.rawId, patient.email);
      await loadPatients();
      showSuccess('Patient Deleted', `Patient account for ${patient.name} has been permanently deleted from HealthDB.`);
    } catch (err) {
      console.error('Failed to delete patient from DB:', err);
      showError('Delete Failed', 'Failed to delete patient account from database.');
      setLoading(false);
    }
  };

  const filtered = patients.filter((p) =>
    (p.name || '').toLowerCase().includes(search.toLowerCase()) || (p.id || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="Patients Control Directory">
      <div className="space-y-6">
        
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-80">
            <Input
              placeholder="Search patient by name or ID..."
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <Card padding="p-0" className="bg-white border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white font-bold">
                  <th className="p-4">Patient ID & Name</th>
                  <th className="p-4">Contact Info</th>
                  <th className="p-4">Village</th>
                  <th className="p-4">Registration Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-400">
                      {loading ? 'Loading patient records from HealthDB...' : 'No patient records found.'}
                    </td>
                  </tr>
                ) : (
                  filtered.map((pt) => (
                    <tr key={pt.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-slate-900 text-sm">
                          {pt.name}
                        </div>
                        <code className="text-[11px] text-teal-700 font-mono">{pt.id}</code>
                      </td>
                      <td className="p-4">
                        <div className="text-slate-800 font-medium">{pt.email}</div>
                        <div className="text-slate-500 text-[11px]">{pt.phone}</div>
                      </td>
                      <td className="p-4 text-slate-700 font-semibold">{pt.village}</td>
                      <td className="p-4 text-slate-500">{pt.registeredDate}</td>
                      <td className="p-4">
                        <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${
                          pt.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {pt.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant={pt.status === 'Active' ? 'danger' : 'primary'}
                            size="sm"
                            icon={pt.status === 'Active' ? UserX : UserCheck}
                            onClick={() => toggleStatus(pt)}
                          >
                            {pt.status === 'Active' ? 'Suspend' : 'Enable'} Account
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            icon={Trash2}
                            onClick={() => handleDelete(pt)}
                          >
                            Delete
                          </Button>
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
