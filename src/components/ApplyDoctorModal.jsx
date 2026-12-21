import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Stethoscope, CheckCircle2, Upload, FileText, UserCheck, ShieldCheck, AlertCircle } from 'lucide-react';
import Button from './Button';
import Input from './Input';
import { doctorApi } from '../services/api';
import { showError, showSuccess } from '../utils/sweetalert';

export default function ApplyDoctorModal({ isOpen, onClose }) {
  const [certificate, setCertificate] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    licenseNumber: '',
    specialization: 'General Medicine',
    experience: '',
    hospital: '',
    qualification: '',
    notes: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!certificate) {
      showError("Document Required", "Please upload your Medical License Certificate.");
      return;
    }

    setLoading(true);

    try {
      const formattedName = formData.fullName.trim().startsWith('Dr.')
        ? formData.fullName.trim()
        : `Dr. ${formData.fullName.trim()}`;

      if (!formData.password || formData.password.trim().length < 8) {
        setError('Password must be at least 8 characters long.');
        setLoading(false);
        return;
      }

      const payload = {
        userId: Math.floor(100000 + Math.random() * 900000),
        name: formattedName,
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone,
        specialty: formData.specialization,
        degree: formData.qualification || 'MBBS',
        experience: formData.experience ? `${formData.experience} Years` : '5 Years',
        hospital: formData.hospital || 'District Hospital',
        mciNumber: formData.licenseNumber,
        status: 'PENDING',
        rating: '4.9',
        fee: '₹150',
        image: '/doctor1.jpg'
      };

      // Register hashed credentials in auth-service & persist profile (without password) in doctor-service
      await doctorApi.apply(payload);

      setSubmitted(true);
    } catch (err) {
      console.error('Doctor application submit error:', err);
      setError('Failed to submit application to backend server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden my-8 border border-slate-100"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-700 p-6 text-white relative">
            <button
              onClick={onClose}
              className="absolute top-5 right-5 text-teal-100 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/15 rounded-2xl backdrop-blur-md">
                <Stethoscope className="w-7 h-7 text-teal-200" />
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-teal-200 bg-white/15 px-2.5 py-0.5 rounded-full inline-block mb-1">
                  Medical Practitioner Portal
                </span>
                <h2 className="text-2xl font-bold">Apply as Doctor</h2>
                <p className="text-sm text-teal-100 mt-0.5">
                  Join our rural teleconsultation network. Admin verification required before login.
                </p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 max-h-[80vh] overflow-y-auto">
            {submitted ? (
              <div className="py-10 px-4 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800">Application Submitted!</h3>
                <p className="text-slate-600 max-w-md mx-auto text-sm leading-relaxed">
                  Thank you, <strong className="text-teal-700">Dr. {formData.fullName || 'Practitioner'}</strong>. Your credentials and medical license (<code className="bg-slate-100 px-2 py-0.5 rounded text-teal-800">{formData.licenseNumber || 'PENDING'}</code>) have been sent to the Admin Verification Team.
                </p>
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 max-w-md mx-auto text-left text-xs text-amber-800 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Verification Procedure:</strong>
                    <p className="mt-0.5 text-amber-700">
                      Direct doctor registration is disabled for patient safety. Once the Admin verifies your license, your account will be activated and you can log in with email <strong>{formData.email}</strong>.
                    </p>
                  </div>
                </div>
                <div className="pt-4">
                  <Button variant="primary" onClick={handleReset}>
                    Done & Close
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="bg-teal-50/70 border border-teal-100 rounded-2xl p-3.5 flex items-center gap-3 text-xs text-teal-900">
                  <AlertCircle className="w-5 h-5 text-teal-600 shrink-0" />
                  <p>
                    <strong>Note:</strong> All applications are reviewed by Chief Admin. Your account will be activated upon license approval.
                  </p>
                </div>

                {error && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Full Name with Title"
                    placeholder="e.g. Dr. Rajesh Kumar"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="doctor@hospital.org"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Login Password"
                    type="password"
                    placeholder="Set a strong password for login"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Mobile Number"
                    type="tel"
                    placeholder="+91 98765 43210"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Medical License / Registration No."
                    placeholder="e.g. MCI-2023-89021"
                    name="licenseNumber"
                    value={formData.licenseNumber}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Specialization"
                    type="select"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    options={[
                      { value: 'General Medicine', label: 'General Medicine' },
                      { value: 'Pediatrics', label: 'Pediatrics' },
                      { value: 'Gynecology & Obstetrics', label: 'Gynecology & Obstetrics' },
                      { value: 'Cardiology', label: 'Cardiology' },
                      { value: 'Dermatology', label: 'Dermatology' },
                      { value: 'Orthopedics', label: 'Orthopedics' },
                      { value: 'Pulmonology', label: 'Pulmonology' },
                    ]}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Years of Experience"
                    type="number"
                    placeholder="e.g. 8"
                    name="experience"
                    value={formData.experience}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Highest Qualification"
                    placeholder="MBBS, MD (General Medicine)"
                    name="qualification"
                    value={formData.qualification}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <Input
                    label="Current Hospital / Clinic"
                    placeholder="District Civil Hospital / Private Clinic"
                    name="hospital"
                    value={formData.hospital}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    Upload Medical Degree / License Certificate (PDF/JPG)
                  </label>

                  <label
                    htmlFor="certificateUpload"
                    className="flex flex-col items-center justify-center border-2 border-dashed border-teal-300 hover:border-teal-500 rounded-2xl p-6 cursor-pointer bg-slate-50 hover:bg-teal-50 transition-all"
                  >
                    <Upload className="w-10 h-10 text-teal-600 mb-2" />

                    {certificate ? (
                      <>
                        <p className="text-sm font-semibold text-slate-800">
                          {certificate.name}
                        </p>

                        <p className="text-xs text-emerald-600 mt-1">
                          {(certificate.size / 1024 / 1024).toFixed(2)} MB uploaded
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-semibold text-slate-700">
                          Click to upload your certificate
                        </p>

                        <p className="text-xs text-slate-500 mt-1">
                          PDF, JPG, JPEG or PNG (Maximum 10 MB)
                        </p>
                      </>
                    )}

                    <input
                      id="certificateUpload"
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (!file) return;
                        if (file.size > 10 * 1024 * 1024) {
                          showError("File Too Large", "Maximum file size allowed is 10MB.");
                          return;
                        }
                        setCertificate(file);
                      }}
                    />
                  </label>

                  {certificate && (
                    <div className="mt-3 flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                      <div className="flex items-center gap-3">
                        <FileText className="w-6 h-6 text-emerald-600" />
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {certificate.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {(certificate.size / 1024).toFixed(0)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCertificate(null)}
                        className="text-red-500 hover:text-red-700 text-sm font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                  <Button type="button" variant="ghost" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" isLoading={loading} icon={UserCheck}>
                    Submit Application to Admin
                  </Button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
