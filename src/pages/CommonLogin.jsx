import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HeartPulse, Mail, Lock, LogIn, AlertCircle, Stethoscope, ShieldCheck } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import ApplyDoctorModal from '../components/ApplyDoctorModal';
import { useAuth } from '../context/AuthContext';

export default function CommonLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [error, setError] = useState('');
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

    if (!formData.email || !formData.password) {
      setError('Please fill in both email and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(formData.email, formData.password);
      setLoading(false);

      const userRole = (user.role || '').toLowerCase();

      // Redirect based on backend returned role
      if (userRole === 'doctor') {
        navigate('/doctor/dashboard');
      } else if (userRole === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/patient/dashboard');
      }
    } catch (err) {
      setLoading(false);
      setError(err.message || 'Login failed. Invalid email or password.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans">
      {/* Top Header */}
      <header className="py-6 px-4 sm:px-8 border-b border-slate-200/60 bg-white">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-600/30">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-lg text-slate-900 tracking-tight">Swasthya<span className="text-teal-600">AI</span></span>
              <p className="text-[10px] text-slate-500 font-medium">Unified Health System</p>
            </div>
          </Link>

          <Link to="/">
            <Button variant="ghost" size="sm">
              Back to Home
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Login Card Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-8">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <Card padding="p-8" className="shadow-xl border-slate-200/80 bg-white">
            
            {/* Header */}
            <div className="text-center space-y-2 mb-6">
              <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <LogIn className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Sign In</h1>
              <p className="text-xs text-slate-500">
                Enter your registered credentials to access your account
              </p>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                name="email"
                placeholder="name@example.com"
                icon={Mail}
                value={formData.email}
                onChange={handleChange}
                required
              />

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

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-600 select-none">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                    className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500"
                  />
                  <span>Remember me</span>
                </label>

                <Link
                  to="/forgot-password"
                  className="font-semibold text-teal-600 hover:text-teal-700 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Sign In Button */}
              <Button
                type="submit"
                variant="primary"
                fullWidth
                size="lg"
                isLoading={loading}
                icon={LogIn}
                className="mt-2"
              >
                Sign In
              </Button>
            </form>

            {/* Doctor Application Note */}
            <div className="mt-5 p-3 bg-amber-50/80 border border-amber-200/70 rounded-xl text-left flex items-start gap-2.5">
              <Stethoscope className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-[11px] text-amber-900 leading-tight">
                <strong>New Doctor?</strong> Medical practitioners require Admin verification. <button type="button" onClick={() => setApplyDoctorOpen(true)} className="underline font-bold text-amber-900 hover:text-teal-700">Apply here</button>.
              </div>
            </div>

            {/* Registration Footer */}
            <div className="mt-6 text-center text-xs text-slate-600">
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-teal-600 hover:text-teal-700 hover:underline">
                Register
              </Link>
            </div>

          </Card>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-400 border-t border-slate-200/60 bg-white">
        © 2026 Rural Health Triage & Teleconsultation System. All rights reserved.
      </footer>

      <ApplyDoctorModal
        isOpen={applyDoctorOpen}
        onClose={() => setApplyDoctorOpen(false)}
      />
    </div>
  );
}
