import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Stethoscope,
  Activity,
  Bot,
  WifiOff,
  Volume2,
  Users,
  ShieldCheck,
  Award,
  ChevronDown,
  ChevronRight,
  PhoneCall,
  Mail,
  MapPin,
  CheckCircle,
  Clock,
  Sparkles,
  HeartPulse,
  UserCheck,
  Video,
  FileSpreadsheet,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import ApplyDoctorModal from '../components/ApplyDoctorModal';

export default function LandingPage() {
  const [applyDoctorOpen, setApplyDoctorOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const stats = [
    { label: 'Rural Patients Served', value: '50,000+', icon: Users, color: 'text-teal-600' },
    { label: 'AI Triage Accuracy', value: '98.4%', icon: Bot, color: 'text-emerald-600' },
    { label: 'Verified Doctors', value: '1,200+', icon: Stethoscope, color: 'text-cyan-600' },
    { label: 'Local Dialects Supported', value: '15+', icon: Volume2, color: 'text-indigo-600' },
  ];

  const features = [
    {
      icon: Bot,
      title: 'AI Smart Symptom Triage',
      description: 'Instant clinical severity analysis categorizing cases into Emergency, Urgent, or General Routine.',
      bg: 'bg-teal-50 text-teal-600',
    },
    {
      icon: Volume2,
      title: 'Multilingual Voice Assistant',
      description: 'Patients can speak symptoms in their local dialect. AI converts voice into structured medical history.',
      bg: 'bg-emerald-50 text-emerald-600',
    },
    {
      icon: WifiOff,
      title: 'Low-Bandwidth Teleconsultation',
      description: 'Optimized video and audio consultation that works seamlessly even on 2G/3G rural networks.',
      bg: 'bg-cyan-50 text-cyan-600',
    },
    {
      icon: ShieldCheck,
      title: 'Admin-Verified Doctors',
      description: 'Strict background & medical license verification by system admins before practitioner activation.',
      bg: 'bg-indigo-50 text-indigo-600',
    },
    {
      icon: FileSpreadsheet,
      title: 'Offline Vitals & EHR Sync',
      description: 'Health workers can log patient vitals offline, which auto-sync when network connectivity returns.',
      bg: 'bg-purple-50 text-purple-600',
    },
    {
      icon: AlertTriangle,
      title: 'Emergency SOS Protocol',
      description: 'Automated urgent dispatch alerts sent to nearest district hospital for high-risk critical patients.',
      bg: 'bg-rose-50 text-rose-600',
    },
  ];

  const services = [
    {
      title: 'Primary Health Assessment',
      desc: 'Quick 3-minute symptom check powered by medical AI models trained on primary healthcare guidelines.',
      tag: 'Instant',
      icon: Activity,
    },
    {
      title: 'Doctor Teleconsultation',
      desc: 'Connect with verified specialists via live video or phone call with instant digital prescription delivery.',
      tag: 'Live 24/7',
      icon: Video,
    },
    {
      title: 'Maternal & Child Care Triage',
      desc: 'Dedicated care pathways for pregnant mothers and infants in remote villages with reminder alerts.',
      tag: 'Specialized',
      icon: HeartPulse,
    },
    {
      title: 'Community Health Worker Hub',
      desc: 'Empowers ASHA and Anganwadi workers with digital diagnostic tools for doorstep health screenings.',
      tag: 'Empowerment',
      icon: Users,
    },
  ];

  const faqs = [
    {
      q: 'Can Doctors register directly on the platform?',
      a: 'No. For patient safety and regulatory compliance, doctors cannot register directly. Doctors must submit an "Apply as Doctor" application with their medical license. Our Admin team manually verifies credentials before approving access.',
    },
    {
      q: 'How do Patients get started?',
      a: 'Patients can click "Register", fill in basic details (Full Name, Email, Mobile Number), and immediately access AI triage and teleconsultation services.',
    },
    {
      q: 'Does this platform work in areas with poor internet connection?',
      a: 'Yes! Rural Health Triage & Teleconsultation is built specifically for rural environments. It includes low-bandwidth teleconsultation modes and offline data caching for health workers.',
    },
    {
      q: 'How does the AI Triage system assess urgency?',
      a: 'The AI uses clinical triage protocols to score symptoms based on severity, duration, and vital signs, assigning a Red (Emergency), Yellow (Urgent), or Green (Routine) priority tag for attending doctors.',
    },
  ];

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => setContactSubmitted(false), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Navbar />

      {/* Hero Section */}
      <section id="home" className="pt-28 pb-16 lg:pt-36 lg:pb-24 relative overflow-hidden bg-gradient-to-b from-teal-50/70 via-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-6 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-100/80 border border-teal-200 text-teal-800 text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-teal-600" />
                AI-Powered Rural Telemedicine Innovation
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Smart Health Triage & <span className="bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 bg-clip-text text-transparent">Teleconsultation</span> for Rural India
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Bridging the healthcare divide in remote villages. Get instant voice-assisted AI symptom assessment, automated urgency classification, and seamless consultations with admin-verified doctors.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link to="/register" className="w-full sm:w-auto">
    <Button
      variant="accent"
      size="lg"
      fullWidth
      icon={ArrowRight}
      iconPosition="right"
    >
      Patient Registration
    </Button>
  </Link>

  <Button
    variant="outline"
    size="lg"
    icon={Stethoscope}
    className="w-full sm:w-auto"
    onClick={() => setApplyDoctorOpen(true)}
  >
    Apply as Doctor
  </Button>

  <Link to="/login" className="w-full sm:w-auto">
    <Button
      variant="secondary"
      size="lg"
      fullWidth
      icon={ShieldCheck}
    >
      Sign In
    </Button>
  </Link>

</div>

              {/* Key Trust Signals */}
              <div className="pt-6 border-t border-slate-200/80 grid grid-cols-3 gap-4 text-left">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-teal-600 shrink-0" />
                  <span className="text-xs font-medium text-slate-700">100% Free Triage</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-teal-600 shrink-0" />
                  <span className="text-xs font-medium text-slate-700">Admin Verified Doctors</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-teal-600 shrink-0" />
                  <span className="text-xs font-medium text-slate-700">2G Network Optimized</span>
                </div>
              </div>
            </motion.div>

            {/* Right Visual Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-5 relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-900 group">
                <img
                  src="/hero.jpg"
                  alt="Rural Health Teleconsultation AI"
                  className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Floating Status Badges */}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                  <div>
                    <p className="text-[10px] text-slate-500 font-semibold uppercase">Live System Status</p>
                    <p className="text-xs font-bold text-slate-800">AI Triage Operational</p>
                  </div>
                </div>

                <div className="absolute bottom-4 right-4 bg-slate-900/90 backdrop-blur-md p-3 rounded-2xl shadow-lg border border-slate-700 text-white flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-teal-400" />
                  <div className="text-left">
                    <p className="text-[10px] text-slate-400 uppercase">Verification</p>
                    <p className="text-xs font-bold text-teal-300">Admin Approved Doctors Only</p>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Card key={idx} padding="p-5" className="text-center bg-slate-50/50 border-slate-200/60">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-sm mb-3">
                    <Icon className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <h3 className="text-3xl font-extrabold text-slate-900">{item.value}</h3>
                  <p className="text-xs font-medium text-slate-500 mt-1">{item.label}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
      <section className="py-20 bg-white">

<div className="max-w-7xl mx-auto px-6">

<h2 className="text-3xl font-bold text-center mb-12">
Choose Your Portal
</h2>

<div className="grid md:grid-cols-3 gap-8">

<Card className="text-center p-8">

<UserCheck className="w-12 h-12 text-teal-600 mx-auto mb-4"/>

<h3 className="text-xl font-bold mb-2">
Patient Portal
</h3>

<p className="text-slate-600 mb-6">
Register, perform AI symptom analysis,
book appointments and view reports.
</p>

<div className="space-y-3">

<Link to="/login">
<Button fullWidth>
Sign In
</Button>
</Link>

<Link to="/register">
<Button variant="outline" fullWidth>
Register
</Button>
</Link>

</div>

</Card>

<Card className="text-center p-8">

<Stethoscope className="w-12 h-12 text-emerald-600 mx-auto mb-4"/>

<h3 className="text-xl font-bold mb-2">
Doctor Portal
</h3>

<p className="text-slate-600 mb-6">
Doctors must first apply and get verified
before accessing the dashboard.
</p>

<div className="space-y-3">

<Button
fullWidth
onClick={()=>setApplyDoctorOpen(true)}
>
Apply as Doctor
</Button>

<Link to="/login">
<Button
variant="outline"
fullWidth
>
Sign In
</Button>
</Link>

</div>

</Card>

<Card className="text-center p-8">

<ShieldCheck className="w-12 h-12 text-indigo-600 mx-auto mb-4"/>

<h3 className="text-xl font-bold mb-2">
Administrator
</h3>

<p className="text-slate-600 mb-6">
Verify doctors, manage users,
appointments and analytics.
</p>

<Link to="/login">

<Button
variant="secondary"
fullWidth
>
Sign In
</Button>

</Link>

</Card>

</div>

</div>

</section>

      {/* AI Triage Workflow Section */}
      <section id="features" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600 bg-teal-100/60 px-3 py-1 rounded-full">
              Intelligent Healthcare Engine
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              How Rural Health Triage & Teleconsultation Empowers Rural Tele-Triage
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              A 4-step smart pathway designed to eliminate long travel to cities, assess urgent conditions instantly, and connect patients with verified doctors.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Features List */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {features.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <Card key={idx} className="space-y-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${feat.bg}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{feat.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{feat.description}</p>
                  </Card>
                );
              })}
            </div>

            {/* Mockup Preview Image */}
            <div className="lg:col-span-5 relative">
              <div className="bg-gradient-to-tr from-teal-600 to-emerald-600 rounded-3xl p-3 shadow-xl">
                <img
                  src="/triage-preview.jpg"
                  alt="AI Symptom Triage Interface"
                  className="rounded-2xl w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 bg-emerald-100/60 px-3 py-1 rounded-full">
              Comprehensive Rural Care
            </span>
            <h2 className="text-3xl font-bold text-slate-900">Tailored Medical Services</h2>
            <p className="text-slate-600 text-sm">Designed specifically for patients, rural health workers, and medical practitioners.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((srv, idx) => {
              const Icon = srv.icon;
              return (
                <Card key={idx} className="flex flex-col justify-between space-y-4 hover:border-teal-300 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold text-teal-700 bg-teal-100/80 px-2.5 py-0.5 rounded-full">
                        {srv.tag}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{srv.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{srv.desc}</p>
                  <Link
to="/register"
className="pt-2 border-t border-slate-100 flex items-center text-xs font-semibold text-teal-600 group"
>

<span>Get Started</span>

<ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform"/>

</Link>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Doctor Workflow Highlight / Banner */}
      <section className="py-16 bg-slate-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="bg-gradient-to-r from-teal-900/80 via-slate-800 to-emerald-900/80 border border-teal-500/30 rounded-3xl p-8 lg:p-12 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-2xl">
            <div className="space-y-4 max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-400 bg-teal-950/80 px-3 py-1 rounded-full border border-teal-500/30">
                Are you a Licensed Medical Professional?
              </span>
              <h2 className="text-3xl font-bold">Join the Rural Tele-Consultation Network</h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                Direct registration for doctors is disabled to maintain system integrity. Submit your credentials via the <strong>"Apply as Doctor"</strong> form for Admin verification and account setup.
              </p>
            </div>
            <div className="shrink-0 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Button
                variant="accent"
                size="lg"
                icon={Stethoscope}
                onClick={() => setApplyDoctorOpen(true)}
              >
                Apply as Doctor Now
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="about" className="py-20 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600 bg-teal-100/60 px-3 py-1 rounded-full">
              Frequently Asked Questions
            </span>
            <h2 className="text-3xl font-bold text-slate-900">Got Questions? We Have Answers</h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden transition-shadow"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between font-semibold text-slate-800 text-sm sm:text-base hover:text-teal-600 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${
                      activeFaq === idx ? 'rotate-180 text-teal-600' : ''
                    }`}
                  />
                </button>
                {activeFaq === idx && (
                  <div className="px-5 pb-5 pt-0 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 mt-1">
                    <p className="pt-3">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Contact Info */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-600 bg-teal-100/60 px-3 py-1 rounded-full">
                Get in Touch
              </span>
              <h2 className="text-3xl font-bold text-slate-900">Rural Health Command Center</h2>
              <p className="text-slate-600 text-sm leading-relaxed">
                Have questions about system implementation in your district, ASHA worker training, or doctor onboarding? Reach out to our support team.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-10 h-10 bg-teal-100 text-teal-700 rounded-xl flex items-center justify-center shrink-0">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase">Toll-Free Helpline</h4>
                    <p className="text-sm font-semibold text-slate-900">1800-792-784 (1800-SWASTHYA)</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase">Official Email</h4>
                    <p className="text-sm font-semibold text-slate-900">support@swasthya-ai.org</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-10 h-10 bg-cyan-100 text-cyan-700 rounded-xl flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase">Headquarters</h4>
                    <p className="text-sm font-semibold text-slate-900">Department of Computer Science & Engineering, Tech Campus</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7 bg-slate-50 p-8 rounded-3xl border border-slate-200/80">
              <h3 className="text-xl font-bold text-slate-900 mb-2">Send a Message</h3>
              <p className="text-xs text-slate-500 mb-6">Our team responds within 24 hours.</p>

              {contactSubmitted ? (
                <div className="p-8 text-center bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3">
                  <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h4 className="text-lg font-bold text-emerald-900">Thank you!</h4>
                  <p className="text-xs text-emerald-700">Your message has been sent to our rural health coordination cell.</p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Your Name" placeholder="e.g. Ramesh Patel" required />
                    <Input label="Email Address" type="email" placeholder="ramesh@gmail.com" required />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Phone Number" type="tel" placeholder="+91 98765 43210" required />
                    <Input label="District / Village" placeholder="e.g. Anand, Gujarat" required />
                  </div>

                  <Input
                    label="Message / Query"
                    type="textarea"
                    placeholder="Tell us how we can assist you..."
                    required
                  />

                  <Button type="submit" variant="primary" fullWidth icon={ArrowRight} iconPosition="right">
                    Submit Message
                  </Button>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      <Footer />

      <ApplyDoctorModal
        isOpen={applyDoctorOpen}
        onClose={() => setApplyDoctorOpen(false)}
      />
    </div>
  );
}
