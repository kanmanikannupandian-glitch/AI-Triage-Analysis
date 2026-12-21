import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  LayoutDashboard,
  Activity,
  Sparkles,
  Stethoscope,
  Calendar,
  FileText,
  FileSpreadsheet,
  Pill,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  PhoneCall,
  ShieldAlert,
  Search,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { showConfirm, showSuccess } from '../utils/sweetalert';

export default function PatientLayout({ children, title }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [showSosModal, setShowSosModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const userInitials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase()
    : 'PT';

  const menuItems = [
    { name: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
    { name: 'Submit Symptoms', path: '/patient/submit-symptoms', icon: Activity, badge: 'AI Triage' },
    { name: 'AI Analysis', path: '/patient/ai-analysis', icon: Sparkles },
    { name: 'Doctor Network', path: '/patient/doctors', icon: Stethoscope },
    { name: 'My Appointments', path: '/patient/appointments', icon: Calendar },
    { name: 'Health Records', path: '/patient/health-records', icon: FileText },
    { name: 'Medical Reports', path: '/patient/reports', icon: FileSpreadsheet },
    { name: 'Prescriptions', path: '/patient/prescriptions', icon: Pill },
    { name: 'My Profile', path: '/patient/profile', icon: User },
    { name: 'Settings', path: '/patient/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    const confirmed = await showConfirm(
      'Log Out of Patient Portal?',
      'Are you sure you want to log out of your patient portal?',
      'Log Out',
      'warning'
    );
    if (confirmed) {
      if (typeof logout === 'function') logout();
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  const handleDispatchAmbulance = () => {
    setShowSosModal(false);
    showSuccess(
      'Emergency SOS Dispatched',
      'Emergency SOS alert sent to District Civil Hospital Command Center! Ambulance en route.'
    );
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col lg:flex-row font-sans">
      
      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar Component */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-slate-900 text-white flex flex-col justify-between transition-transform duration-300 ease-in-out shadow-2xl shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-6 space-y-6">
          
          {/* Logo & Brand */}
          <div className="flex items-center justify-between">
            <Link to="/patient/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-600 flex items-center justify-center shadow-lg shadow-teal-600/30">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-teal-100 to-teal-300 bg-clip-text text-transparent">
                  Swasthya<span className="text-teal-400">AI</span>
                </span>
                <span className="block text-[10px] uppercase font-bold text-teal-400 tracking-wider">Patient Portal</span>
              </div>
            </Link>

            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 lg:hidden cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Profile Mini Badge */}
          <div className="p-3.5 bg-slate-800/80 rounded-2xl border border-slate-700/60 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center font-bold text-sm border border-teal-500/30">
              {userInitials}
            </div>
            <div className="overflow-hidden">
              <span className="font-bold text-xs text-white block truncate">{user?.name || 'Patient Account'}</span>
              <span className="text-[10px] text-teal-400 block font-mono">Patient Account</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-teal-400'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Logout */}
        <div className="p-4 border-t border-slate-800/80 space-y-2">
          <button
            onClick={() => setShowSosModal(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-600/20 border border-rose-500/30 text-rose-400 hover:bg-rose-600 hover:text-white text-xs font-bold transition-all cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4 animate-pulse" />
            <span>Emergency SOS</span>
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top Header Navbar */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-8 py-4 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">{title || 'Patient Portal'}</h1>
              <p className="text-xs text-slate-500">Connected to HealthDB & AI Triage Gateway</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2.5 rounded-2xl text-slate-600 hover:bg-slate-100 relative cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-teal-500 rounded-full animate-ping" />
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-80 bg-white rounded-3xl shadow-2xl border border-slate-200 p-4 z-50 space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="font-bold text-xs text-slate-900">Notifications</span>
                      <span className="text-[10px] bg-teal-100 text-teal-800 font-bold px-2 py-0.5 rounded-full">New</span>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="p-2.5 bg-slate-50 rounded-xl space-y-1 border border-slate-100">
                        <p className="font-bold text-slate-900">Teleconsultation Ready</p>
                        <p className="text-[11px] text-slate-500">Dr. Anita Verma is online for your consultation.</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={handleLogout}
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-600 text-xs font-bold transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Content View */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Emergency SOS Modal */}
      {showSosModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border-2 border-rose-500 text-center space-y-4">
            <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
              <ShieldAlert className="w-9 h-9 animate-bounce" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">Emergency Medical SOS</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              If you or someone in your village is experiencing severe chest pain, extreme breathlessness, high trauma, or unconsciousness, connect immediately to our 24/7 emergency dispatch cell.
            </p>
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-900 font-extrabold text-lg flex items-center justify-center gap-2">
              <PhoneCall className="w-5 h-5 text-rose-600" />
              <span>1800-SWASTHYA (792-784)</span>
            </div>
            <div className="pt-2 flex gap-2">
              <button
                onClick={handleDispatchAmbulance}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
              >
                Dispatch District Ambulance
              </button>
              <button
                onClick={() => setShowSosModal(false)}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-xs bg-slate-200 hover:bg-slate-300 text-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
