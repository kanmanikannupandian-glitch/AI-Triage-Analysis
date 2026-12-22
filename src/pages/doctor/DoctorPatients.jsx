import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Search, Filter, Eye, Video, FileText, ShieldCheck, User } from 'lucide-react';
import DoctorLayout from '../../components/DoctorLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { patientApi } from '../../services/api';

export default function DoctorPatients() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPatients() {
      try {
        setLoading(true);
        const data = await patientApi.getAll();
        setPatients(Array.isArray(data) ? data : []);
      } catch (err) {
        setPatients([]);
      } finally {
        setLoading(false);
      }
    }

    loadPatients();
  }, []);

  const filteredPatients = patients.filter((p) => {
    const nameStr = p.name || `Patient #${p.id}`;
    return nameStr.toLowerCase().includes(search.toLowerCase()) || String(p.id).includes(search);
  });

  return (
    <DoctorLayout title="Patient Directory & Management">
      <div className="space-y-6">
        
        {/* Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-80">
            <Input
              placeholder="Search by patient name or ID..."
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Responsive Patients Table */}
        <Card padding="p-0" className="bg-white border-slate-200 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs font-bold text-slate-400">Loading patients directory from HealthDB...</div>
          ) : filteredPatients.length === 0 ? (
            <div className="p-8 text-center text-xs font-bold text-slate-400">No registered patients found in HealthDB.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white font-bold">
                    <th className="p-4">Patient Name & ID</th>
                    <th className="p-4">Age / Gender</th>
                    <th className="p-4">Village / Location</th>
                    <th className="p-4">Blood Group</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPatients.map((pt) => (
                    <tr key={pt.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-slate-900 text-sm">{pt.name || `Patient #${pt.id}`}</div>
                        <code className="text-[11px] text-teal-700 font-mono">Patient ID: #{pt.id}</code>
                      </td>
                      <td className="p-4 text-slate-700 font-medium">{pt.age ? `${pt.age} Yrs` : 'N/A'} / {pt.gender || 'N/A'}</td>
                      <td className="p-4 text-slate-600">{pt.village || pt.address || 'Rural District'}</td>
                      <td className="p-4">
                        <span className="bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded text-[11px]">
                          {pt.bloodGroup || 'O+'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            icon={Video}
                            onClick={() => navigate('/doctor/consultation', { state: { appointment: { patientId: pt.id, patientName: pt.name } } })}
                          >
                            Consult
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

      </div>
    </DoctorLayout>
  );
}
