'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  User as UserIcon,
  Mail,
  Lock,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogOut,
  Send,
  ArrowLeft,
} from 'lucide-react';
import { RequireAuth } from '@/features/auth/components/auth-guard';
import { FormField } from '@/features/auth/components/form-field';
import { useAuth } from '@/features/auth/hooks/use-auth';
import {
  useChangePassword,
  useResendVerification,
  useUpdateProfile,
} from '@/features/auth/hooks/use-profile';
import {
  changePasswordSchema,
  updateProfileSchema,
  type ChangePasswordInput,
  type UpdateProfileInput,
} from '@/features/auth/validations/auth.schema';
import { getApiErrorMessage } from '@/lib/axios';
import { extractFormError } from '@/lib/form-errors';

function ProfileContent() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const updateProfileMutation = useUpdateProfile();
  const changePasswordMutation = useChangePassword();
  const resendVerificationMutation = useResendVerification();

  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const profileForm = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
    },
  });

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name,
        email: user.email,
      });
    }
  }, [user, profileForm]);

  const handleProfileSubmit = async (data: UpdateProfileInput) => {
    if (updateProfileMutation.isPending) {
      return;
    }

    setProfileMessage(null);
    setProfileError(null);

    try {
      const response = await updateProfileMutation.mutateAsync(data);
      setProfileMessage(response.message ?? 'Profil berhasil diperbarui.');
    } catch (err: unknown) {
      setProfileError(
        extractFormError(
          err,
          profileForm.setError,
          ['name', 'email'],
          'Gagal memperbarui profil.'
        )
      );
    }
  };

  const handlePasswordSubmit = async (data: ChangePasswordInput) => {
    if (changePasswordMutation.isPending) {
      return;
    }

    setPasswordMessage(null);
    setPasswordError(null);

    try {
      const response = await changePasswordMutation.mutateAsync(data);
      passwordForm.reset();
      setPasswordMessage(response.message ?? 'Password berhasil diubah.');
    } catch (err: unknown) {
      setPasswordError(
        extractFormError(
          err,
          passwordForm.setError,
          ['current_password', 'password', 'password_confirmation'],
          'Gagal mengubah password.'
        )
      );
    }
  };

  const handleResendVerification = async () => {
    if (resendVerificationMutation.isPending) {
      return;
    }

    setVerifyMessage(null);
    setVerifyError(null);

    try {
      const response = await resendVerificationMutation.mutateAsync();
      setVerifyMessage(response.message ?? 'Link verifikasi berhasil dikirim ulang.');
    } catch (err: unknown) {
      setVerifyError(
        getApiErrorMessage(err, 'Gagal mengirim ulang email verifikasi. Silakan coba lagi.')
      );
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    try {
      await logout();
      router.replace('/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#090D16] text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Profil & Keamanan Akun
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            aria-busy={isLoggingOut}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 hover:border-rose-500/40 hover:text-rose-200 text-slate-200 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoggingOut ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Logout</span>
            {isLoggingOut && <span className="sr-only">Sedang memproses logout</span>}
          </button>
        </div>

        {/* Account Summary & Email Verification */}
        <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-lg font-semibold text-white">{user.name}</p>
              <p className="text-sm text-slate-400">{user.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 capitalize">
                {user.role}
              </span>
              {user.email_verified_at ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Email Terverifikasi</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/15 border border-amber-500/30 text-amber-300">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Belum Terverifikasi</span>
                </span>
              )}
            </div>
          </div>

          {!user.email_verified_at && (
            <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-slate-400">
                Verifikasi alamat email Anda untuk menjaga keamanan akun.
              </p>
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resendVerificationMutation.isPending}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-200 text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {resendVerificationMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Kirim Ulang Email Verifikasi</span>
              </button>
            </div>
          )}

          {verifyMessage && (
            <div
              role="status"
              className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{verifyMessage}</span>
            </div>
          )}

          {verifyError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{verifyError}</span>
            </div>
          )}
        </section>

        {/* Update Profile Form */}
        <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-1">Informasi Profil</h2>
          <p className="text-xs text-slate-400 mb-5">
            Jika Anda mengubah email, status verifikasi email akan di-reset dan perlu diverifikasi ulang.
          </p>

          {profileError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm"
            >
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <span>{profileError}</span>
            </div>
          )}

          {profileMessage && (
            <div
              role="status"
              className="mb-4 flex items-start gap-3 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{profileMessage}</span>
            </div>
          )}

          <form onSubmit={profileForm.handleSubmit(handleProfileSubmit)} className="space-y-4">
            <FormField
              id="profile-name"
              label="Nama Lengkap"
              autoComplete="name"
              icon={<UserIcon className="w-4 h-4" />}
              registration={profileForm.register('name')}
              error={profileForm.formState.errors.name?.message}
            />

            <FormField
              id="profile-email"
              label="Alamat Email"
              type="email"
              autoComplete="email"
              icon={<Mail className="w-4 h-4" />}
              registration={profileForm.register('email')}
              error={profileForm.formState.errors.email?.message}
            />

            <button
              type="submit"
              disabled={updateProfileMutation.isPending}
              className="inline-flex items-center justify-center gap-2 bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold py-2.5 px-5 rounded-xl text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {updateProfileMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>Simpan Perubahan Profil</span>
              )}
            </button>
          </form>
        </section>

        {/* Change Password Form */}
        <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-1">Ubah Password</h2>
          <p className="text-xs text-slate-400 mb-5">
            Mengubah password akan mencabut sesi token pada perangkat lain secara otomatis.
          </p>

          {passwordError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm"
            >
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <span>{passwordError}</span>
            </div>
          )}

          {passwordMessage && (
            <div
              role="status"
              className="mb-4 flex items-start gap-3 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{passwordMessage}</span>
            </div>
          )}

          <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)} className="space-y-4">
            <FormField
              id="current_password"
              label="Password Saat Ini"
              isPassword
              autoComplete="current-password"
              placeholder="Masukkan password saat ini"
              icon={<Lock className="w-4 h-4" />}
              registration={passwordForm.register('current_password')}
              error={passwordForm.formState.errors.current_password?.message}
            />

            <FormField
              id="new_password"
              label="Password Baru"
              isPassword
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              icon={<Lock className="w-4 h-4" />}
              registration={passwordForm.register('password')}
              error={passwordForm.formState.errors.password?.message}
            />

            <FormField
              id="new_password_confirmation"
              label="Konfirmasi Password Baru"
              isPassword
              autoComplete="new-password"
              placeholder="Ulangi password baru"
              icon={<Lock className="w-4 h-4" />}
              registration={passwordForm.register('password_confirmation')}
              error={passwordForm.formState.errors.password_confirmation?.message}
            />

            <button
              type="submit"
              disabled={changePasswordMutation.isPending}
              className="inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold py-2.5 px-5 rounded-xl text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {changePasswordMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memperbarui Password...</span>
                </>
              ) : (
                <span>Ubah Password</span>
              )}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <RequireAuth>
      <ProfileContent />
    </RequireAuth>
  );
}
