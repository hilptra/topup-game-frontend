'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import AuthShell from '@/components/auth/auth-shell';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
      <Card>
        <CardContent className="space-y-6 p-6 sm:p-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Reset Password
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Masukkan password baru untuk akun Anda.
            </p>
          </div>

          {!hasValidParams ? (
            <div className="space-y-4">
              <Alert variant="error">
                Tautan reset password tidak lengkap atau tidak valid.
              </Alert>
              <Link
                href="/forgot-password"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 text-sm font-semibold text-white shadow-[var(--shadow-glow-primary)] transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <span>Minta Tautan Reset Baru</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : successMessage ? (
            <div className="space-y-4">
              <Alert variant="success">{successMessage}</Alert>
              <Link
                href="/login"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 text-sm font-semibold text-white shadow-[var(--shadow-glow-primary)] transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <span>Masuk ke Akun</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {serverError && <Alert variant="error">{serverError}</Alert>}

              <div className="flex items-center gap-2.5 rounded-xl border border-border-strong/70 bg-background/70 px-3.5 py-2.5 text-xs text-slate-300">
                <Mail className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
                <span className="truncate">{emailParam}</span>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  id="password"
                  label="Password Baru"
                  isPassword
                  autoComplete="new-password"
                  placeholder="Minimal 8 karakter"
                  icon={<Lock className="h-4 w-4" />}
                  registration={register('password')}
                  error={errors.password?.message}
                />

                <FormField
                  id="password_confirmation"
                  label="Konfirmasi Password Baru"
                  isPassword
                  autoComplete="new-password"
                  placeholder="Ulangi password baru"
                  icon={<Lock className="h-4 w-4" />}
                  registration={register('password_confirmation')}
                  error={errors.password_confirmation?.message}
                />

                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="mt-2 w-full"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Menyimpan Password...</span>
                    </>
                  ) : (
                    <>
                      <span>Reset Password</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </Button>
              </form>
            </div>
          )}
        </CardContent>
      </Card>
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
