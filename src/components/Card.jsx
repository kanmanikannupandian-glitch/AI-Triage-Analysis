import React from 'react';
import { motion } from 'framer-motion';

export default function Card({
  children,
  className = '',
  hoverEffect = true,
  glass = false,
  padding = 'p-6',
  border = true,
  ...props
}) {
  return (
    <motion.div
      whileHover={hoverEffect ? { y: -4, transition: { duration: 0.2 } } : {}}
      className={`rounded-2xl ${
        glass
          ? 'bg-white/80 backdrop-blur-md shadow-lg shadow-slate-200/50'
          : 'bg-white shadow-sm hover:shadow-md'
      } ${border ? 'border border-slate-100' : ''} ${padding} transition-shadow duration-300 ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
