'use client';

import { useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { UseFormRegisterReturn } from 'react-hook-form';

interface FormFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'name'> {
  id: string;
  label: string;
  icon: React.ReactNode;
  registration: UseFormRegisterReturn;
  error?: string;
  labelAction?: React.ReactNode;
  isPassword?: boolean;
}

export function FormField({
  id,
  label,
  icon,
  registration,
  error,
  labelAction,
  isPassword = false,
  type = 'text',
  ...inputProps
}: FormFieldProps) {
  const [visible, setVisible] = useState(false);
  const resolvedType = isPassword ? (visible ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
        >
          {label}
        </label>
        {labelAction}
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
          {icon}
        </div>
        <input
          id={id}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          {...registration}
          {...inputProps}
          className={`w-full bg-slate-950/60 border border-slate-800 rounded-xl pl-10 ${
            isPassword ? 'pr-10' : 'pr-4'
          } py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition-all`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? `Sembunyikan ${label}` : `Tampilkan ${label}`}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
          >
            {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-400 mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
