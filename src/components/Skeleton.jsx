import React from 'react';

export default function Skeleton({ className = '', variant = 'text' }) {
  const baseStyles = 'animate-pulse bg-slate-200';

  const variants = {
    text: 'h-4 rounded-md w-full',
    circular: 'rounded-full',
    rectangular: 'rounded-2xl w-full h-32',
  };

  return <div className={`${baseStyles} ${variants[variant]} ${className}`} />;
}
