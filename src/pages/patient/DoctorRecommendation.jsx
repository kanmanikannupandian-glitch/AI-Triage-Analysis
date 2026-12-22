import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Stethoscope,
  Star,
  Clock,
  Calendar,
  ShieldCheck,
  Search,
  UserCheck,
  AlertCircle
} from 'lucide-react';
import PatientLayout from '../../components/PatientLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { doctorApi } from '../../services/api';

export default function DoctorRecommendation() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorApi.getVerifiedDoctors()
      .then((data) => {
        setDoctors(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setDoctors([]);
        setLoading(false);
      });
  }, []);

  const filteredDoctors = doctors.filter((doc) => {
    const nameMatch = (doc.name || '').toLowerCase().includes(search.toLowerCase());
    const specMatch = (doc.specialty || '').toLowerCase().includes(search.toLowerCase());
    const matchesSearch = nameMatch || specMatch;
    const matchesSpecialty = selectedSpecialty === 'All' || (doc.specialty && doc.specialty.includes(selectedSpecialty));
    return matchesSearch && matchesSpecialty;
  });

  return (
    <PatientLayout title="Recommended Doctors">
      <div className="space-y-6">
        
        {/* Header banner */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-xs font-semibold mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
              <span>Admin Verified Medical Practitioners (HealthDB)</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Recommended Doctors for Your Triage</h2>
            <p className="text-xs text-slate-500 mt-1">
              Select a verified practitioner to schedule a low-bandwidth HD video or audio teleconsultation.
            </p>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
          <div className="w-full sm:w-72">
            <Input
              type="text"
              placeholder="Search doctor by name or specialty..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={Search}
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
            {['All', 'General Medicine', 'Pediatrics', 'Gynecology', 'Cardiology'].map((spec) => (
              <button
                key={spec}
                onClick={() => setSelectedSpecialty(spec)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedSpecialty === spec
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>

        {/* Doctor Grid */}
        {loading ? (
          <div className="p-12 text-center text-xs font-bold text-slate-400">Loading verified doctors from HealthDB...</div>
        ) : filteredDoctors.length === 0 ? (
          <Card padding="p-12" className="text-center bg-white border-slate-200 space-y-3">
            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">No verified practitioners found</h3>
            <p className="text-xs text-slate-400">No active doctors match your filter in the HealthDB directory.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map((doc) => (
              <Card key={doc.id} padding="p-6" className="bg-white border-slate-200 hover:border-teal-500 transition-all flex flex-col justify-between space-y-4">
                
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-800 font-extrabold text-xl flex items-center justify-center">
                      {doc.name ? doc.name.replace('Dr. ', '').split(' ').map(n => n[0]).join('').substring(0, 2) : 'DR'}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full">
                      ★ {doc.rating || '4.9'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">{doc.name}</h3>
                    <p className="text-xs font-semibold text-teal-700">{doc.specialty}</p>
                    <p className="text-xs text-slate-500 mt-1">{doc.degree || 'MBBS, MD'} • {doc.experience || '10+ Yrs Exp'}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{doc.hospital || 'District Civil Hospital'}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Fee</span>
                    <span className="text-sm font-extrabold text-slate-900">{doc.fee || '₹150'}</span>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    icon={Calendar}
                    onClick={() => navigate('/patient/book-appointment', { state: { doctor: doc } })}
                  >
                    Book Slot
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
