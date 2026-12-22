import React from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, PhoneCall, Mail, MapPin, ShieldCheck, ArrowRight, Globe, Share2, MessageSquare } from 'lucide-react';
import Button from './Button';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8 border-t border-slate-800 relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full filter blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-teal-500/20">
                <HeartPulse className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl text-white tracking-tight">Swasthya<span className="text-teal-400">AI</span></span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Empowering rural communities with instant AI-driven medical triage, multilingual voice consultation, and offline-first teleconsultation with verified doctors.
            </p>

            {/* Helpline Badge */}
            <div className="p-3.5 bg-slate-800/80 border border-slate-700/60 rounded-2xl flex items-center gap-3 max-w-xs">
              <div className="w-10 h-10 bg-teal-500/20 text-teal-400 rounded-xl flex items-center justify-center shrink-0">
                <PhoneCall className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <p className="text-xs text-slate-400">24/7 Rural Emergency Helpline</p>
                <p className="text-sm font-bold text-white tracking-wide">1800-SWASTHYA (792-784)</p>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">Quick Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#home" className="hover:text-teal-400 transition-colors">Home</a></li>
              <li><a href="#features" className="hover:text-teal-400 transition-colors">AI Triage Engine</a></li>
              <li><a href="#services" className="hover:text-teal-400 transition-colors">Services & Care</a></li>
              <li><a href="#about" className="hover:text-teal-400 transition-colors">About Our Mission</a></li>
              <li><a href="#contact" className="hover:text-teal-400 transition-colors">Contact Support</a></li>
            </ul>
          </div>

          {/* User Portals */}
          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">Portals & Login</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/login" className="hover:text-teal-400 transition-colors">Patient Login</Link></li>
              <li><Link to="/register" className="hover:text-teal-400 transition-colors">Patient Registration</Link></li>
              <li><Link to="/forgot-password" className="hover:text-teal-400 transition-colors">Reset Password</Link></li>
              <li><span className="text-slate-500 text-xs block mt-1">Practitioner Note:</span></li>
              <li className="text-xs text-amber-400 bg-slate-800 p-2 rounded-xl border border-slate-700">
                Doctors must submit <span className="font-semibold text-white">"Apply as Doctor"</span> to receive Admin approval credentials.
              </li>
            </ul>
          </div>

          {/* Newsletter / Contact */}
          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-4">Stay Informed</h4>
            <p className="text-xs text-slate-400 mb-3">
              Subscribe for updates on village health camp schedules and AI diagnostics.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="space-y-2">
              <input
                type="email"
                placeholder="Enter village worker email"
                className="w-full bg-slate-800 text-white text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-teal-500 placeholder:text-slate-500"
              />
              <Button variant="accent" size="sm" fullWidth icon={ArrowRight} iconPosition="right">
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 Rural Health Triage & Teleconsultation Rural Health Triage & Teleconsultation. BE Computer Science Engineering Project.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              <ShieldCheck className="w-4 h-4 text-teal-400" /> Admin Protected System
            </span>
            <div className="flex items-center gap-3 text-slate-400">
              <a href="#" className="hover:text-white transition-colors" aria-label="Website"><Globe className="w-4 h-4" /></a>
              <a href="#" className="hover:text-white transition-colors" aria-label="Share"><Share2 className="w-4 h-4" /></a>
              <a href="#" className="hover:text-white transition-colors" aria-label="Support Community"><MessageSquare className="w-4 h-4" /></a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
