'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Loader2, Mail } from 'lucide-react';
import AuthShell from '@/components/auth/auth-shell';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
      <Card>
        <CardContent className="space-y-6 p-6 sm:p-8">
          <div>
            <Link
              href="/login"
              className="mb-4 inline-flex items-center gap-1.5 rounded text-xs text-muted-foreground transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke halaman masuk</span>
            </Link>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Lupa Password
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Kami akan mengirimkan tautan reset ke email Anda jika terdaftar.
            </p>
          </div>

          {serverError && <Alert variant="error">{serverError}</Alert>}
          {successMessage && <Alert variant="success">{successMessage}</Alert>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              id="email"
              label="Alamat Email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              icon={<Mail className="h-4 w-4" />}
              registration={register('email')}
              error={errors.email?.message}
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
                  <span>Mengirim Tautan...</span>
                </>
              ) : (
                <>
                  <span>Kirim Link Reset Password</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
