'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MailWarning, X } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/use-auth';
import {
  clearJustRegisteredEmail,
  hasJustRegisteredEmail,
} from '@/features/auth/utils/email-verification';

export function EmailVerificationBanner() {
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [dismissedForEmail, setDismissedForEmail] = useState<string | null>(null);

  if (
    isLoading ||
    !isAuthenticated ||
    !user ||
    user.email_verified_at !== null ||
    pathname === '/profile' ||
    pathname === '/verify-email' ||
    dismissedForEmail === user.email
  ) {
    return null;
  }

  const isJustRegistered = hasJustRegisteredEmail(user.email);

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-amber-500/30 bg-amber-500/10 text-amber-100"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 text-xs sm:px-6 sm:text-sm lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <MailWarning className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <p className="min-w-0 break-words leading-snug">
            {isJustRegistered ? (
              <>
                Akun berhasil dibuat. Tautan verifikasi untuk{' '}
                <span className="break-all font-semibold text-white">{user.email}</span>{' '}
                telah diproses ke antrean email — periksa kotak masuk/spam atau{' '}
                <Link
                  href="/profile"
                  className="rounded font-semibold text-amber-300 underline underline-offset-4 hover:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  kirim ulang di Profil
                </Link>
                .
              </>
            ) : (
              <>
                Email <span className="break-all font-semibold text-white">{user.email}</span> belum terverifikasi.{' '}
                <Link
                  href="/profile"
                  className="rounded font-semibold text-amber-300 underline underline-offset-4 hover:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  Buka Profil untuk kirim ulang verifikasi
                </Link>
                .
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            clearJustRegisteredEmail();
            setDismissedForEmail(user.email);
          }}
          aria-label="Tutup pengingat verifikasi email"
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-amber-200/80 transition-colors hover:bg-amber-500/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
