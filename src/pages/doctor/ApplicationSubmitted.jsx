import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, Clock, Mail, ArrowRight, HeartPulse } from 'lucide-react';
import Button from '../../components/Button';
import Card from '../../components/Card';

export default function ApplicationSubmitted() {
  const location = useLocation();
  const info = location.state || {
    doctorName: 'Dr. Practitioner',
    email: 'doctor@hospital.org',
    regNo: 'MCI-2026-99001',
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
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-lg"
        >
          <Card padding="p-8" className="bg-white border-slate-200 shadow-xl text-center space-y-6">
            
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Application Received
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 pt-2">
                Application Submitted Successfully!
              </h1>
              <p className="text-xs text-slate-600">
                Thank you, <strong className="text-teal-700">{info.doctorName}</strong>. Your medical registration details (<code className="bg-slate-100 font-mono px-2 py-0.5 rounded text-teal-800 font-bold">{info.regNo}</code>) have been routed to the Chief System Admin.
              </p>
            </div>

            {/* Status Banner */}
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-left space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900 uppercase">Verification Status</span>
                <span className="text-xs font-extrabold text-amber-800 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
                  Pending Admin Verification
                </span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                Direct login is disabled prior to Admin approval. Once the Admin verifies your license & credentials, your account will be activated and login details will be sent to <strong>{info.email}</strong>.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Link to="/login" className="w-full">
                <Button variant="primary" fullWidth size="md" icon={ArrowRight} iconPosition="right">
                  Go to Doctor Login Screen
                </Button>
              </Link>
              <Link to="/" className="w-full">
                <Button variant="outline" fullWidth size="md">
                  Return to Home
                </Button>
              </Link>
            </div>

          </Card>
        </motion.div>
      </main>

      <footer className="py-4 text-center text-xs text-slate-400 border-t border-slate-200/60 bg-white">
        © 2026 Rural Health Triage & Teleconsultation Doctor Verification Portal. All rights reserved.
      </footer>
    </div>
  );
}
