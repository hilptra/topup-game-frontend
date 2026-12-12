'use client';

import { AlertTriangle, Gamepad2, Home, RotateCcw } from 'lucide-react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error: _error, reset }: GlobalErrorProps) {
  void _error;

  return (
    <html lang="id" className="dark">
      <body className="min-h-screen bg-[#070b14] font-sans text-slate-50 antialiased">
        <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-4 py-12 sm:px-6">
          <div className="w-full max-w-lg rounded-2xl border border-rose-500/30 bg-[#0e1525] p-8 text-center shadow-[0_10px_30px_-10px_rgba(2,6,23,0.75)]">
            <div className="mb-5 flex items-center justify-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Gamepad2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight text-white">
                Topup<span className="text-cyan-400">Game</span>
              </span>
            </div>

            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>

            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Aplikasi Mengalami Gangguan
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Terjadi kesalahan tak terduga saat memuat aplikasi. Silakan coba muat ulang atau kembali ke halaman utama.
            </p>

            <div
              role="alert"
              className="mt-6 flex flex-col justify-center gap-3 sm:flex-row"
            >
              <button
                type="button"
                onClick={() => reset()}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Coba Lagi</span>
              </button>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#141e33] px-5 text-sm font-semibold text-slate-100 transition-colors hover:bg-[#1a2640] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
