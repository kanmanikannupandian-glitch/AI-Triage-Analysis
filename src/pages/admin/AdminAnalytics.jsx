import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, Stethoscope, Video, Sparkles, ShieldCheck, Activity, AlertCircle } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import Card from '../../components/Card';
import { triageApi, appointmentApi, doctorApi } from '../../services/api';

export default function AdminAnalytics() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [triageStats, setTriageStats] = useState({
    total: 0,
    greenCount: 0,
    greenPct: 0,
    yellowCount: 0,
    yellowPct: 0,
    redCount: 0,
    redPct: 0,
  });

  const [consultStats, setConsultStats] = useState({
    total: 0,
    videoCount: 0,
    audioCount: 0,
  });

  const [doctorStats, setDoctorStats] = useState({
    total: 0,
    verified: 0,
    licensureRate: 100,
  });

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);

      const [triageRes, apptRes, docRes] = await Promise.allSettled([
        triageApi.getAllTriageResults(),
        appointmentApi.getAllAppointments(),
        doctorApi.getAllDoctors(),
      ]);

      // Process Triage DB records
      const triageList = triageRes.status === 'fulfilled' && Array.isArray(triageRes.value) ? triageRes.value : [];
      const totalTriage = triageList.length;

      if (totalTriage > 0) {
        let g = 0, y = 0, r = 0;
        triageList.forEach(t => {
          const level = (t.riskLevel || t.triageTag || '').toUpperCase();
          if (level.includes('GREEN') || level.includes('LOW')) g++;
          else if (level.includes('YELLOW') || level.includes('MEDIUM') || level.includes('PRIORITY')) y++;
          else if (level.includes('RED') || level.includes('HIGH') || level.includes('EMERGENCY')) r++;
          else g++; // Default routine
        });

        setTriageStats({
          total: totalTriage,
          greenCount: g,
          greenPct: Math.round((g / totalTriage) * 100),
          yellowCount: y,
          yellowPct: Math.round((y / totalTriage) * 100),
          redCount: r,
          redPct: Math.round((r / totalTriage) * 100),
        });
      } else {
        setTriageStats({ total: 0, greenCount: 0, greenPct: 0, yellowCount: 0, yellowPct: 0, redCount: 0, redPct: 0 });
      }

      // Process Appointment DB records
      const apptList = apptRes.status === 'fulfilled' && Array.isArray(apptRes.value) ? apptRes.value : [];
      const totalAppts = apptList.length;
      const vCount = apptList.filter(a => (a.consultType || 'video').toLowerCase() === 'video').length;
      const aCount = totalAppts - vCount;

      setConsultStats({
        total: totalAppts,
        videoCount: vCount,
        audioCount: aCount,
      });

      // Process Doctor DB records
      const docList = docRes.status === 'fulfilled' && Array.isArray(docRes.value) ? docRes.value : [];
      const totalDocs = docList.length;
      const verDocs = docList.filter(d => (d.status || '').toUpperCase() === 'VERIFIED' || (d.status || '').toUpperCase() === 'APPROVED').length;
      const rate = totalDocs > 0 ? Math.round((verDocs / totalDocs) * 100) : 100;

      setDoctorStats({
        total: totalDocs,
        verified: verDocs,
        licensureRate: rate,
      });

    } catch (err) {
      console.error('Failed to load health analytics from backend:', err);
      setError('Unable to fetch health analytics from database microservices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  return (
    <AdminLayout title="Health & System Analytics Dashboard">
      <div className="space-y-6">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-rose-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 rounded-2xl">
              <BarChart3 className="w-8 h-8 text-rose-400" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-rose-300 bg-white/10 px-3 py-0.5 rounded-full inline-block mb-1">
                Real-Time Health Analytics
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold">Rural Telemedicine Metrics</h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Population triage distribution, doctor allocation efficiency, and disease prevalence computed directly from HealthDB.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="p-12 text-center text-xs font-semibold text-slate-400">
            Loading health analytics from database microservices...
          </div>
        ) : (
          /* 3 Metric Charts Grid */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* AI Severity Triage Distribution */}
            <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-teal-600" /> AI Triage Severity Distribution
                </h3>
              </div>

              {triageStats.total === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center font-medium">
                  No triage records available in database.
                </p>
              ) : (
                <div className="space-y-3 pt-2">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-emerald-700">Green (Routine Care)</span>
                      <span>{triageStats.greenPct}% ({triageStats.greenCount} cases)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${triageStats.greenPct}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-amber-700">Yellow (Urgent Consultation)</span>
                      <span>{triageStats.yellowPct}% ({triageStats.yellowCount} cases)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${triageStats.yellowPct}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-rose-700">Red (Emergency SOS Protocol)</span>
                      <span>{triageStats.redPct}% ({triageStats.redCount} cases)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                      <div className="bg-rose-500 h-full rounded-full transition-all duration-500" style={{ width: `${triageStats.redPct}%` }} />
                    </div>
                  </div>
                </div>
              )}
            </Card>

            {/* Teleconsult Volume */}
            <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-indigo-600" /> Teleconsult Volume Breakdown
                </h3>
              </div>

              <div className="space-y-2.5 text-xs pt-1">
                <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
                  <span className="font-bold text-slate-800">Total Registered Appointments</span>
                  <span className="font-extrabold text-teal-700">{consultStats.total} Consults</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
                  <span className="font-bold text-slate-800">HD Video Consultations</span>
                  <span className="font-extrabold text-indigo-700">{consultStats.videoCount} Sessions</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
                  <span className="font-bold text-slate-800">Audio Tele-Calls</span>
                  <span className="font-extrabold text-emerald-700">{consultStats.audioCount} Sessions</span>
                </div>
              </div>
            </Card>

            {/* Doctor Onboarding & Licensing Rate */}
            <Card padding="p-6" className="bg-white border-slate-200 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-rose-600" /> Practitioner Licensure Rate
                </h3>
              </div>

              <div className="p-4 bg-rose-50/80 rounded-2xl border border-rose-100 space-y-2 text-center">
                <p className="text-3xl font-extrabold text-rose-900">{doctorStats.licensureRate}%</p>
                <p className="text-xs font-bold text-rose-700 uppercase tracking-wider">Admin Verified Credentials</p>
                <p className="text-[11px] text-rose-800">
                  {doctorStats.verified} of {doctorStats.total} doctor accounts activated with manual license check
                </p>
              </div>
            </Card>

          </div>
        )}

      </div>
    </AdminLayout>
  );
}
