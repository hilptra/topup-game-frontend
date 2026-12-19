'use client';

import { Suspense, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import AuthShell from '@/components/auth/auth-shell';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { authService } from '@/features/auth/services/auth.service';
import {
  classifyVerificationError,
  clearJustRegisteredEmail,
  parseEmailVerificationParams,
} from '@/features/auth/utils/email-verification';
import { getStoredToken, notifyProfileSync } from '@/lib/token-storage';

type VerificationPhase =
  | 'confirm'
  | 'verifying'
  | 'verified'
  | 'already_verified'
  | 'invalid'
  | 'error';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const { isAuthenticated, refreshUser } = useAuth();

  const parsedParams = useMemo(
    () => parseEmailVerificationParams(searchParams),
    [searchParams]
  );

  const [phase, setPhase] = useState<VerificationPhase>(() =>
    parsedParams ? 'confirm' : 'invalid'
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [refreshWarning, setRefreshWarning] = useState<string | null>(null);
  const isSubmittingRef = useRef(false);

  const effectivePhase: VerificationPhase = parsedParams ? phase : 'invalid';

  const handleConfirmVerification = async () => {
    if (!parsedParams || isSubmittingRef.current || effectivePhase === 'verifying') {
      return;
    }

    isSubmittingRef.current = true;
    setPhase('verifying');
    setStatusMessage(null);
    setRefreshWarning(null);

    try {
      const result = await authService.verifyEmail(parsedParams);
      setPhase(result.status);
      setStatusMessage(result.message);
      clearJustRegisteredEmail();
      notifyProfileSync();

      if (getStoredToken()) {
        try {
          await refreshUser();
        } catch {
          setRefreshWarning(
            'Email Anda sudah berhasil diverifikasi, namun status akun pada sesi ini belum dapat dimuat ulang. Silakan segarkan halaman atau buka Profil.'
          );
        }
      }
    } catch (err: unknown) {
      const classified = classifyVerificationError(err);
      setStatusMessage(classified.message);
      setPhase(classified.canRetry ? 'error' : 'invalid');
    } finally {
      isSubmittingRef.current = false;
    }
  };

  return (
    <AuthShell
      title="Verifikasi Alamat Email"
      subtitle="Konfirmasi kepemilikan email akun GAMEVO STORE Anda sebelum melanjutkan."
    >
      <Card>
        <CardContent className="space-y-5 p-5 sm:p-8">
          {effectivePhase === 'confirm' && (
            <>
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                  <MailCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                    Konfirmasi Verifikasi Email
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    Klik tombol di bawah untuk mengonfirmasi alamat email akun Anda.
                  </p>
                </div>
              </div>

              <Alert variant="info">
                Langkah konfirmasi manual ini membantu mengurangi aktivasi tautan secara tidak sengaja oleh pemindai keamanan email otomatis.
              </Alert>

              <Button
                type="button"
                size="lg"
                onClick={handleConfirmVerification}
                className="w-full"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Konfirmasi &amp; Verifikasi Email</span>
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                Tidak memerlukan login ulang untuk menyelesaikan verifikasi tautan ini.
              </p>
            </>
          )}

          {effectivePhase === 'verifying' && (
            <div className="flex flex-col items-center space-y-4 py-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-400">
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  Memverifikasi Email...
                </h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  Mohon tunggu sebentar, sistem sedang memeriksa validitas tautan verifikasi Anda.
                </p>
              </div>
              <Button type="button" size="lg" disabled aria-busy="true" className="w-full">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Sedang Memproses...</span>
              </Button>
            </div>
          )}

          {(effectivePhase === 'verified' || effectivePhase === 'already_verified') && (
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                    {effectivePhase === 'already_verified'
                      ? 'Email Sudah Terverifikasi'
                      : 'Verifikasi Email Berhasil'}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {effectivePhase === 'already_verified'
                      ? 'Alamat email Anda sebelumnya sudah berstatus terverifikasi.'
                      : 'Alamat email Anda kini telah terverifikasi dan aktif pada akun GAMEVO STORE.'}
                  </p>
                </div>
              </div>

              <Alert variant="success">
                {statusMessage ??
                  (effectivePhase === 'already_verified'
                    ? 'Email sudah terverifikasi.'
                    : 'Verifikasi Email Berhasil.')}
              </Alert>

              {refreshWarning && <Alert variant="warning">{refreshWarning}</Alert>}

              <div className="space-y-2.5">
                {isAuthenticated ? (
                  <Link
                    href="/profile"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    <span>Buka Halaman Profil</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    <span>Masuk ke Akun</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}

                <Link
                  href="/"
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border-strong bg-surface-elevated px-4 text-sm font-semibold text-foreground transition-colors hover:border-cyan-400/50 hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  Kembali ke Katalog Game
                </Link>
              </div>
            </div>
          )}

          {effectivePhase === 'invalid' && (
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                    Tautan Tidak Valid atau Kedaluwarsa
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {parsedParams
                      ? 'Tautan verifikasi ini tidak valid, sudah kedaluwarsa, atau email akun telah berubah.'
                      : 'Tautan verifikasi email tidak lengkap atau memiliki parameter yang tidak valid.'}
                  </p>
                </div>
              </div>

              <Alert variant="error">
                {statusMessage ??
                  'Tautan verifikasi tidak valid atau sudah kedaluwarsa. Silakan minta tautan verifikasi baru dari halaman Profil.'}
              </Alert>

              <div className="space-y-2.5">
                {isAuthenticated ? (
                  <Link
                    href="/profile"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    <span>Kirim Ulang dari Profil</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <Link
                    href="/login?redirect=%2Fprofile"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    <span>Masuk untuk Kirim Ulang Verifikasi</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}

                <Link
                  href="/"
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border-strong bg-surface-elevated px-4 text-sm font-semibold text-foreground transition-colors hover:border-cyan-400/50 hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  Kembali ke Katalog Game
                </Link>
              </div>
            </div>
          )}

          {effectivePhase === 'error' && (
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                    Verifikasi Belum Berhasil
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    Terjadi kendala saat menghubungi server verifikasi. Anda dapat mencoba kembali.
                  </p>
                </div>
              </div>

              <Alert variant="error">
                {statusMessage ??
                  'Gagal memproses verifikasi email saat ini. Silakan coba beberapa saat lagi.'}
              </Alert>

              <div className="space-y-2.5">
                <Button
                  type="button"
                  size="lg"
                  onClick={handleConfirmVerification}
                  className="w-full"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Coba Verifikasi Lagi</span>
                </Button>

                <Link
                  href={isAuthenticated ? '/profile' : '/login'}
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border-strong bg-surface-elevated px-4 text-sm font-semibold text-foreground transition-colors hover:border-cyan-400/50 hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  {isAuthenticated ? 'Buka Halaman Profil' : 'Masuk ke Akun'}
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </AuthShell>
  );
}

function VerifyEmailFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-indigo-400" aria-hidden="true" />
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<VerifyEmailFallback />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
