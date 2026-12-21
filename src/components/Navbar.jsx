import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  HeartPulse,
  Stethoscope,
  Menu,
  X,
  LogIn,
  UserPlus,
  Sparkles,
} from "lucide-react";

import Button from "./Button";
import ApplyDoctorModal from "./ApplyDoctorModal";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [applyDoctorOpen, setApplyDoctorOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "Features", href: "#features" },
    { name: "Services", href: "#services" },
    { name: "About", href: "#about" },
    { name: "Contact", href: "#contact" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-xl shadow-md border-b border-slate-200 py-3"
            : "bg-white/80 backdrop-blur-lg py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-lg">
              <HeartPulse size={26} />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-2xl text-slate-800">
                  Swasthya<span className="text-teal-600">AI</span>
                </h1>

                <span className="hidden lg:flex items-center gap-1 text-[10px] font-bold bg-teal-100 text-teal-700 px-2 py-1 rounded-full uppercase">
                  <Sparkles size={12} />
                  Rural Triage
                </span>
              </div>

              <p className="text-xs text-slate-500">
                AI Rural Health & Teleconsultation
              </p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100 rounded-full p-1">
            {navLinks.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="px-5 py-2 rounded-full text-sm font-medium text-slate-700 hover:bg-white hover:text-teal-600 transition"
              >
                {item.name}
              </a>
            ))}
          </nav>

          {/* Desktop Buttons */}
          <div className="hidden lg:flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" size="sm" icon={LogIn}>
                Sign In
              </Button>
            </Link>

            <Link to="/register">
              <Button variant="primary" size="sm" icon={UserPlus}>
                Register
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 shadow-xl">
            <div className="px-5 py-5 space-y-2">
              {navLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 px-4 rounded-xl hover:bg-teal-50 hover:text-teal-600"
                >
                  {item.name}
                </a>
              ))}

              <hr className="my-3" />

              <Button
                fullWidth
                variant="outline"
                icon={Stethoscope}
                onClick={() => {
                  setApplyDoctorOpen(true);
                  setMobileMenuOpen(false);
                }}
              >
                Apply as Doctor
              </Button>

              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button fullWidth variant="outline" icon={LogIn}>
                  Sign In
                </Button>
              </Link>

              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button fullWidth variant="primary" icon={UserPlus}>
                  Register
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <ApplyDoctorModal
        isOpen={applyDoctorOpen}
        onClose={() => setApplyDoctorOpen(false)}
      />
    </>
  );
}