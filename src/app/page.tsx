'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  Gamepad2,
  Receipt,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { SectionHeader } from '@/components/ui/page-header';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { CatalogFiltersBar } from '@/features/catalog/components/catalog-filters';
import {
  EmptyGameSearchState,
  GameCatalogEmpty,
  GameCatalogError,
  GameCatalogSkeleton,
} from '@/features/catalog/components/catalog-states';
import { GameCard } from '@/features/catalog/components/game-card';
import { useDebouncedValue, useGamesQuery } from '@/features/catalog/hooks/use-catalog';
import { hasActiveGamesFilters } from '@/features/catalog/utils/catalog-filters';
import type { GamesQueryParams } from '@/types';

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [searchInput, setSearchInput] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedTag, setSelectedTag] = useState('');

  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const effectiveSearch = searchInput.trim() === '' ? '' : debouncedSearch.trim();

  const gamesQueryParams = useMemo<GamesQueryParams>(
    () => ({
      q: effectiveSearch || undefined,
      platform: selectedPlatform || undefined,
      genre: selectedGenre || undefined,
      tag: selectedTag || undefined,
    }),
    [effectiveSearch, selectedPlatform, selectedGenre, selectedTag]
  );

  const {
    data: gamesResponse,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
    isPlaceholderData,
  } = useGamesQuery(gamesQueryParams);

  const games = gamesResponse?.data;
  const filtersMeta = gamesResponse?.meta?.filters;
  const hasActiveFilters = hasActiveGamesFilters(gamesQueryParams);

  const handleResetFilters = () => {
    setSearchInput('');
    setSelectedPlatform('');
    setSelectedGenre('');
    setSelectedTag('');
  };

  return (
    <AppShell>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-linear-to-b from-surface/65 via-surface/25 to-transparent">
        <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-11 lg:px-8 lg:py-14">
          <div className="max-w-3xl">
            <Badge variant="primary" className="mb-3 px-2.5 py-0.5 sm:mb-4 sm:px-3 sm:py-1">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              <span>Modern Gaming Commerce</span>
            </Badge>

            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl lg:leading-[1.12]">
              Top Up Game Cepat, Aman, dan{' '}
              <span className="bg-linear-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                Harga Transparan
              </span>
            </h1>

            <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:mt-4 sm:text-base">
              Pilih game favoritmu dari katalog resmi, tentukan nominal kredit atau voucher, dan pantau status pesanan secara terstruktur.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3">
              <a
                href="#katalog-game"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 text-xs font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:px-5 sm:text-sm"
              >
                <span>Jelajahi Katalog</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>

              {isAuthenticated ? (
                <Link
                  href="/orders"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-strong bg-surface px-4 text-xs font-semibold text-foreground transition-colors hover:border-cyan-400/50 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:px-5 sm:text-sm"
                >
                  <Receipt className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  <span>Cek Pesanan Saya</span>
                </Link>
              ) : (
                <Link
                  href="/register"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-strong bg-surface px-4 text-xs font-semibold text-foreground transition-colors hover:border-indigo-400/60 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:px-5 sm:text-sm"
                >
                  <span>Buat Akun Gratis</span>
                </Link>
              )}
            </div>
          </div>

          {/* Compact Value Pillars */}
          <div className="mt-6 grid grid-cols-3 gap-2 sm:mt-10 sm:gap-3">
            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-surface/80 p-2.5 text-center sm:flex-row sm:items-start sm:gap-3 sm:rounded-2xl sm:p-4 sm:text-left">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400 sm:h-9 sm:w-9 sm:rounded-xl">
                <Zap className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[11px] font-semibold leading-tight text-foreground sm:text-sm">
                  Checkout Terarah
                </h2>
                <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                  Alur pilih produk, isi ID akun, hingga ringkasan pesanan yang jelas.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-surface/80 p-2.5 text-center sm:flex-row sm:items-start sm:gap-3 sm:rounded-2xl sm:p-4 sm:text-left">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400 sm:h-9 sm:w-9 sm:rounded-xl">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[11px] font-semibold leading-tight text-foreground sm:text-sm">
                  Validasi Aman
                </h2>
                <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                  Nominal dan harga selalu diverifikasi langsung dari backend.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-surface/80 p-2.5 text-center sm:flex-row sm:items-start sm:gap-3 sm:rounded-2xl sm:p-4 sm:text-left">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 sm:h-9 sm:w-9 sm:rounded-xl">
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[11px] font-semibold leading-tight text-foreground sm:text-sm">
                  Riwayat Terpantau
                </h2>
                <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                  Pantau nomor pesanan dan status transaksi kapan saja di menu Pesanan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Grid Section */}
      <main
        id="katalog-game"
        className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12"
      >
        <SectionHeader
          headingId="catalog-heading"
          title="Katalog Game Aktif"
          description="Pilih game untuk melihat pilihan nominal top-up."
          rightSlot={
            games && (games.length > 0 || hasActiveFilters) ? (
              <Badge variant="cyan">
                {games.length} {hasActiveFilters ? 'Game Ditemukan' : 'Game Tersedia'}
              </Badge>
            ) : null
          }
          className="mb-4 sm:mb-6"
        />

        {(filtersMeta || (games && games.length > 0) || hasActiveFilters) && (
          <CatalogFiltersBar
            searchInput={searchInput}
            onSearchChange={setSearchInput}
            selectedPlatform={selectedPlatform}
            onPlatformChange={setSelectedPlatform}
            selectedGenre={selectedGenre}
            onGenreChange={setSelectedGenre}
            selectedTag={selectedTag}
            onTagChange={setSelectedTag}
            filtersMeta={filtersMeta}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            isUpdating={isFetching && isPlaceholderData}
          />
        )}

        {isLoading ? (
          <GameCatalogSkeleton />
        ) : isError ? (
          <GameCatalogError
            error={error}
            onRetry={() => {
              void refetch();
            }}
            isRetrying={isFetching}
          />
        ) : !games || games.length === 0 ? (
          hasActiveFilters ? (
            <EmptyGameSearchState onReset={handleResetFilters} />
          ) : (
            <GameCatalogEmpty />
          )
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:gap-5 xl:grid-cols-4">
            {games.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}
      </main>
    </AppShell>
  );
}
