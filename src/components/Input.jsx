import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Input({
  label,
  type = 'text',
  error,
  helperText,
  icon: Icon,
  placeholder,
  className = '',
  required = false,
  options = [], // for select type
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const inputBaseStyles = `w-full bg-white text-slate-900 border transition-all duration-200 text-sm rounded-xl py-2.5 px-3.5 focus:outline-none focus:ring-2 placeholder:text-slate-400 ${
    error
      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
      : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20 hover:border-slate-300'
  } ${Icon ? 'pl-10' : ''} ${isPassword ? 'pr-10' : ''}`;

  return (
    <div className={`w-full text-left space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-3.5 pointer-events-none text-slate-400">
            <Icon className="w-4 h-4" />
          </div>
        )}

        {type === 'select' ? (
          <select className={inputBaseStyles} {...props}>
            {options.map((opt, idx) => (
              <option key={idx} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : type === 'textarea' ? (
          <textarea className={`${inputBaseStyles} min-h-[100px] resize-y`} placeholder={placeholder} {...props} />
        ) : (
          <input
            type={inputType}
            placeholder={placeholder}
            className={inputBaseStyles}
            {...props}
          />
        )}

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 text-slate-400 hover:text-slate-600 focus:outline-none p-1"
            aria-label="Toggle password visibility"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>

      {error && <p className="text-xs font-medium text-rose-500 mt-1">{error}</p>}
      {!error && helperText && <p className="text-xs text-slate-500 mt-1">{helperText}</p>}
    </div>
  );
}
