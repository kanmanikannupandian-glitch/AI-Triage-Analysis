import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function LandingLayout({ children, showNavbar = true, showFooter = true }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans text-slate-900">
      {showNavbar && <Navbar />}
      <main className="flex-1">{children}</main>
      {showFooter && <Footer />}
    </div>
  );
}
