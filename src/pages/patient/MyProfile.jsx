import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Heart, AlertCircle, Phone, MapPin, Save, ShieldCheck, Pill, Activity, CheckCircle2 } from 'lucide-react';
import PatientLayout from '../../components/PatientLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { useAuth } from '../../context/AuthContext';
import { patientApi, sanitizeId } from '../../services/api';
import { showError, showSuccess } from '../../utils/sweetalert';

export default function MyProfile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [patientDbId, setPatientDbId] = useState(null);

  const [profile, setProfile] = useState({
    fullName: user?.name || 'Patient',
    age: '42',
    gender: 'Female',
    email: user?.email || '',
    phone: '+91 98765 43210',
    bloodGroup: 'B+',
    village: 'Anandpur',
    district: 'Anand',
    state: 'Gujarat',
    pincode: '388001',
    medicalHistory: 'Mild Hypertension, Seasonal Asthma',
    allergies: 'Penicillin',
    currentMedication: 'Multivitamins',
    emergencyContactName: 'Family Contact',
    emergencyContactPhone: '+91 94280 11223',
    emergencyRelation: 'Spouse',
  });

  useEffect(() => {
    const rawId = user?.id || user?.userId || user?.patientId;
    if (rawId) {
      const cleanId = sanitizeId(rawId);
      patientApi.getProfile(cleanId)
        .then((pData) => {
          if (pData) {
            setPatientDbId(pData.id || cleanId);
            setProfile((prev) => ({
              ...prev,
              fullName: pData.name || user?.name || prev.fullName,
              email: pData.email || user?.email || prev.email,
              phone: pData.phone || prev.phone,
              age: pData.age ? String(pData.age) : prev.age,
              gender: pData.gender || prev.gender,
              bloodGroup: pData.bloodGroup || prev.bloodGroup,
              village: pData.village || prev.village,
              district: pData.district || prev.district,
            }));
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    const targetId = patientDbId || sanitizeId(user?.id || user?.userId || 1);

    const updatePayload = {
      name: profile.fullName,
      email: profile.email,
      phone: profile.phone,
      age: parseInt(profile.age) || 40,
      gender: profile.gender,
      bloodGroup: profile.bloodGroup,
      village: profile.village,
      district: profile.district,
    };

    try {
      await patientApi.updateProfile(targetId, updatePayload);
      setLoading(false);
      showSuccess('Profile Saved', 'Your patient profile details have been updated in HealthDB.');
    } catch (err) {
      setLoading(false);
      const errMsg = err.response?.data?.error || err.message || 'Unable to update patient profile in database.';
      showError('Save Failed', errMsg);
    }
  };

  return (
    <PatientLayout title="My Patient Profile">
      <div className="space-y-6">
        
        {/* Top Header Card */}
        <Card className="bg-white border-slate-200 p-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-teal-600 to-emerald-500 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-teal-600/30">
                {profile.fullName ? profile.fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'PT'}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{profile.fullName}</h2>
                <p className="text-xs font-semibold text-teal-700">Patient ID: SWA-2026-{user?.id || '8842'} • Village: {profile.village}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="text-[11px] font-semibold bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full">
                    Blood Group: {profile.bloodGroup}
                  </span>
                  <span className="text-[11px] font-semibold bg-teal-100 text-teal-800 px-2.5 py-0.5 rounded-full">
                    Age: {profile.age} Yrs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Profile Form */}
        <form onSubmit={handleSave} className="space-y-6">
          
          <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <User className="w-5 h-5 text-teal-600" />
              Personal & Demography Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Full Name</label>
                <Input type="text" name="fullName" value={profile.fullName} onChange={handleChange} required />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
                <Input type="email" name="email" value={profile.email} onChange={handleChange} required />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number</label>
                <Input type="text" name="phone" value={profile.phone} onChange={handleChange} required />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Age (Years)</label>
                <Input type="number" name="age" value={profile.age} onChange={handleChange} required />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Gender</label>
                <select
                  name="gender"
                  value={profile.gender}
                  onChange={handleChange}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-teal-500"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Blood Group</label>
                <select
                  name="bloodGroup"
                  value={profile.bloodGroup}
                  onChange={handleChange}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-teal-500"
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
            </div>
          </Card>

          <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <MapPin className="w-5 h-5 text-teal-600" />
              Rural Residential Location
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Village / Gram Panchayat</label>
                <Input type="text" name="village" value={profile.village} onChange={handleChange} required />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">District</label>
                <Input type="text" name="district" value={profile.district} onChange={handleChange} required />
              </div>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="md" loading={loading} icon={Save}>
              Save Profile Changes
            </Button>
          </div>

        </form>

      </div>
    </PatientLayout>
  );
}
