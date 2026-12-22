import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HeartPulse, User, Mail, Phone, Lock, UserPlus, AlertCircle, CheckCircle2, Stethoscope, ShieldCheck, MapPin, Calendar } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import ApplyDoctorModal from '../components/ApplyDoctorModal';
import { useAuth } from '../context/AuthContext';
import { patientApi } from '../services/api';

export default function PatientRegister() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    village: '',
    age: '',
    gender: 'Female',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [applyDoctorOpen, setApplyDoctorOpen] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName || !formData.email || !formData.phone || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all required fields.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (!formData.acceptTerms) {
      setError('You must accept the terms and conditions to register.');
      return;
    }

    setLoading(true);
    try {
      const authUser = await register({
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        village: formData.village || 'Anandpur',
        age: formData.age || '35',
        gender: formData.gender || 'Female',
        password: formData.password,
        role: 'PATIENT',
      });

      try {
        await patientApi.createPatient({
          userId: authUser?.id || 1,
          name: formData.fullName,
          email: formData.email,
          phone: formData.phone || '+91 98765 43210',
          village: formData.village || 'Anandpur',
          age: Number(formData.age) || 35,
          gender: formData.gender || 'Female',
          district: 'Anand District',
          ashaWorker: 'Meenaben Patel'
        });
      } catch (pErr) {
        console.warn('Patient creation sync notice:', pErr);
      }

      setLoading(false);
      setSuccess(true);
    } catch (err) {
      setLoading(false);
      setError(err.message || 'Registration failed. Email may already be in use.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans">
      {/* Top Header */}
      <header className="py-5 px-4 sm:px-8 border-b border-slate-200/60 bg-white">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-600/30">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-lg text-slate-900 tracking-tight">Swasthya<span className="text-teal-600">AI</span></span>
              <p className="text-[10px] text-slate-500 font-medium">Patient Registration</p>
            </div>
          </Link>

          <Link to="/login">
            <Button variant="ghost" size="sm">
              Already Registered? Login
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Registration Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-lg"
        >
          <Card padding="p-8" className="shadow-xl border-slate-200/80 bg-white">
            
            {/* Header */}
            <div className="text-center space-y-2 mb-6">
              <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-2">
                <UserPlus className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Create Patient Account</h1>
              <p className="text-xs text-slate-500">
                Register as a patient to use AI triage, store medical records, & consult doctors.
              </p>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-50 text-teal-800 rounded-full text-[11px] font-semibold mt-1 border border-teal-100">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                <span>Patient Direct Registration Portal</span>
              </div>
            </div>

            {/* Success State */}
            {success ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Account Created Successfully!</h2>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Welcome to Rural Health Triage & Teleconsultation, <strong>{formData.fullName}</strong>. You can now log in to start your symptom triage.
                </p>
                <div className="pt-2">
                  <Button variant="primary" fullWidth onClick={() => navigate('/login')}>
                    Proceed to Patient Login
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {/* Error Banner */}
                {error && (
                  <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Doctor Alert Box */}
                <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200/80 rounded-2xl text-left flex items-start gap-3">
                  <Stethoscope className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-900 leading-snug">
                    <strong className="font-semibold block mb-0.5">Are you a Medical Doctor?</strong>
                    Direct registration is disabled for practitioners. Please submit an{' '}
                    <button
                      type="button"
                      onClick={() => setApplyDoctorOpen(true)}
                      className="font-bold text-amber-900 underline hover:text-teal-700"
                    >
                      "Apply as Doctor"
                    </button>{' '}
                    form for Admin verification.
                  </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="Full Name"
                    type="text"
                    name="fullName"
                    placeholder="e.g. Ananya Sharma"
                    icon={User}
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Email Address"
                      type="email"
                      name="email"
                      placeholder="ananya@gmail.com"
                      icon={Mail}
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />

                    <Input
                      label="Mobile Number"
                      type="tel"
                      name="phone"
                      placeholder="+91 98765 43210"
                      icon={Phone}
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Input
                      label="Village / District"
                      type="text"
                      name="village"
                      placeholder="e.g. Anandpur"
                      icon={MapPin}
                      value={formData.village}
                      onChange={handleChange}
                    />

                    <Input
                      label="Age"
                      type="number"
                      name="age"
                      placeholder="e.g. 35"
                      icon={Calendar}
                      value={formData.age}
                      onChange={handleChange}
                    />

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 block">Gender</label>
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white transition-all font-medium"
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Password"
                      type="password"
                      name="password"
                      placeholder="••••••••"
                      icon={Lock}
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />

                    <Input
                      label="Confirm Password"
                      type="password"
                      name="confirmPassword"
                      placeholder="••••••••"
                      icon={Lock}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Accept Terms */}
                  <div className="pt-1">
                    <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 select-none">
                      <input
                        type="checkbox"
                        name="acceptTerms"
                        checked={formData.acceptTerms}
                        onChange={handleChange}
                        className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500 mt-0.5"
                      />
                      <span>
                        I agree to the{' '}
                        <a href="#" className="text-teal-600 font-semibold hover:underline">
                          Terms of Service
                        </a>{' '}
                        and{' '}
                        <a href="#" className="text-teal-600 font-semibold hover:underline">
                          Privacy Policy
                        </a>.
                      </span>
                    </label>
                  </div>

                  {/* Register Button */}
                  <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    size="lg"
                    isLoading={loading}
                    icon={UserPlus}
                    className="mt-4"
                  >
                    Register Patient Account
                  </Button>
                </form>

                {/* Footer link */}
                <div className="mt-6 text-center text-xs text-slate-600 pt-4 border-t border-slate-100">
                  Already have an account?{' '}
                  <Link to="/login" className="font-bold text-teal-600 hover:text-teal-700 hover:underline">
                    Login here
                  </Link>
                </div>
              </>
            )}

          </Card>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-400 border-t border-slate-200/60 bg-white">
        © 2026 Rural Health Triage & Teleconsultation Rural Health System. All rights reserved.
      </footer>

      <ApplyDoctorModal
        isOpen={applyDoctorOpen}
        onClose={() => setApplyDoctorOpen(false)}
      />
    </div>
  );
}
