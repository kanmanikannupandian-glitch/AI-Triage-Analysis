import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HeartPulse, ArrowLeft, AlertCircle } from 'lucide-react';
import Button from '../components/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between items-center p-6 text-center font-sans">
      <div className="w-full max-w-md my-auto space-y-6">
        <div className="w-20 h-20 bg-teal-100 text-teal-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
          <HeartPulse className="w-10 h-10 animate-bounce" />
        </div>

        <div className="space-y-2">
          <span className="text-5xl font-extrabold text-slate-900 tracking-tight">404</span>
          <h1 className="text-2xl font-bold text-slate-800">Page Not Found</h1>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            The rural healthcare triage page or portal route you are trying to access does not exist.
          </p>
        </div>

        <Link to="/">
          <Button variant="primary" fullWidth size="lg" icon={ArrowLeft}>
            Return to Home Page
          </Button>
        </Link>
      </div>

      <footer className="text-xs text-slate-400">
        © 2026 Rural Health Triage & Teleconsultation Rural Health Triage System
      </footer>
    </div>
  );
}
