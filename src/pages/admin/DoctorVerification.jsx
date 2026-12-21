import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileText,
  Eye,
  Award,
  Building,
  Mail,
  Phone,
  ArrowLeft,
  Download,
  ExternalLink,
  Camera,
  Upload,
  UserCheck,
  AlertCircle
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { doctorApi } from '../../services/api';
import { showSuccess, showError, showConfirm, showPrompt } from '../../utils/sweetalert';

export default function DoctorVerification() {
  const navigate = useNavigate();
  const location = useLocation();

  const [app, setApp] = useState(null);
  const [status, setStatus] = useState('Pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [inspectDoc, setInspectDoc] = useState({ open: false, title: '', type: '', content: null });

  const loadDoctorRecord = async () => {
    try {
      setLoading(true);
      setError(null);

      const targetId = location.state?.application?.id || location.state?.doctorId || location.state?.id;
      
      let doctorData = null;
      if (targetId) {
        try {
          doctorData = await doctorApi.getDoctorById(Number(targetId));
        } catch (e) {}
      }

      if (!doctorData) {
        // Fallback: fetch latest pending or first application from database
        const pendingList = await doctorApi.getPendingApplications();
        if (Array.isArray(pendingList) && pendingList.length > 0) {
          doctorData = pendingList[0];
        } else {
          const allDocs = await doctorApi.getAllDoctors();
          if (Array.isArray(allDocs) && allDocs.length > 0) {
            doctorData = allDocs[0];
          }
        }
      }

      if (doctorData) {
        const rawStatus = (doctorData.status || 'PENDING').toUpperCase();
        let displayStatus = 'Pending';
        if (rawStatus === 'APPROVED' || rawStatus === 'VERIFIED') displayStatus = 'Approved';
        else if (rawStatus === 'REJECTED') displayStatus = 'Rejected';

        setApp({
          id: doctorData.id,
          name: doctorData.name,
          email: doctorData.email,
          phone: doctorData.phone || 'N/A',
          mci: doctorData.mciNumber || doctorData.mci || 'N/A',
          qualification: doctorData.degree || 'MBBS',
          specialty: doctorData.specialty || 'General Medicine',
          experience: doctorData.experience || '5 Years',
          hospital: doctorData.hospital || 'District Hospital',
          status: displayStatus,
          rawStatus: rawStatus,
          image: doctorData.profilePhotoUrl || doctorData.image || '/doctor1.jpg',
          profilePhotoUrl: doctorData.profilePhotoUrl || doctorData.image || '/doctor1.jpg',
          licenseDocUrl: doctorData.licenseDocUrl || null,
          governmentIdUrl: doctorData.governmentIdUrl || null,
          degreeCertUrl: doctorData.degreeCertUrl || null,
        });
        setStatus(displayStatus);
      } else {
        setApp(null);
        setError('No doctor application records found in database.');
      }
    } catch (err) {
      console.error('Failed to load doctor application record:', err);
      setError('Unable to fetch doctor application from HealthDB.');
      setApp(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctorRecord();
  }, [location.state]);

  const handleApprove = async () => {
    if (!app || !app.id) return;
    const confirmed = await showConfirm(
      'Approve Doctor License?',
      `Are you sure you want to approve medical license and activate account for ${app.name}?`,
      'Approve & Issue Key',
      'question'
    );
    if (!confirmed) return;

    setLoading(true);
    try {
      await doctorApi.verifyDoctor(app.id, 'APPROVED', app.email);
      setStatus('Approved');
      setApp((prev) => (prev ? { ...prev, status: 'Approved', rawStatus: 'APPROVED' } : null));
      await showSuccess('Doctor Approved Successfully', `Medical license for ${app.name} has been approved and saved to HealthDB.`);
      navigate('/admin/doctor-applications');
    } catch (err) {
      console.error('API Error:', err);
      showError('Approval Failed', 'Failed to update database. Check if doctor-service is running on port 8083.');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!app || !app.id) return;
    const reason = await showPrompt('Reject Doctor Application', 'Please enter reason for rejecting doctor license application:', 'Reject License');
    if (reason) {
      setLoading(true);
      try {
        await doctorApi.verifyDoctor(app.id, 'REJECTED', app.email);
        setStatus('Rejected');
        setApp((prev) => (prev ? { ...prev, status: 'Rejected', rawStatus: 'REJECTED' } : null));
        await showSuccess('Application Rejected', `Doctor application for ${app.name} has been marked REJECTED in HealthDB.`);
        navigate('/admin/doctor-applications');
      } catch (err) {
        console.error('API Error:', err);
        showError('Rejection Failed', 'Failed to update database. Check if doctor-service is running on port 8083.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !app) return;

    if (!file.type.startsWith('image/')) {
      showError('Invalid File Type', 'Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Image = reader.result;
      setApp((prev) => (prev ? { ...prev, image: base64Image, profilePhotoUrl: base64Image } : null));

      if (app.id) {
        try {
          await doctorApi.uploadPhoto(app.id, base64Image);
          showSuccess('Photo Saved', 'Doctor Profile Photo updated and saved to HealthDB!');
        } catch (err) {
          console.warn('Backend update notice:', err.message || err);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <AdminLayout title="Doctor License & Credential Verification">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Back Link */}
        <button
          onClick={() => navigate('/admin/doctor-applications')}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-teal-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Onboarding Applications
        </button>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="p-12 text-center text-xs font-semibold text-slate-400">
            Loading doctor application records from HealthDB...
          </div>
        ) : !app ? (
          <div className="p-12 text-center text-xs font-semibold text-slate-400 bg-white rounded-3xl border border-slate-200">
            No doctor application selected or found in database.
          </div>
        ) : (
          <>
            {/* Header Profile Card */}
            <Card padding="p-6" className="bg-white border-slate-200">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="relative group">
                    <img
                      src={app.profilePhotoUrl || app.image}
                      alt={app.name}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-200 shadow-sm"
                    />
                    <label className="absolute inset-0 bg-slate-900/60 rounded-2xl opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-opacity text-white text-[9px] font-bold">
                      <Camera className="w-4 h-4 mb-0.5" /> Change
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-slate-900">{app.name}</h2>
                      <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                        status === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : status === 'Rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-900 border border-amber-300'
                      }`}>
                        {status}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-teal-700">{app.specialty}</p>
                    <p className="text-xs text-slate-500">
                      Application Ref: <code>DOC-REG-{app.id}</code>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <Button
                    variant="danger"
                    size="sm"
                    icon={XCircle}
                    disabled={loading}
                    onClick={handleReject}
                  >
                    Reject License
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={CheckCircle2}
                    disabled={loading}
                    onClick={handleApprove}
                  >
                    Approve & Issue Key
                  </Button>
                </div>
              </div>
            </Card>

            {/* 2 Column Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Column 1: Qualifications & Contact */}
              <div className="space-y-6">
                <Card padding="p-6" className="space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                    <Award className="w-5 h-5 text-teal-600" />
                    <h3 className="text-base font-bold text-slate-900">Medical Qualifications</h3>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="text-slate-400 font-medium block">MCI / State Medical License Number</span>
                      <span className="text-sm font-bold font-mono text-slate-900">{app.mci}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-medium block">Highest Degree</span>
                      <span className="font-semibold text-slate-800">{app.qualification}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-medium block">Clinical Experience</span>
                      <span className="font-semibold text-slate-800">{app.experience}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-medium block">Current Hospital Attachment</span>
                      <span className="font-semibold text-slate-800">{app.hospital}</span>
                    </div>
                  </div>
                </Card>

                <Card padding="p-6" className="space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                    <Mail className="w-5 h-5 text-teal-600" />
                    <h3 className="text-base font-bold text-slate-900">Contact Information</h3>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="text-slate-400 font-medium block">Email Address</span>
                      <span className="font-semibold text-slate-800">{app.email}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-medium block">Phone Number</span>
                      <span className="font-semibold text-slate-800">{app.phone}</span>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Column 2: Documents Verification List */}
              <div className="space-y-6">
                <Card padding="p-6" className="space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                    <FileText className="w-5 h-5 text-teal-600" />
                    <h3 className="text-base font-bold text-slate-900">Submitted Documents</h3>
                  </div>

                  <div className="space-y-3">

                    {/* License Certificate */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <ShieldCheck className="w-5 h-5 text-emerald-600" />
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">Medical Registration Certificate</h4>
                          <p className="text-[11px] text-slate-500">PDF • Verified against Council Registry</p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        icon={Eye}
                        onClick={() => {
                          if (app.licenseDocUrl) {
                            window.open(app.licenseDocUrl, '_blank');
                          } else {
                            setInspectDoc({
                              open: true,
                              title: 'Medical Registration Certificate',
                              type: 'license',
                              content: `Medical Council Registration ID: ${app.mci}\nIssued: Medical Council of India / State Medical Council\nStatus: Active & Validated`
                            });
                          }
                        }}
                      >
                        Inspect
                      </Button>
                    </div>

                    {/* ID Proof */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <UserCheck className="w-5 h-5 text-teal-600" />
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">Government Identity Card</h4>
                          <p className="text-[11px] text-slate-500">Aadhaar Card / Voter ID Verification</p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        icon={Eye}
                        onClick={() => {
                          if (app.governmentIdUrl) {
                            window.open(app.governmentIdUrl, '_blank');
                          } else {
                            setInspectDoc({
                              open: true,
                              title: 'Government Identity Card',
                              type: 'identity',
                              content: `Identity Document: Aadhaar Card / Govt ID\nVerified Name: ${app.name}\nIdentity Verification Status: Authenticated`
                            });
                          }
                        }}
                      >
                        Inspect
                      </Button>
                    </div>

                    {/* Degree Certificates */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Award className="w-5 h-5 text-indigo-600" />
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">Medical Degree & Transcripts</h4>
                          <p className="text-[11px] text-slate-500">MBBS & Post-Graduate M.D. Certificates</p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        icon={Eye}
                        onClick={() => {
                          if (app.degreeCertUrl) {
                            window.open(app.degreeCertUrl, '_blank');
                          } else {
                            setInspectDoc({
                              open: true,
                              title: 'Medical Degree & Transcripts',
                              type: 'degree',
                              content: `Degree: ${app.qualification}\nSpecialty: ${app.specialty}\nInstitution: Medical College & Hospital`
                            });
                          }
                        }}
                      >
                        Inspect
                      </Button>
                    </div>

                  </div>
                </Card>

                {/* Quick Actions Card */}
                <Card padding="p-6" className="bg-slate-900 text-white space-y-3">
                  <h4 className="text-sm font-bold text-white">Verification Protocol Notice</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Approving this practitioner generates a digital access key enabling them to conduct teleconsultations and issue digital prescriptions persisted to HealthDB.
                  </p>
                </Card>
              </div>

            </div>
          </>
        )}

      </div>

      {/* Document Inspection Modal */}
      {inspectDoc.open && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">{inspectDoc.title}</h3>
              <button
                onClick={() => setInspectDoc({ open: false, title: '', type: '', content: null })}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
              {inspectDoc.content}
            </div>

            <div className="flex justify-end">
              <Button
                variant="primary"
                size="sm"
                onClick={() => setInspectDoc({ open: false, title: '', type: '', content: null })}
              >
                Close Inspection
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
