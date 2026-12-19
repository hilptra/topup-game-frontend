'use client';

import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/brand/brand-logo';
import { useAuth } from '@/features/auth/hooks/use-auth';

export function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="border-t border-border bg-surface/70 text-muted-foreground">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Link
              href="/"
              className="group inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <BrandLogo size="sm" />
            </Link>
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
              Platform top-up voucher &amp; kredit game modern dengan validasi pesanan aman dan status transaksi transparan.
            </p>
          </div>

          <nav aria-label="Navigasi footer" className="flex flex-wrap items-center gap-5 text-xs font-medium">
            <Link
              href="/"
              className="text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
            >
              Katalog Game
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  href="/orders"
                  className="text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
                >
                  Pesanan Saya
                </Link>
                <Link
                  href="/profile"
                  className="text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
                >
                  Profil Akun
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
                >
                  Daftar
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-border/80 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Gamevo Store. Seluruh hak cipta dilindungi.</p>
          <p className="inline-flex items-center gap-1.5 text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Koneksi API terenkripsi &amp; verifikasi server-side</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
