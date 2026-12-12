'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, AlertCircle, CheckCircle2, Loader2, ArrowLeft, ArrowRight } from 'lucide-react';
import AuthShell from '@/components/auth/auth-shell';
import { FormField } from '@/features/auth/components/form-field';
import { authService } from '@/features/auth/services/auth.service';
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from '@/features/auth/validations/auth.schema';
import { extractFormError } from '@/lib/form-errors';

export default function ForgotPasswordPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async (data: ForgotPasswordInput) => {
    if (isSubmitting) {
      return;
    }

    setServerError(null);
    setSuccessMessage(null);

    try {
      const response = await authService.forgotPassword(data);
      setSuccessMessage(
        response.message ?? 'Jika email terdaftar, link reset password telah dikirim.'
      );
    } catch (err: unknown) {
      setServerError(
        extractFormError(
          err,
          setError,
          ['email'],
          'Gagal memproses permintaan reset password. Silakan coba lagi.'
        )
      );
    }
  };

  return (
    <AuthShell
      title="Pulihkan Akses Akun Kamu"
      subtitle="Masukkan alamat email yang terdaftar dan kami akan mengirimkan tautan untuk mengatur ulang password."
    >
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl shadow-indigo-950/20">
        <div className="mb-6">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke halaman masuk</span>
          </Link>
          <h2 className="text-2xl font-bold text-white tracking-tight">Lupa Password</h2>
          <p className="text-sm text-slate-400 mt-1">
            Kami akan mengirimkan tautan reset ke email Anda jika terdaftar.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm"
          >
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            id="email"
            label="Alamat Email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            icon={<Mail className="w-4 h-4" />}
            registration={register('email')}
            error={errors.email?.message}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold py-2.5 px-4 rounded-xl shadow-lg shadow-indigo-500/25 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 text-sm"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mengirim Tautan...</span>
              </>
            ) : (
              <>
                <span>Kirim Link Reset Password</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </AuthShell>
  );
}
