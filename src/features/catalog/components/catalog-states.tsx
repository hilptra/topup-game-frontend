'use client';

import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  Gamepad2,
  PackageOpen,
  RefreshCw,
  SearchX,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { getApiErrorMessage } from '@/lib/axios';

export function GameCatalogSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat daftar game"
      className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:gap-5 xl:grid-cols-4"
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-border bg-surface"
        >
          <Skeleton className="aspect-square w-full rounded-none md:aspect-16/10" />
          <div className="space-y-2.5 p-3 sm:space-y-3 sm:p-4 lg:p-5">
            <Skeleton className="h-4 w-3/4 sm:h-5" />
            <Skeleton className="h-3 w-1/2 sm:h-3.5" />
            <div className="border-t border-border/80 pt-2.5 sm:pt-3">
              <Skeleton className="h-6 w-20 rounded-lg" />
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
  title?: string;
  fallbackMessage?: string;
}

export function GameCatalogError({
  error,
  onRetry,
  isRetrying = false,
  title = 'Daftar game belum dapat dimuat',
  fallbackMessage = 'Terjadi kendala saat mengambil katalog game. Silakan coba lagi.',
}: GameCatalogErrorProps) {
  return (
    <StatePanel
      tone="error"
      role="alert"
      icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
      title={title}
      description={getApiErrorMessage(error, fallbackMessage)}
      action={
        <Button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          aria-busy={isRetrying}
        >
          <RefreshCw
            className={`h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isRetrying ? 'Memuat Ulang...' : 'Coba Lagi'}</span>
        </Button>
      }
    />
  );
}

export function GameCatalogEmpty() {
  return (
    <StatePanel
      icon={<Gamepad2 className="h-6 w-6" aria-hidden="true" />}
      title="Belum ada game tersedia"
      description="Katalog game sedang disiapkan. Silakan periksa kembali beberapa saat lagi."
    />
  );
}

export function EmptyGameSearchState({ onReset }: { onReset: () => void }) {
  return (
    <StatePanel
      icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
      title="Game tidak ditemukan"
      description="Tidak ada game yang cocok dengan kata kunci pencarian saat ini."
      action={
        <Button type="button" variant="outline" onClick={onReset}>
          Reset Pencarian
        </Button>
      }
    />
  );
}

export function GameDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat detail game" className="space-y-6 sm:space-y-8">
      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
        <div className="flex items-center gap-3.5 sm:gap-5">
          <Skeleton className="aspect-square w-20 shrink-0 rounded-xl sm:aspect-16/10 sm:w-44" />
          <div className="min-w-0 flex-1 space-y-2.5 sm:space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-2/3 sm:h-7 sm:w-1/3" />
            <Skeleton className="h-7 w-full sm:h-8 sm:w-2/3" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-24 rounded-2xl sm:h-28" />
        ))}
      </div>
    </div>
  );
}

export function GameNotFoundState() {
  return (
    <StatePanel
      headingAs="h1"
      icon={<Gamepad2 className="h-6 w-6" aria-hidden="true" />}
      title="Game tidak ditemukan"
      description="Game yang Anda cari tidak tersedia atau sedang tidak aktif di katalog."
      action={
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-5 text-sm font-semibold text-white shadow-[var(--shadow-glow-primary)] transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Katalog Game</span>
        </Link>
      }
    />
  );
}

export function EmptyProductsState() {
  return (
    <StatePanel
      className="max-w-none"
      icon={<PackageOpen className="h-6 w-6" aria-hidden="true" />}
      title="Belum ada nominal tersedia"
      description="Produk top-up untuk game ini belum tersedia saat ini."
    />
  );
}

interface EmptyProductSearchStateProps {
  onReset: () => void;
}

export function EmptyProductSearchState({ onReset }: EmptyProductSearchStateProps) {
  return (
    <StatePanel
      className="max-w-none"
      icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
      title="Produk tidak ditemukan"
      description="Tidak ada nominal yang cocok dengan pencarian atau filter harga saat ini."
      action={
        <Button type="button" variant="outline" onClick={onReset}>
          Reset Filter
        </Button>
      }
    />
  );
}
