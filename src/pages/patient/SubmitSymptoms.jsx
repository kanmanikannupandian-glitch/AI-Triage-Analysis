import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  Thermometer,
  Clock,
  AlertTriangle,
  Upload,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Mic,
  Heart,
  Droplet,
  ShieldCheck
} from 'lucide-react';
import PatientLayout from '../../components/PatientLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { triageApi, sanitizeId } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { showError, showSuccess } from '../../utils/sweetalert';

export default function SubmitSymptoms() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    selectedSymptoms: ['Fever', 'Cough'],
    severity: 'Moderate',
    duration: '2 to 3 days',
    systolicBP: '120',
    diastolicBP: '80',
    sugarLevel: '110',
    temperature: '100.2',
    heartRate: '76',
    oxygenLevel: '98',
    conditions: 'Hypertension',
    medications: 'Paracetamol 500mg',
    additionalNotes: 'Fever gets slightly higher during evening. Mild headache.',
  });

  const symptomOptions = [
    'Fever',
    'Cough & Cold',
    'Headache',
    'Shortness of Breath',
    'Body Ache & Fatigue',
    'Abdominal Pain',
    'Skin Rash / Swelling',
    'Nausea / Vomiting',
    'Dizziness',
    'Joint Pain',
    'Sore Throat',
    'Chest Tightness',
  ];

  const handleSymptomToggle = (sym) => {
    if (formData.selectedSymptoms.includes(sym)) {
      setFormData({
        ...formData,
        selectedSymptoms: formData.selectedSymptoms.filter((s) => s !== sym),
      });
    } else {
      setFormData({
        ...formData,
        selectedSymptoms: [...formData.selectedSymptoms, sym],
      });
    }
  };

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmitTriage = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const rawId = user?.id || user?.userId || user?.patientId;
    const targetPatientId = sanitizeId(rawId);

    const payload = {
      patientId: Number(targetPatientId),
      systolicBP: parseInt(formData.systolicBP) || 120,
      diastolicBP: parseInt(formData.diastolicBP) || 80,
      sugarLevel: parseInt(formData.sugarLevel) || 110,
      temperature: parseFloat(formData.temperature) || 98.6,
      heartRate: parseInt(formData.heartRate) || 72,
      oxygenLevel: parseInt(formData.oxygenLevel) || 98,
      symptoms: formData.selectedSymptoms,
      severity: formData.severity,
      conditions: formData.conditions,
      medications: formData.medications,
    };

    try {
      const result = await triageApi.assessTriage(payload);
      setLoading(false);
      await showSuccess('Triage Assessment Complete', `Risk Score: ${result.riskScore || 0}% (${result.riskLevel || 'Low'}). Result stored in HealthDB.`);
      navigate('/patient/ai-analysis', { state: { triageResult: result } });
    } catch (err) {
      setLoading(false);
      const errDetail = err.response?.data?.error || err.message || 'Failed to connect to backend Triage Service.';
      setError(errDetail);
      showError('Triage Service Error', errDetail);
    }
  };

  return (
    <PatientLayout title="AI Symptom Triage Assessment">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-700 bg-teal-100 px-3 py-1 rounded-full">
            Clinical AI Triage Assistant Engine
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Submit Your Health Vitals & Symptoms</h2>
          <p className="text-xs text-slate-500 max-w-xl mx-auto">
            Input your symptoms and vitals. The Triage Engine generates a real-time clinical risk score and recommendation.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span className={step >= 1 ? 'text-teal-600' : ''}>1. Select Symptoms</span>
            <span className={step >= 2 ? 'text-teal-600' : ''}>2. Vitals Entry</span>
            <span className={step >= 3 ? 'text-teal-600' : ''}>3. Severity & Notes</span>
            <span className={step >= 4 ? 'text-teal-600' : ''}>4. Review & Submit</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-teal-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Body */}
        <Card padding="p-6" className="bg-white border-slate-200">
          <form onSubmit={handleSubmitTriage} className="space-y-6">
            
            {/* Step 1: Symptoms Selection */}
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-teal-600" />
                  Select Experienced Symptoms
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {symptomOptions.map((sym) => {
                    const isSelected = formData.selectedSymptoms.includes(sym);
                    return (
                      <button
                        type="button"
                        key={sym}
                        onClick={() => handleSymptomToggle(sym)}
                        className={`p-3.5 rounded-2xl text-xs font-semibold border transition-all text-left flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-teal-50 border-teal-500 text-teal-900 shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span>{sym}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Vitals Input */}
            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Thermometer className="w-5 h-5 text-teal-600" />
                  Recorded Patient Vitals
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Temperature (°F)</label>
                    <Input
                      type="number"
                      step="0.1"
                      value={formData.temperature}
                      onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                      placeholder="e.g. 98.6"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Oxygen Saturation (SpO2 %)</label>
                    <Input
                      type="number"
                      value={formData.oxygenLevel}
                      onChange={(e) => setFormData({ ...formData, oxygenLevel: e.target.value })}
                      placeholder="e.g. 98"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Systolic Blood Pressure (mmHg)</label>
                    <Input
                      type="number"
                      value={formData.systolicBP}
                      onChange={(e) => setFormData({ ...formData, systolicBP: e.target.value })}
                      placeholder="e.g. 120"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Diastolic Blood Pressure (mmHg)</label>
                    <Input
                      type="number"
                      value={formData.diastolicBP}
                      onChange={(e) => setFormData({ ...formData, diastolicBP: e.target.value })}
                      placeholder="e.g. 80"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Heart Rate / Pulse (BPM)</label>
                    <Input
                      type="number"
                      value={formData.heartRate}
                      onChange={(e) => setFormData({ ...formData, heartRate: e.target.value })}
                      placeholder="e.g. 72"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Blood Sugar Level (mg/dL)</label>
                    <Input
                      type="number"
                      value={formData.sugarLevel}
                      onChange={(e) => setFormData({ ...formData, sugarLevel: e.target.value })}
                      placeholder="e.g. 110"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Severity & History */}
            {step === 3 && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-teal-600" />
                  Symptom Severity & Medical History
                </h3>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Self-Reported Symptom Severity</label>
                  <select
                    value={formData.severity}
                    onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-teal-500"
                  >
                    <option value="Mild">Mild (Manageable discomfort)</option>
                    <option value="Moderate">Moderate (Interferes with daily activity)</option>
                    <option value="Severe">Severe (Urgent discomfort / High discomfort)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Pre-existing Medical Conditions</label>
                  <Input
                    type="text"
                    value={formData.conditions}
                    onChange={(e) => setFormData({ ...formData, conditions: e.target.value })}
                    placeholder="e.g. Hypertension, Asthma, Diabetes"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Current Medications</label>
                  <Input
                    type="text"
                    value={formData.medications}
                    onChange={(e) => setFormData({ ...formData, medications: e.target.value })}
                    placeholder="e.g. Paracetamol, Insulin"
                  />
                </div>
              </div>
            )}

            {/* Step 4: Summary & Submit */}
            {step === 4 && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-teal-600" />
                  Review Triage Payload & Send to AI Engine
                </h3>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-xs text-slate-700">
                  <p><strong>Selected Symptoms:</strong> {formData.selectedSymptoms.join(', ') || 'None'}</p>
                  <p><strong>Vitals:</strong> Temp: {formData.temperature}°F | SpO2: {formData.oxygenLevel}% | BP: {formData.systolicBP}/{formData.diastolicBP} mmHg | Pulse: {formData.heartRate} BPM</p>
                  <p><strong>Severity & History:</strong> {formData.severity} | History: {formData.conditions || 'None'}</p>
                </div>

                <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-800 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>Your vitals and symptoms will be evaluated by the Triage Engine and stored in the database.</span>
                </div>
              </div>
            )}

            {/* Form Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              {step > 1 ? (
                <Button type="button" variant="outline" size="sm" onClick={handleBack} icon={ArrowLeft}>
                  Back
                </Button>
              ) : (
                <div />
              )}

              {step < 4 ? (
                <Button type="button" variant="primary" size="sm" onClick={handleNext} icon={ArrowRight}>
                  Next Step
                </Button>
              ) : (
                <Button type="submit" variant="primary" size="md" loading={loading} icon={Sparkles}>
                  Analyze Symptoms & Generate AI Triage
                </Button>
              )}
            </div>

          </form>
        </Card>

      </div>
    </PatientLayout>
  );
}
