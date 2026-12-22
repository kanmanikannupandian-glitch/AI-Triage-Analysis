import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Settings, ShieldCheck, Lock, LogOut, CheckCircle2, Save, FileText } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { showSuccess, showConfirm } from '../../utils/sweetalert';

export default function AdminSettings() {
  const navigate = useNavigate();

  const handleSave = async (e) => {
    e.preventDefault();
    await showSuccess('Settings Updated', 'Admin system settings and security policies updated successfully.');
  };

  const handleLogout = async () => {
    const confirmed = await showConfirm(
      'Log Out of Admin Control Portal?',
      'Are you sure you want to sign out of your master admin session?',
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
    <AdminLayout title="Master Control Settings & Audit">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* System Verification Controls */}
        <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <ShieldCheck className="w-5 h-5 text-rose-600" />
            <h3 className="text-base font-bold text-slate-900">Doctor Verification Policy Enforcement</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl space-y-1">
              <p className="font-bold text-rose-950">Rule #4 Active: Direct Doctor Self-Registration Disabled</p>
              <p className="text-rose-800">
                All doctors must submit an "Apply as Doctor" form with MCI license & Aadhaar documents. Verification by Admin required prior to login enabling.
              </p>
            </div>
          </div>
        </Card>

        {/* Change Admin Password */}
        <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Lock className="w-5 h-5 text-slate-800" />
            <h3 className="text-base font-bold text-slate-900">Admin Security Credentials</h3>
          </div>

          <form onSubmit={handleSave} className="space-y-4 max-w-md">
            <Input label="Current Security Password" type="password" placeholder="••••••••" />
            <Input label="New Master Password" type="password" placeholder="••••••••" />
            <Input label="Confirm Master Password" type="password" placeholder="••••••••" />

            <Button type="submit" variant="danger" size="sm" icon={Save}>
              Save Admin Security Settings
            </Button>
          </form>
        </Card>

        {/* Logout */}
        <Card padding="p-6" className="bg-rose-950/90 text-white space-y-3 border border-rose-800">
          <div className="flex items-center gap-2 text-rose-200 font-bold">
            <LogOut className="w-5 h-5 text-rose-400" />
            <span>Master Admin Session</span>
          </div>
          <p className="text-xs text-slate-300">
            Sign out of your master control center session.
          </p>
          <Button variant="danger" size="sm" icon={LogOut} onClick={handleLogout}>
            Log Out of Admin Control Portal
          </Button>
        </Card>

      </div>
    </AdminLayout>
  );
}
