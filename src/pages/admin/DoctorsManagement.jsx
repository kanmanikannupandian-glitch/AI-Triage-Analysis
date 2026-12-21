import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Stethoscope, Search, ShieldCheck, UserX, UserCheck, Eye } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { doctorApi } from '../../services/api';
import { showSuccess, showError, showConfirm } from '../../utils/sweetalert';

export default function DoctorsManagement() {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [doctors, setDoctors] = useState([]);

  const loadDoctors = async () => {
    try {
      setLoading(true);
      const data = await doctorApi.getVerifiedDoctors();
      if (Array.isArray(data)) {
        const mapped = data.map((d) => {
          const rawStatus = (d.status || 'VERIFIED').toUpperCase();
          let displayStatus = 'Active';
          if (rawStatus === 'REJECTED' || rawStatus === 'SUSPENDED') {
            displayStatus = 'Suspended';
          }

          return {
            id: d.id,
            name: d.name,
            specialty: d.specialty || 'General Medicine',
            mci: d.mciNumber || 'MCI-2026-REG',
            email: d.email,
            hospital: d.hospital || 'District Civil Hospital',
            status: displayStatus,
            rawStatus: rawStatus,
            image: d.profilePhotoUrl || d.image || '/doctor1.jpg',
          };
        });
        setDoctors(mapped);
      }
    } catch (err) {
      console.error('Failed to fetch verified doctors from backend API:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const toggleStatus = async (id, currentStatus, name) => {
    const newStatus = currentStatus === 'Active' ? 'REJECTED' : 'APPROVED';
    const actionVerb = currentStatus === 'Active' ? 'suspend' : 'activate';

    const confirmed = await showConfirm(
      `${currentStatus === 'Active' ? 'Suspend' : 'Activate'} Doctor Account?`,
      `Are you sure you want to ${actionVerb} access for ${name || 'this doctor'}?`,
      `${currentStatus === 'Active' ? 'Suspend' : 'Activate'} Doctor`,
      'warning'
    );
    if (!confirmed) return;

    try {
      setLoading(true);
      await doctorApi.verifyDoctor(id, newStatus);
      await loadDoctors();
      showSuccess(
        `Doctor Account ${currentStatus === 'Active' ? 'Suspended' : 'Activated'}`,
        `Doctor account status for ${name || 'Doctor'} updated in HealthDB.`
      );
    } catch (err) {
      showError('Status Update Failed', err.message || 'Failed to update doctor status in backend.');
      setLoading(false);
    }
  };

  const filtered = doctors.filter(
    (d) =>
      (d.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (d.mci || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="Doctors Management Directory">
      <div className="space-y-6">
        
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-80">
            <Input
              placeholder="Search doctors by name, MCI..."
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
                  <th className="p-4">Doctor Name</th>
                  <th className="p-4">Specialty & License</th>
                  <th className="p-4">Hospital / Hub</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Account Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-slate-400">
                      {loading ? 'Loading verified doctors from database...' : 'No active verified doctors found.'}
                    </td>
                  </tr>
                ) : (
                  filtered.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={d.image} alt={d.name} className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0" />
                          <div>
                            <div className="font-bold text-slate-900 text-sm">{d.name}</div>
                            <p className="text-[11px] text-slate-500">{d.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{d.specialty}</div>
                        <code className="text-[11px] text-teal-700 font-mono">{d.mci}</code>
                      </td>
                      <td className="p-4 text-slate-700">{d.hospital}</td>
                      <td className="p-4">
                        <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${
                          d.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {d.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <Button
                          variant={d.status === 'Active' ? 'danger' : 'primary'}
                          size="sm"
                          icon={d.status === 'Active' ? UserX : UserCheck}
                          onClick={() => toggleStatus(d.id, d.status, d.name)}
                        >
                          {d.status === 'Active' ? 'Suspend' : 'Enable'} Account
                        </Button>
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
