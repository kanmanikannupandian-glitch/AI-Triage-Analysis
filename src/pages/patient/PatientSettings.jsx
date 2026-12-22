import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Settings, Lock, Bell, Shield, LogOut, CheckCircle2, Save, Globe } from 'lucide-react';
import PatientLayout from '../../components/PatientLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { showConfirm, showSuccess } from '../../utils/sweetalert';
import { useAuth } from '../../context/AuthContext';

export default function PatientSettings() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [saved, setSaved] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notifications, setNotifications] = useState({
    smsAlerts: true,
    whatsappPrescriptions: true,
    emailConsultReminders: true,
  });

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    showSuccess('Password Updated', 'Your patient account password has been updated.');
  };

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

  return (
    <PatientLayout title="Account Settings">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Change Password */}
        <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Lock className="w-5 h-5 text-teal-600" />
            <h3 className="text-base font-bold text-slate-900">Change Password</h3>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
            <Input
              label="Current Password"
              type="password"
              placeholder="••••••••"
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
            />

            <Input
              label="New Password"
              type="password"
              placeholder="••••••••"
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
            />

            <Input
              label="Confirm New Password"
              type="password"
              placeholder="••••••••"
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
            />

            <Button type="submit" variant="primary" size="sm" icon={Save}>
              Update Password
            </Button>
          </form>
        </Card>

        {/* Notifications & Alert Preferences */}
        <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Bell className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">Notification Preferences</h3>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
              <div>
                <p className="font-bold text-slate-800">SMS Appointment & Triage Reminders</p>
                <p className="text-slate-500 text-[11px]">Receive text messages for doctor tele-calls</p>
              </div>
              <input
                type="checkbox"
                checked={notifications.smsAlerts}
                onChange={(e) => setNotifications({ ...notifications, smsAlerts: e.target.checked })}
                className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500"
              />
            </label>

            <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
              <div>
                <p className="font-bold text-slate-800">WhatsApp Digital Prescription Dispatch</p>
                <p className="text-slate-500 text-[11px]">Send prescriptions directly to WhatsApp</p>
              </div>
              <input
                type="checkbox"
                checked={notifications.whatsappPrescriptions}
                onChange={(e) => setNotifications({ ...notifications, whatsappPrescriptions: e.target.checked })}
                className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500"
              />
            </label>
          </div>
        </Card>

        {/* Logout Box */}
        <Card padding="p-6" className="bg-rose-50 border-rose-200 space-y-3">
          <div className="flex items-center gap-2 text-rose-900 font-bold">
            <LogOut className="w-5 h-5 text-rose-600" />
            <span>Account Session</span>
          </div>
          <p className="text-xs text-rose-700">
            Sign out of your active patient portal session on this device.
          </p>
          <Button variant="danger" size="sm" icon={LogOut} onClick={handleLogout}>
            Log Out of Patient Portal
          </Button>
        </Card>

      </div>
    </PatientLayout>
  );
}
