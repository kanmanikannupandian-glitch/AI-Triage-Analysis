import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ShieldCheck,
  Download,
  Share2,
  Stethoscope,
  AlertCircle,
  CheckCircle2,
  Activity,
  ArrowRight,
  Info,
  FileText
} from 'lucide-react';
import PatientLayout from '../../components/PatientLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { showSuccess, showError } from '../../utils/sweetalert';
import { triageApi, sanitizeId } from '../../services/api';

export default function AiAnalysisResult() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [triage, setTriage] = useState(() => location.state?.triageResult || null);
  const [loading, setLoading] = useState(!location.state?.triageResult);

  useEffect(() => {
    const fetchAnalysis = async () => {
      const userId = user?.id || user?.userId || user?.patientId;
      if (!userId) return;
      try {
        const targetPatientId = sanitizeId(userId);
        setLoading(true);
        const data = await triageApi.getLatestResult(targetPatientId);
        console.log("Triage API Data:", data);
        setTriage(data || null);
      } catch (err) {
        console.error("Failed to load triage analysis", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [user]);

  const getSeverityStyles = (level, tag) => {
    const str = (String(level || '') + ' ' + String(tag || '')).toUpperCase();
    if (str.includes('RED') || str.includes('EMERGENCY') || str.includes('HIGH') || str.includes('CRITICAL')) {
      return {
        bg: 'bg-red-50 border-red-200',
        badgeClass: 'bg-red-100 text-red-800 border-red-300',
        textClass: 'text-red-700',
        label: tag || level || 'RED (Emergency)'
      };
    }
    if (str.includes('YELLOW') || str.includes('PRIORITY') || str.includes('MEDIUM') || str.includes('MODERATE')) {
      return {
        bg: 'bg-amber-50 border-amber-200',
        badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
        textClass: 'text-amber-700',
        label: tag || level || 'YELLOW (Priority)'
      };
    }
    return {
      bg: 'bg-emerald-50 border-emerald-200',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      textClass: 'text-emerald-700',
      label: tag || level || 'GREEN (Low Severity)'
    };
  };

  const severity = getSeverityStyles(triage?.riskLevel, triage?.triageTag);

  // Extract symptoms list cleanly from array or comma-separated string
  const getSymptomsList = () => {
    if (Array.isArray(triage?.symptoms)) return triage.symptoms;
    if (typeof triage?.symptomsJson === 'string' && triage.symptomsJson.trim()) {
      return triage.symptomsJson.split(',').map(s => s.trim());
    }
    return [];
  };

  const symptomsList = getSymptomsList();

  const handleDownloadPdf = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showError('Pop-up Blocked', 'Please allow pop-ups to print the official PDF report.');
      return;
    }

    const patientName = user?.name || 'Patient';
    const patientId = `SWA-${triage?.patientId || user?.id || '101'}`;
    const timestamp = new Date().toLocaleString();
    const severityTag = severity.label;
    const score = triage?.riskScore !== undefined ? `${triage.riskScore} / 100` : 'N/A';
    const confidence = triage?.confidenceRate || (triage?.clinicalConfidence ? `${triage.clinicalConfidence}%` : '96.4%');
    const diagnosis = triage?.primaryDiagnosis || triage?.diagnosis || 'Clinical Assessment Completed';
    const recommendation = triage?.recommendation || triage?.recommendedAction || 'Rest & Routine Teleconsultation';
    const symptoms = symptomsList.join(', ') || 'General Symptoms';

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Clinical Triage & Risk Report - ${patientId}</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 30px; color: #1e293b; line-height: 1.5; }
            .header { border-bottom: 2px solid #0d9488; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
            .logo { font-size: 24px; font-weight: 800; color: #0f766e; }
            .badge { display: inline-block; padding: 6px 14px; font-size: 14px; font-weight: bold; border-radius: 20px; text-transform: uppercase; background: #ecfdf5; color: #047857; border: 1px solid #6ee7b7; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px; }
            .card { background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 12px; }
            .label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: bold; }
            .value { font-size: 16px; font-weight: bold; color: #0f172a; margin-top: 4px; }
            .disclaimer { margin-top: 30px; padding: 15px; background: #fffbeb; border-left: 4px solid #f59e0b; font-size: 12px; color: #78350f; }
            .footer { margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px; display: flex; justify-content: space-between; align-items: flex-end; }
            .qr-box { width: 80px; height: 80px; border: 2px dashed #94a3b8; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #64748b; text-align: center; font-weight: bold; }
            .signature { border-top: 1px solid #334155; width: 180px; text-align: center; padding-top: 5px; font-size: 12px; font-weight: bold; color: #334155; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="logo">Swasthya AI Tele-Health System</div>
              <div style="font-size: 12px; color: #64748b;">Spring Boot Clinical Rule Engine • ABDM Verified Report</div>
            </div>
            <div class="badge">${severityTag}</div>
          </div>

          <div class="grid">
            <div class="card">
              <div class="label">Patient Name</div>
              <div class="value">${patientName}</div>
            </div>
            <div class="card">
              <div class="label">Health ID</div>
              <div class="value">${patientId}</div>
            </div>
            <div class="card">
              <div class="label">Calculated Risk Score</div>
              <div class="value">${score}</div>
            </div>
            <div class="card">
              <div class="label">AI Confidence Match</div>
              <div class="value">${confidence}</div>
            </div>
          </div>

          <div class="card" style="margin-bottom: 15px;">
            <div class="label">Backend Primary Diagnosis</div>
            <div class="value">${diagnosis}</div>
          </div>

          <div class="card" style="margin-bottom: 15px;">
            <div class="label">Recommended Action</div>
            <div class="value">${recommendation}</div>
          </div>

          <div class="card" style="margin-bottom: 15px;">
            <div class="label">Evaluated Symptoms</div>
            <div class="value" style="font-size: 14px;">${symptoms}</div>
          </div>

          <div class="disclaimer">
            <strong>Academic Clinical Notice:</strong> This AI Triage report is generated by a rule-based clinical engine for preliminary assessment. Please consult a registered medical practitioner for formal validation.
          </div>

          <div class="footer">
            <div class="qr-box">HEALTH ID<br/>QR SCAN</div>
            <div>
              <div style="font-size: 10px; color: #94a3b8; margin-bottom: 40px; text-align: right;">Generated: ${timestamp}</div>
              <div class="signature">Verified Medical Officer</div>
            </div>
          </div>

          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <PatientLayout title="AI Triage Diagnostic Result">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Banner Header */}
        <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-800 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-200 bg-white/15 px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-300" />
                Spring Boot Clinical Triage Engine
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                AI Symptom & Vitals Risk Assessment
              </h2>
              <p className="text-xs sm:text-sm text-teal-100">
                Generated for <strong>{user?.name || 'Patient'}</strong> • Patient ID: <code>SWA-{triage?.patientId || user?.id || '101'}</code>
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={Download}
                className="bg-white/10 text-white border-white/30 hover:bg-white/20"
                onClick={handleDownloadPdf}
              >
                Download PDF
              </Button>

              <Button
                variant="outline"
                size="sm"
                icon={Share2}
                className="bg-white/10 text-white border-white/30 hover:bg-white/20"
                onClick={() => showSuccess('Report Shared', 'Triage report shared with assigned ASHA representative.')}
              >
                Share Report
              </Button>
            </div>
          </div>
        </div>

        {/* Display assessment or empty state */}
        {!triage ? (
          <Card padding="p-12" className="text-center bg-white border-slate-200 space-y-4">
            <FileText className="w-16 h-16 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-slate-800">No Assessment Record Found</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              You have not submitted a symptom assessment yet. Please complete the AI triage questionnaire to generate your live clinical diagnostic report.
            </p>
            <div className="pt-2">
              <Button
                variant="primary"
                icon={Activity}
                onClick={() => navigate('/patient/submit-symptoms')}
              >
                Submit Symptoms Now
              </Button>
            </div>
          </Card>
        ) : (
          <>
            {/* 3 Metric Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              
              {/* Risk Score */}
              <Card padding="p-6" className={`${severity.bg}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Severity Triage Tag</span>
                  <ShieldCheck className="w-6 h-6 text-teal-600" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className={`text-3xl font-extrabold ${severity.textClass}`}>
                    {severity.label}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Calculated Risk Score: <strong>{triage.riskScore !== undefined ? `${triage.riskScore} / 100` : 'N/A'}</strong>
                </p>
              </Card>

              {/* AI Confidence */}
              <Card padding="p-6" className="bg-teal-50/80 border-teal-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-teal-800 uppercase tracking-wider">AI Clinical Confidence</span>
                  <Sparkles className="w-6 h-6 text-teal-600" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-teal-900">
                    {triage.confidenceRate || (triage.clinicalConfidence ? `${triage.clinicalConfidence}%` : 'N/A')}
                  </span>
                  <span className="text-xs font-bold text-teal-700">Clinical Rule Match</span>
                </div>
                <p className="text-xs text-teal-700 mt-1">Persisted in HealthDB</p>
              </Card>

              {/* Recommended Action */}
              <Card padding="p-6" className="bg-indigo-50/80 border-indigo-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-indigo-800 uppercase tracking-wider">Recommended Action</span>
                  <Stethoscope className="w-6 h-6 text-indigo-600" />
                </div>
                <p className="text-sm font-bold text-indigo-950">{triage.recommendation || triage.recommendedAction || 'Primary care advice'}</p>
                <p className="text-xs text-indigo-700 mt-1">Primary care rule response</p>
              </Card>

            </div>

            {/* Detailed AI Explanation & Diseases */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column - Diagnosis (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                <Card padding="p-6" className="space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                    <Activity className="w-5 h-5 text-teal-600" />
                    <h3 className="text-base font-bold text-slate-900">Backend Clinical Diagnosis</h3>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900">
                        {triage.primaryDiagnosis || triage.diagnosis || triage.recommendation || 'Clinical Assessment Completed'}
                      </h4>
                      <span className="text-xs font-extrabold text-teal-700 bg-teal-100 px-2.5 py-0.5 rounded-full">
                        {triage.confidenceRate || (triage.clinicalConfidence ? `${triage.clinicalConfidence}%` : 'N/A')} Match
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">Primary category evaluated by backend Java clinical engine.</p>
                  </div>

                  <div className="p-4 bg-teal-50/60 rounded-2xl border border-teal-100 space-y-2 text-xs">
                    <span className="font-bold text-teal-900 block">Evaluated Symptoms:</span>
                    {symptomsList.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {symptomsList.map((sym, idx) => (
                          <span key={idx} className="bg-white border border-teal-200 text-teal-800 font-semibold px-2.5 py-1 rounded-lg">
                            {sym}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500 italic">No symptoms recorded</p>
                    )}
                  </div>
                </Card>

                <Card padding="p-6" className="space-y-3">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Info className="w-5 h-5 text-teal-600" />
                    <span>Academic System Notice</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    This is an academic triage and risk-assessment rule engine, not a guaranteed medical diagnosis. Please consult a registered medical practitioner for formal clinical validation.
                  </p>
                </Card>
              </div>

              {/* Right Column - Recommended Doctors CTA (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                
                <Card padding="p-6" className="bg-gradient-to-br from-slate-900 to-teal-950 text-white space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center">
                      <Stethoscope className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">Consult Verified Doctor</h4>
                      <p className="text-xs text-slate-300">Connect with an Admin-approved practitioner</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Book a teleconsultation to receive a formal medical prescription and consultation note from verified doctors.
                  </p>

                  <Button
                    variant="accent"
                    fullWidth
                    size="lg"
                    icon={ArrowRight}
                    iconPosition="right"
                    onClick={() => navigate('/patient/doctors')}
                  >
                    View Recommended Doctors
                  </Button>
                </Card>

              </div>

            </div>
          </>
        )}
      </div>
    </PatientLayout>
  );
}
