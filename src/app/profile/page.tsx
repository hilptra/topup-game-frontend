'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Receipt,
  Send,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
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
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded text-xs font-medium text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Katalog Game</span>
        </Link>
      </div>

      <PageHeader
        eyebrow="Akun Pengguna"
        title="Profil & Keamanan Akun"
        description="Kelola informasi akun, verifikasi email, dan kata sandi Anda."
        className="mb-6"
        actions={
          <>
            <Link
              href="/orders"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-strong bg-surface-elevated px-4 text-xs font-semibold text-foreground transition-colors hover:border-cyan-400/50 hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <Receipt className="h-4 w-4 text-cyan-400" aria-hidden="true" />
              <span>Pesanan Saya</span>
            </Link>

            <Button
              type="button"
              variant="destructive"
              size="default"
              onClick={handleLogout}
              disabled={isLoggingOut}
              aria-busy={isLoggingOut}
            >
              {isLoggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Logout</span>
              {isLoggingOut && <span className="sr-only">Sedang memproses logout</span>}
            </Button>
          </>
        }
      />

      <div className="space-y-6">
        {/* Account Summary & Email Verification */}
        <Card>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                  <UserIcon className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">{user.name}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" className="capitalize">
                  {user.role}
                </Badge>
                {user.email_verified_at ? (
                  <Badge variant="success">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Email Terverifikasi</span>
                  </Badge>
                ) : (
                  <Badge variant="warning">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Belum Terverifikasi</span>
                  </Badge>
                )}
              </div>
            </div>

            {!user.email_verified_at && (
              <div className="flex flex-col justify-between gap-3 border-t border-border pt-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-amber-200">
                    Alamat email Anda belum terverifikasi.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Periksa kotak masuk atau folder spam pada email <span className="font-medium text-slate-200">{user.email}</span> untuk tautan verifikasi, atau kirim ulang di sini.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  onClick={handleResendVerification}
                  disabled={resendVerificationMutation.isPending}
                  aria-busy={resendVerificationMutation.isPending}
                  className="w-full shrink-0 sm:w-auto"
                >
                  {resendVerificationMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  )}
                  <span>Kirim Ulang Email Verifikasi</span>
                </Button>
              </div>
            )}

            {verifyMessage && <Alert variant="success">{verifyMessage}</Alert>}
            {verifyError && <Alert variant="error">{verifyError}</Alert>}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
          {/* Update Profile Form */}
          <Card>
            <CardContent className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-foreground">Informasi Profil</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Jika Anda mengubah email, status verifikasi email akan di-reset dan perlu diverifikasi ulang.
                </p>
              </div>

              {profileError && <Alert variant="error">{profileError}</Alert>}
              {profileMessage && <Alert variant="success">{profileMessage}</Alert>}

              <form
                onSubmit={profileForm.handleSubmit(handleProfileSubmit)}
                className="space-y-4"
              >
                <FormField
                  id="profile-name"
                  label="Nama Lengkap"
                  autoComplete="name"
                  icon={<UserIcon className="h-4 w-4" />}
                  registration={profileForm.register('name')}
                  error={profileForm.formState.errors.name?.message}
                />

                <FormField
                  id="profile-email"
                  label="Alamat Email"
                  type="email"
                  autoComplete="email"
                  icon={<Mail className="h-4 w-4" />}
                  registration={profileForm.register('email')}
                  error={profileForm.formState.errors.email?.message}
                />

                <Button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="w-full sm:w-auto"
                >
                  {updateProfileMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>Simpan Perubahan Profil</span>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Change Password Form */}
          <Card>
            <CardContent className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-foreground">Ubah Password</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Mengubah password akan mencabut sesi token pada perangkat lain secara otomatis.
                </p>
              </div>

              {passwordError && <Alert variant="error">{passwordError}</Alert>}
              {passwordMessage && <Alert variant="success">{passwordMessage}</Alert>}

              <form
                onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}
                className="space-y-4"
              >
                <FormField
                  id="current_password"
                  label="Password Saat Ini"
                  isPassword
                  autoComplete="current-password"
                  placeholder="Masukkan password saat ini"
                  icon={<Lock className="h-4 w-4" />}
                  registration={passwordForm.register('current_password')}
                  error={passwordForm.formState.errors.current_password?.message}
                />

                <FormField
                  id="new_password"
                  label="Password Baru"
                  isPassword
                  autoComplete="new-password"
                  placeholder="Minimal 8 karakter"
                  icon={<Lock className="h-4 w-4" />}
                  registration={passwordForm.register('password')}
                  error={passwordForm.formState.errors.password?.message}
                />

                <FormField
                  id="new_password_confirmation"
                  label="Konfirmasi Password Baru"
                  isPassword
                  autoComplete="new-password"
                  placeholder="Ulangi password baru"
                  icon={<Lock className="h-4 w-4" />}
                  registration={passwordForm.register('password_confirmation')}
                  error={passwordForm.formState.errors.password_confirmation?.message}
                />

                <Button
                  type="submit"
                  variant="secondary"
                  disabled={changePasswordMutation.isPending}
                  className="w-full sm:w-auto"
                >
                  {changePasswordMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Memperbarui Password...</span>
                    </>
                  ) : (
                    <span>Ubah Password</span>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <RequireAuth>
      <AppShell>
        <ProfileContent />
      </AppShell>
    </RequireAuth>
  );
}
