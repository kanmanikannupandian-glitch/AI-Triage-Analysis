import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Stethoscope,
  Upload,
  UserCheck,
  ShieldCheck,
  AlertCircle,
  FileText,
  Building,
  MapPin,
  Award,
  Phone,
  Mail,
  User,
  Lock,
  HeartPulse
} from 'lucide-react';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Card from '../../components/Card';
import { doctorApi } from '../../services/api';

export default function ApplyDoctor() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    registrationNumber: '',
    qualification: '',
    specialization: 'General Medicine',
    experience: '',
    hospitalName: '',
    address: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.phone || !formData.registrationNumber || !formData.hospitalName) {
      setError('Please fill in all required doctor application details.');
      return;
    }

    if (!formData.password || formData.password.trim().length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }

    setLoading(true);
    try {
      const formattedName = formData.name.trim().startsWith('Dr.')
        ? formData.name.trim()
        : `Dr. ${formData.name.trim()}`;

      const payload = {
        userId: Math.floor(100000 + Math.random() * 900000),
        name: formattedName,
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone,
        specialty: formData.specialization,
        degree: formData.qualification || 'MBBS',
        experience: formData.experience ? `${formData.experience} Years` : '5 Years',
        hospital: formData.hospitalName,
        mciNumber: formData.registrationNumber,
        status: 'PENDING',
        rating: '4.9',
        fee: '₹150',
        image: '/doctor1.jpg'
      };

      await doctorApi.apply(payload);
      navigate('/doctor/application-submitted', {
        state: { doctorName: formattedName, email: formData.email, regNo: formData.registrationNumber },
      });
    } catch (err) {
      console.error('Doctor application submit error:', err);
      setError('Failed to submit application to backend server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans">
      
      {/* Header */}
      <header className="py-5 px-4 sm:px-8 border-b border-slate-200/60 bg-white">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-600/30">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-lg text-slate-900 tracking-tight">Swasthya<span className="text-teal-600">AI</span></span>
              <p className="text-[10px] text-slate-500 font-medium">Doctor Verification Portal</p>
            </div>
          </Link>

          <Link to="/login">
            <Button variant="ghost" size="sm">
              Already Approved? Doctor Login
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 my-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card padding="p-6 sm:p-8" className="bg-white border-slate-200 shadow-xl space-y-6">
            
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-800 text-white rounded-2xl p-6 relative overflow-hidden">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/15 rounded-2xl backdrop-blur-md">
                  <Stethoscope className="w-8 h-8 text-teal-200" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-200 bg-white/15 px-2.5 py-0.5 rounded-full inline-block mb-1">
                    Medical Practitioner Onboarding
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold">Apply as Doctor</h1>
                  <p className="text-xs sm:text-sm text-teal-100 mt-0.5">
                    Submit your medical registration & license credentials for Admin verification.
                  </p>
                </div>
              </div>
            </div>

            {/* Notice Alert */}
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs leading-relaxed flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong>Important Policy:</strong> Direct registration is disabled for all medical doctors to ensure compliance and patient safety. Your application will be reviewed by the System Administrator before account credentials are created.
              </div>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Application Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Section 1: Basic Information */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b pb-2 border-slate-100">
                  1. Practitioner Basic Info
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name with Title"
                    name="name"
                    placeholder="e.g. Dr. Rajesh Kumar Patel"
                    icon={User}
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    name="email"
                    placeholder="doctor@hospital.org"
                    icon={Mail}
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Mobile Phone Number"
                    type="tel"
                    name="phone"
                    placeholder="+91 98765 43210"
                    icon={Phone}
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Medical Registration / License Number"
                    name="registrationNumber"
                    placeholder="e.g. MCI-2021-98420"
                    icon={Award}
                    value={formData.registrationNumber}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Login Password"
                    type="password"
                    name="password"
                    placeholder="Minimum 8 characters"
                    icon={Lock}
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Confirm Password"
                    type="password"
                    name="confirmPassword"
                    placeholder="Re-enter your password"
                    icon={Lock}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Section 2: Professional Qualification */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b pb-2 border-slate-100">
                  2. Qualifications & Experience
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input
                    label="Qualifications (Degrees)"
                    name="qualification"
                    placeholder="MBBS, MD (General Medicine)"
                    value={formData.qualification}
                    onChange={handleChange}
                    required
                  />

                  <Input
                    label="Specialization"
                    type="select"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    options={[
                      { value: 'General Medicine', label: 'General Medicine' },
                      { value: 'Pediatrics', label: 'Pediatrics' },
                      { value: 'Gynecology & Obstetrics', label: 'Gynecology & Obstetrics' },
                      { value: 'Cardiology', label: 'Cardiology' },
                      { value: 'Dermatology', label: 'Dermatology' },
                      { value: 'Orthopedics', label: 'Orthopedics' },
                    ]}
                  />

                  <Input
                    label="Years of Experience"
                    type="number"
                    name="experience"
                    placeholder="e.g. 12"
                    value={formData.experience}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Current Hospital / Clinic Name"
                    name="hospitalName"
                    placeholder="District Civil Hospital / Private Clinic"
                    icon={Building}
                    value={formData.hospitalName}
                    onChange={handleChange}
                    required
                  />

                  <Input
                    label="Hospital Address / District"
                    name="address"
                    placeholder="Anand District, Gujarat"
                    icon={MapPin}
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Section 3: Document Uploads */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b pb-2 border-slate-100">
                  3. Upload Verification Documents
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Medical License Upload */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Medical License Certificate (PDF/JPG) *
                    </label>
                    <div className="border-2 border-dashed border-slate-200 hover:border-teal-500 rounded-2xl p-4 text-center cursor-pointer bg-slate-50 transition-colors">
                      <Upload className="w-6 h-6 text-teal-600 mx-auto mb-1" />
                      <span className="text-xs font-semibold text-slate-700 block">Click to upload license</span>
                      <span className="text-[10px] text-slate-400">Max 10MB</span>
                    </div>
                  </div>

                  {/* Government ID Upload */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Government ID (Aadhaar / Passport) *
                    </label>
                    <div className="border-2 border-dashed border-slate-200 hover:border-teal-500 rounded-2xl p-4 text-center cursor-pointer bg-slate-50 transition-colors">
                      <Upload className="w-6 h-6 text-teal-600 mx-auto mb-1" />
                      <span className="text-xs font-semibold text-slate-700 block">Click to upload Government ID</span>
                      <span className="text-[10px] text-slate-400">Max 10MB</span>
                    </div>
                  </div>

                  {/* Certificates Upload */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Degree Certificates (PDF)
                    </label>
                    <div className="border-2 border-dashed border-slate-200 hover:border-teal-500 rounded-2xl p-4 text-center cursor-pointer bg-slate-50 transition-colors">
                      <Upload className="w-6 h-6 text-teal-600 mx-auto mb-1" />
                      <span className="text-xs font-semibold text-slate-700 block">Click to upload degree certificate</span>
                    </div>
                  </div>

                  {/* Profile Photo Upload */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Practitioner Profile Photo (JPG/PNG) *
                    </label>
                    <div className="border-2 border-dashed border-slate-200 hover:border-teal-500 rounded-2xl p-4 text-center cursor-pointer bg-slate-50 transition-colors">
                      <Upload className="w-6 h-6 text-teal-600 mx-auto mb-1" />
                      <span className="text-xs font-semibold text-slate-700 block">Click to upload profile photo</span>
                    </div>
                  </div>

                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <Link to="/">
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </Link>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={loading}
                  icon={UserCheck}
                >
                  Submit Application to Admin
                </Button>
              </div>

            </form>

          </Card>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-400 border-t border-slate-200/60 bg-white">
        © 2026 Rural Health Triage & Teleconsultation Doctor Verification Portal. All rights reserved.
      </footer>
    </div>
  );
}
