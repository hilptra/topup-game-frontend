'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, AlertCircle, CheckCircle2, Loader2, ArrowRight, Mail } from 'lucide-react';
import AuthShell from '@/components/auth/auth-shell';
import { FormField } from '@/features/auth/components/form-field';
import { authService } from '@/features/auth/services/auth.service';
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from '@/features/auth/validations/auth.schema';
import { extractFormError } from '@/lib/form-errors';

function ResetPasswordFormContent() {
  const searchParams = useSearchParams();
  const tokenParam = searchParams.get('token')?.trim() ?? '';
  const emailParam = searchParams.get('email')?.trim() ?? '';
  const hasValidParams =
    tokenParam.length > 0 && emailParam.length > 0 && emailParam.includes('@');

  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = async (data: ResetPasswordInput) => {
    if (isSubmitting || !hasValidParams) {
      return;
    }

    setServerError(null);

    try {
      const response = await authService.resetPassword({
        token: tokenParam,
        email: emailParam,
        password: data.password,
        password_confirmation: data.password_confirmation,
      });
      setSuccessMessage(
        response.message ?? 'Password berhasil direset. Silakan masuk dengan password baru.'
      );
    } catch (err: unknown) {
      setServerError(
        extractFormError(
          err,
          setError,
          ['password', 'password_confirmation'],
          'Token reset tidak valid atau sudah kedaluwarsa.'
        )
      );
    }
  };

  return (
    <AuthShell
      title="Buat Password Baru"
      subtitle="Atur password baru yang kuat untuk mengamankan akun dan transaksi top-up kamu."
    >
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl shadow-indigo-950/20">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white tracking-tight">Reset Password</h2>
          <p className="text-sm text-slate-400 mt-1">
            Masukkan password baru untuk akun Anda.
          </p>
        </div>

        {!hasValidParams ? (
          <div className="space-y-4">
            <div
              role="alert"
              className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm"
            >
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <span>Tautan reset password tidak lengkap atau tidak valid.</span>
            </div>
            <Link
              href="/forgot-password"
              className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors"
            >
              <span>Minta Tautan Reset Baru</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : successMessage ? (
          <div className="space-y-4">
            <div
              role="status"
              className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
            <Link
              href="/login"
              className="w-full inline-flex items-center justify-center gap-2 bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-all"
            >
              <span>Masuk ke Akun</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            {serverError && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm"
              >
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            <div className="mb-4 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300">
              <Mail className="w-4 h-4 text-slate-500 shrink-0" />
              <span className="truncate">{emailParam}</span>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                id="password"
                label="Password Baru"
                isPassword
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
                icon={<Lock className="w-4 h-4" />}
                registration={register('password')}
                error={errors.password?.message}
              />

              <FormField
                id="password_confirmation"
                label="Konfirmasi Password Baru"
                isPassword
                autoComplete="new-password"
                placeholder="Ulangi password baru"
                icon={<Lock className="w-4 h-4" />}
                registration={register('password_confirmation')}
                error={errors.password_confirmation?.message}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold py-2.5 px-4 rounded-xl shadow-lg shadow-indigo-500/25 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 text-sm"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyimpan Password...</span>
                  </>
                ) : (
                  <>
                    <span>Reset Password</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordFormContent />
    </Suspense>
  );
}
