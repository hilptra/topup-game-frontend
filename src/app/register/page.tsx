'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Loader2, Lock, Mail, User } from 'lucide-react';
import AuthShell from '@/components/auth/auth-shell';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { RedirectIfAuthenticated } from '@/features/auth/components/auth-guard';
import { FormField } from '@/features/auth/components/form-field';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { markJustRegisteredEmail } from '@/features/auth/utils/email-verification';
import { registerSchema, type RegisterInput } from '@/features/auth/validations/auth.schema';
import { extractFormError, getSafeRedirectPath } from '@/lib/form-errors';

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register: registerUser } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterInput) => {
    if (isSubmitting) {
      return;
    }

    setServerError(null);

    try {
      const createdUser = await registerUser(data);
      markJustRegisteredEmail(createdUser.email ?? data.email);
      const target = getSafeRedirectPath(searchParams.get('redirect'), '/');
      router.replace(target);
    } catch (err: unknown) {
      setServerError(
        extractFormError(
          err,
          setError,
          ['name', 'email', 'password', 'password_confirmation'],
          'Gagal mendaftar. Silakan periksa data yang dimasukkan.'
        )
      );
    }
  };

  return (
    <AuthShell
      title="Satu Akun untuk Semua Game Favoritmu"
      subtitle="Daftar gratis dalam beberapa detik dan lacak seluruh transaksi top-up Anda."
    >
      <Card>
        <CardContent className="space-y-6 p-6 sm:p-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Buat Akun Baru
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sudah punya akun?{' '}
              <Link
                href="/login"
                className="rounded font-medium text-cyan-400 underline-offset-4 transition-colors hover:text-cyan-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                Masuk di sini
              </Link>
            </p>
          </div>

          {serverError && <Alert variant="error">{serverError}</Alert>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              id="name"
              label="Nama Lengkap"
              autoComplete="name"
              placeholder="Nama Anda"
              icon={<User className="h-4 w-4" />}
              registration={register('name')}
              error={errors.name?.message}
            />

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
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              icon={<Lock className="h-4 w-4" />}
              registration={register('password')}
              error={errors.password?.message}
            />

            <FormField
              id="password_confirmation"
              label="Konfirmasi Password"
              isPassword
              autoComplete="new-password"
              placeholder="Ulangi password di atas"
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
                  <span>Memproses Pendaftaran...</span>
                </>
              ) : (
                <>
                  <span>Buat Akun Sekarang</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>

            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              Setelah mendaftar, sistem akan mengantrekan tautan verifikasi ke email Anda (dapat dikirim ulang kapan saja melalui halaman Profil).
            </p>
          </form>
        </CardContent>
      </Card>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RedirectIfAuthenticated>
        <RegisterFormContent />
      </RedirectIfAuthenticated>
    </Suspense>
  );
}
