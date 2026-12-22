import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HeartPulse, Mail, ArrowLeft, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 1000);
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
              <p className="text-[10px] text-slate-500 font-medium">Password Recovery</p>
            </div>
          </Link>

          <Link to="/login">
            <Button variant="ghost" size="sm" icon={ArrowLeft}>
              Back to Login
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Container */}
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
              <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-2">
                <Mail className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Forgot Password?</h1>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                No worries! Enter your registered patient email and we'll send reset instructions.
              </p>
            </div>

            {sent ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Reset Email Sent!</h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  We have dispatched a password reset link to <strong className="text-teal-700">{email}</strong>. Please check your inbox and spam folder.
                </p>
                <div className="pt-2 flex flex-col gap-2">
                  <Link to="/reset-password">
                    <Button variant="primary" fullWidth size="md">
                      Go to Reset Password Form (Demo Link)
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="ghost" fullWidth size="sm">
                      Return to Login
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {error && (
                  <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="Registered Email Address"
                    type="email"
                    placeholder="patient@gmail.com"
                    icon={Mail}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    size="lg"
                    isLoading={loading}
                    icon={Send}
                  >
                    Send Recovery Link
                  </Button>
                </form>

                <div className="mt-6 text-center text-xs text-slate-600 pt-4 border-t border-slate-100">
                  Remember your password?{' '}
                  <Link to="/login" className="font-bold text-teal-600 hover:text-teal-700 hover:underline">
                    Back to Login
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
    </div>
  );
}
