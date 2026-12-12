'use client';

import { AlertCircle, Gamepad2, RefreshCw } from 'lucide-react';
import { getApiErrorMessage } from '@/lib/axios';

export function GameCatalogSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat daftar game"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        >
          <div className="aspect-16/10 w-full animate-pulse bg-slate-200" />
          <div className="space-y-3 p-4 sm:p-5">
            <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
            <div className="h-3.5 w-1/2 animate-pulse rounded bg-slate-100" />
            <div className="border-t border-slate-100 pt-3">
              <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface GameCatalogErrorProps {
  error: unknown;
  onRetry: () => void;
  isRetrying?: boolean;
}

export function GameCatalogError({
  error,
  onRetry,
  isRetrying = false,
}: GameCatalogErrorProps) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs"
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-lg font-bold text-[#0B1736]">
        Daftar game belum dapat dimuat
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        {getApiErrorMessage(
          error,
          'Terjadi kendala saat mengambil katalog game. Silakan coba lagi.'
        )}
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        aria-busy={isRetrying}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
      >
        <RefreshCw
          className={`h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`}
          aria-hidden="true"
        />
        <span>{isRetrying ? 'Memuat Ulang...' : 'Coba Lagi'}</span>
      </button>
    </div>
  );
}

export function GameCatalogEmpty() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-[#0B1736]">
        <Gamepad2 className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-lg font-bold text-[#0B1736]">
        Belum ada game tersedia
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        Katalog game sedang disiapkan. Silakan periksa kembali beberapa saat lagi.
      </p>
    </div>
  );
}
