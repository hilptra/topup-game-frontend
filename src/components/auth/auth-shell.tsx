import Link from 'next/link';
import { Gamepad2, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface AuthShellProps {
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
}

export default function AuthShell({
  title,
  subtitle,
  badge = 'Platform Top-Up Game Terpercaya',
  children,
}: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-background font-sans text-foreground lg:flex-row">
      {/* Left Column - Gaming Branding */}
      <div className="relative flex flex-col justify-between overflow-hidden border-b border-border bg-linear-to-br from-surface via-background to-[#13142C] p-5 sm:p-8 lg:w-[46%] lg:border-b-0 lg:border-r lg:p-14 xl:w-[48%]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-indigo-600/15 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 right-10 h-64 w-64 rounded-full bg-cyan-500/10 blur-[100px]"
        />

        {/* Brand Logo */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-[0_6px_20px_-4px_rgba(99,102,241,0.5)] transition-transform group-hover:scale-105">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight text-foreground">
              Topup<span className="text-cyan-400">Game</span>
            </span>
          </Link>

          <Badge variant="primary" className="hidden sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            <span>{badge}</span>
          </Badge>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 my-6 max-w-lg sm:my-8 lg:my-0">
          <div className="mb-4 inline-flex items-center gap-2 rounded-lg border border-border-strong bg-surface px-3 py-1 text-xs font-medium text-slate-300 sm:mb-5 sm:py-1.5">
            <Zap className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            <span>Checkout Terstruktur &amp; Aman</span>
          </div>

          <h1 className="text-2xl font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground sm:mt-4 sm:text-base">
            {subtitle}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-3.5">
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface/90 p-3 sm:gap-3 sm:p-3.5">
              <div className="mt-0.5 rounded-lg bg-indigo-500/15 p-1.5 text-indigo-400 sm:p-2">
                <Zap className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-xs font-semibold text-foreground sm:text-sm">Cepat &amp; Praktis</h2>
                <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                  Lacak pesanan dan kelola akun top-up Anda dalam satu tempat.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface/90 p-3 sm:gap-3 sm:p-3.5">
              <div className="mt-0.5 rounded-lg bg-emerald-500/15 p-1.5 text-emerald-400 sm:p-2">
                <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-xs font-semibold text-foreground sm:text-sm">Validasi Aman</h2>
                <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                  Harga produk dan status transaksi terverifikasi di server.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-5 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} TopupGame. Hak cipta dilindungi.</p>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="rounded text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              Katalog Game
            </Link>
            <span aria-hidden="true">•</span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
              Layanan Aktif
            </span>
          </div>
        </div>
      </div>

      {/* Right Column - Form Container */}
      <main className="relative flex flex-1 items-center justify-center bg-background p-4 sm:p-8 lg:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/5 blur-[120px]"
        />

        <div className="relative z-10 w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
