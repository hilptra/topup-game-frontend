'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Mail, Lock, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import AuthShell from '@/components/auth/auth-shell';
import { RedirectIfAuthenticated } from '@/features/auth/components/auth-guard';
import { FormField } from '@/features/auth/components/form-field';
import { useAuth } from '@/features/auth/hooks/use-auth';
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
      await registerUser(data);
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
      subtitle="Daftar gratis dalam beberapa detik. Top up kapan saja tanpa perlu menginput ulang data."
    >
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl shadow-indigo-950/20">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white tracking-tight">Buat Akun Baru</h2>
          <p className="text-sm text-slate-400 mt-1">
            Sudah punya akun?{' '}
            <Link
              href="/login"
              className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors underline-offset-4 hover:underline"
            >
              Masuk di sini
            </Link>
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            id="name"
            label="Nama Lengkap"
            autoComplete="name"
            placeholder="Nama Anda"
            icon={<User className="w-4 h-4" />}
            registration={register('name')}
            error={errors.name?.message}
          />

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

          <FormField
            id="password"
            label="Password"
            isPassword
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            icon={<Lock className="w-4 h-4" />}
            registration={register('password')}
            error={errors.password?.message}
          />

          <FormField
            id="password_confirmation"
            label="Konfirmasi Password"
            isPassword
            autoComplete="new-password"
            placeholder="Ulangi password di atas"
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
                <span>Memproses Pendaftaran...</span>
              </>
            ) : (
              <>
                <span>Buat Akun Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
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
