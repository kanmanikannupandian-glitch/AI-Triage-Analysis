import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Stethoscope, ShieldCheck, Award, Building, MapPin, Save, CheckCircle2, Phone, Mail } from 'lucide-react';
import DoctorLayout from '../../components/DoctorLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';

export default function DoctorProfile() {
  const [saved, setSaved] = useState(false);
  const [docProfile, setDocProfile] = useState({
    name: 'Dr. Anita Verma',
    email: 'dr.anita@civilhospital.org',
    phone: '+91 98765 43210',
    mci: 'MCI-2021-98420',
    qualification: 'MBBS, MD (Internal Medicine)',
    specialty: 'General Medicine',
    experience: '12',
    hospital: 'District Civil Hospital, Anand',
    address: 'Civil Hospital Road, Anand District, Gujarat',
  });

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <DoctorLayout title="Doctor Profile & Credentials">
      <div className="space-y-6">
        
        {/* Profile Card Header */}
        <Card className="bg-white border-slate-200 p-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src="/doctor1.jpg"
                alt="Dr. Anita Verma"
                className="w-20 h-20 rounded-3xl object-cover border-2 border-teal-500 shadow-md shrink-0"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold text-slate-900">{docProfile.name}</h2>
                  <span className="text-xs bg-teal-100 text-teal-800 font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-600" /> Admin Verified Doctor
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">{docProfile.qualification} • {docProfile.specialty}</p>
                <p className="text-[11px] text-teal-700 font-mono mt-0.5">MCI Lic: {docProfile.mci} • {docProfile.experience} Yrs Exp</p>
              </div>
            </div>

            <Button variant="primary" icon={Save} onClick={handleSave}>
              Save Profile
            </Button>
          </div>
        </Card>

        {saved && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Doctor profile credentials updated successfully.</span>
          </div>
        )}

        {/* Edit Form */}
        <form onSubmit={handleSave} className="space-y-6">
          <Card padding="p-6" className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100">
              Practitioner Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name with Title"
                value={docProfile.name}
                onChange={(e) => setDocProfile({ ...docProfile, name: e.target.value })}
              />
              <Input
                label="Email Address"
                value={docProfile.email}
                onChange={(e) => setDocProfile({ ...docProfile, email: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Medical Registration / License"
                value={docProfile.mci}
                onChange={(e) => setDocProfile({ ...docProfile, mci: e.target.value })}
              />
              <Input
                label="Qualifications"
                value={docProfile.qualification}
                onChange={(e) => setDocProfile({ ...docProfile, qualification: e.target.value })}
              />
              <Input
                label="Specialization"
                value={docProfile.specialty}
                onChange={(e) => setDocProfile({ ...docProfile, specialty: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Hospital / Clinic"
                value={docProfile.hospital}
                onChange={(e) => setDocProfile({ ...docProfile, hospital: e.target.value })}
              />
              <Input
                label="Address"
                value={docProfile.address}
                onChange={(e) => setDocProfile({ ...docProfile, address: e.target.value })}
              />
            </div>
          </Card>
        </form>

      </div>
    </DoctorLayout>
  );
}
