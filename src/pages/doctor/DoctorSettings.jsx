import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Settings, Lock, Bell, LogOut, CheckCircle2, Save, ShieldCheck } from 'lucide-react';
import DoctorLayout from '../../components/DoctorLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { showConfirm, showSuccess } from '../../utils/sweetalert';
import { useAuth } from '../../context/AuthContext';

export default function DoctorSettings() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    showSuccess('Password Updated', 'Your practitioner password has been updated.');
  };

  const handleLogout = async () => {
    const confirmed = await showConfirm(
      'Log Out of Doctor Portal?',
      'Are you sure you want to log out of your Practitioner Portal?',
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

  return (
    <DoctorLayout title="Practitioner Settings">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Change Password */}
        <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Lock className="w-5 h-5 text-teal-600" />
            <h3 className="text-base font-bold text-slate-900">Security & Password</h3>
          </div>

          <form onSubmit={handleSave} className="space-y-4 max-w-md">
            <Input label="Current Password" type="password" placeholder="••••••••" />
            <Input label="New Password" type="password" placeholder="••••••••" />
            <Input label="Confirm New Password" type="password" placeholder="••••••••" />
            <Button type="submit" variant="primary" size="sm" icon={Save}>
              Update Password
            </Button>
          </form>
        </Card>

        {/* Logout Box */}
        <Card padding="p-6" className="bg-rose-50 border-rose-200 space-y-3">
          <div className="flex items-center gap-2 text-rose-900 font-bold">
            <LogOut className="w-5 h-5 text-rose-600" />
            <span>Doctor Session</span>
          </div>
          <p className="text-xs text-rose-700">
            Sign out of your active practitioner session.
          </p>
          <Button variant="danger" size="sm" icon={LogOut} onClick={handleLogout}>
            Log Out of Practitioner Portal
          </Button>
        </Card>

      </div>
    </DoctorLayout>
  );
}
