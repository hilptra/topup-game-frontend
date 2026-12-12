'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import AuthShell from '@/components/auth/auth-shell';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { RedirectIfAuthenticated } from '@/features/auth/components/auth-guard';
import { FormField } from '@/features/auth/components/form-field';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { loginSchema, type LoginInput } from '@/features/auth/validations/auth.schema';
import { extractFormError, getSafeRedirectPath } from '@/lib/form-errors';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginInput) => {
    if (isSubmitting) {
      return;
    }

    setServerError(null);

    try {
      await login(data);
      const target = getSafeRedirectPath(searchParams.get('redirect'), '/');
      router.replace(target);
    } catch (err: unknown) {
      setServerError(
        extractFormError(
          err,
          setError,
          ['email', 'password'],
          'Email atau password salah. Silakan periksa kembali.'
        )
      );
    }
  };

  return (
    <AuthShell
      title="Masuk & Lanjutkan Top Up Game"
      subtitle="Kelola pesanan, pantau riwayat transaksi, dan nikmati checkout lebih cepat."
    >
      <Card>
        <CardContent className="space-y-6 p-6 sm:p-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Masuk ke Akun
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Belum punya akun?{' '}
              <Link
                href="/register"
                className="rounded font-medium text-cyan-400 underline-offset-4 transition-colors hover:text-cyan-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                Daftar sekarang
              </Link>
            </p>
          </div>

          {serverError && <Alert variant="error">{serverError}</Alert>}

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

            <FormField
              id="password"
              label="Password"
              isPassword
              autoComplete="current-password"
              placeholder="••••••••"
              icon={<Lock className="h-4 w-4" />}
              registration={register('password')}
              error={errors.password?.message}
              labelAction={
                <Link
                  href="/forgot-password"
                  className="rounded text-xs text-muted-foreground transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  Lupa password?
                </Link>
              }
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
                  <span>Memproses Masuk...</span>
                </>
              ) : (
                <>
                  <span>Masuk ke Akun</span>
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

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <RedirectIfAuthenticated>
        <LoginFormContent />
      </RedirectIfAuthenticated>
    </Suspense>
  );
}
