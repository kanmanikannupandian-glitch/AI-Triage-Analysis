import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  LayoutDashboard,
  UserCheck,
  Stethoscope,
  Users,
  Calendar,
  FileSpreadsheet,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  HeartPulse,
  Sparkles,
  Search,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import Button from './Button';
import { doctorApi } from '../services/api';
import { showConfirm } from '../utils/sweetalert';

export default function AdminLayout({ children, title = 'System Admin Portal' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPendingCount = async () => {
      try {
        const pending = await doctorApi.getPendingApplications();
        if (Array.isArray(pending)) {
          setPendingCount(pending.length);
        }
      } catch (err) {
        console.warn('Failed to load pending applications count for sidebar badge', err);
      }
    };
    fetchPendingCount();
  }, [location.pathname]);

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Doctor Applications', path: '/admin/doctor-applications', icon: UserCheck, badge: `${pendingCount} Pending` },
    { name: 'Doctor Verification', path: '/admin/doctor-verification', icon: ShieldCheck },
    { name: 'Doctors Management', path: '/admin/doctors-management', icon: Stethoscope },
    { name: 'Patients Management', path: '/admin/patients-management', icon: Users },
    { name: 'Master Appointments', path: '/admin/appointments', icon: Calendar },
    { name: 'System Reports', path: '/admin/reports', icon: FileSpreadsheet },
    { name: 'Health Analytics', path: '/admin/analytics', icon: BarChart3 },
    { name: 'System Settings', path: '/admin/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    const confirmed = await showConfirm(
      'Log Out of Admin Portal?',
      'Are you sure you want to log out of the Admin Portal?',
      'Log Out',
      'warning'
    );
    if (confirmed) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col lg:flex-row font-sans">
      
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-slate-950 text-slate-300 flex flex-col justify-between transition-transform duration-300 transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-600 via-teal-600 to-emerald-400 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-rose-600/20">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-base text-white tracking-tight">Swasthya<span className="text-rose-400">ADMIN</span></span>
                <p className="text-[10px] text-slate-400">Chief Control Center</p>
              </div>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Admin Identity Box */}
          <div className="p-4 mx-3 my-3 bg-slate-900 rounded-2xl border border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-rose-600 text-white font-extrabold flex items-center justify-center text-sm shadow">
              AD
            </div>
            <div className="overflow-hidden">
              <div className="flex items-center gap-1">
                <h4 className="text-xs font-bold text-white truncate">System Administrator</h4>
              </div>
              <p className="text-[10px] text-rose-400 font-medium">Chief Verifier Node</p>
              <p className="text-[9px] text-slate-400 font-mono">Role: Super Admin</p>
            </div>
          </div>

          {/* Verification Alert Badge */}
          <div className="px-4 py-2 mx-3 mb-2 bg-amber-950/60 rounded-xl border border-amber-800/60 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-amber-300">Pending Verification:</span>
            <span className="text-[10px] font-extrabold text-amber-950 bg-amber-400 px-2 py-0.5 rounded-full">
              {pendingCount} Applications
            </span>
          </div>

          {/* Navigation Items */}
          <nav className="px-3 space-y-1 py-2 max-h-[calc(100vh-280px)] overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 font-semibold'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      isActive ? 'bg-white/20 text-white' : 'bg-rose-950 text-rose-400 border border-rose-800'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <button
            onClick={handleLogout}
            className="w-full text-slate-400 hover:text-rose-400 text-xs font-medium py-2 px-3 rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Admin Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Navbar */}
        <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 px-4 sm:px-6 py-3.5 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">{title}</h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Master Administration & Doctor Licensing Verification Center
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl relative focus:outline-none"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-600 rounded-full" />
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50 animate-fadeIn text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="font-bold text-slate-800">Admin Alerts</span>
                    <span className="text-[10px] text-teal-600 font-semibold cursor-pointer">Clear</span>
                  </div>
                  <div className="space-y-3 pt-3">
                    <div className="p-2.5 bg-amber-50 border border-amber-100 rounded-xl space-y-1">
                      <p className="font-semibold text-amber-900">Pending Application Alert</p>
                      <p className="text-amber-700 text-[11px]">{pendingCount} doctor onboarding applications awaiting review.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Admin Avatar */}
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-rose-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                AD
              </div>
              <span className="text-xs font-semibold text-slate-700 hidden xl:inline-block">System Admin</span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

    </div>
  );
}
