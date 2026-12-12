'use client';

import Link from 'next/link';
import { AlertTriangle, Gamepad2, Home, Receipt, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatePanel } from '@/components/ui/state-panel';

interface RootErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error: _error, reset }: RootErrorProps) {
  void _error;

  return (
    <div className="flex min-h-screen flex-col text-foreground">
      <header className="border-b border-border/90 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-[0_6px_18px_-4px_rgba(99,102,241,0.5)]">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-foreground">
              Topup<span className="text-cyan-400">Game</span>
            </span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 items-center px-4 py-12 sm:px-6 lg:px-8">
        <StatePanel
          tone="error"
          role="alert"
          headingAs="h1"
          icon={<AlertTriangle className="h-6 w-6" aria-hidden="true" />}
          title="Terjadi Kendala Saat Memuat Halaman"
          description="Maaf, halaman mengalami gangguan sementara saat ditampilkan. Data transaksi Anda tetap aman; silakan coba muat ulang tampilan ini atau periksa halaman lain."
          action={
            <>
              <Button type="button" onClick={() => reset()}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Coba Lagi</span>
              </Button>
              <Link
                href="/orders"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-strong bg-surface-elevated px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <Receipt className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                <span>Daftar Pesanan</span>
              </Link>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-strong bg-surface-elevated px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>Halaman Utama</span>
              </Link>
            </>
          }
        />
      </main>
    </div>
  );
}
