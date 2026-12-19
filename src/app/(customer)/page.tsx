'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  Gamepad2,
  Receipt,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { FloatingGameLogos } from '@/components/home/floating-game-logos';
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
    <>
      {/* Hero Section */}
      <section className="relative flex min-h-[50svh] flex-col justify-between overflow-hidden border-b border-border/70 lg:min-h-[calc(100svh-4rem)]">
        {/* Ambient Gamevo Palette Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            backgroundImage:
              'radial-gradient(60% 50% at 22% 28%, rgba(124, 58, 237, 0.34) 0%, rgba(99, 102, 241, 0.14) 45%, transparent 75%), radial-gradient(50% 45% at 82% 34%, rgba(6, 182, 212, 0.28) 0%, rgba(14, 165, 233, 0.10) 45%, transparent 72%), radial-gradient(55% 45% at 50% 92%, rgba(139, 92, 246, 0.22) 0%, transparent 70%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, black 22%, black 85%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 22%, black 85%, transparent 100%)',
          }}
        />

        {/* Animated Floating Game Logos Background */}
        <FloatingGameLogos />

        {/* Readability Overlays so foreground typography remains crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-1 bg-linear-to-b from-transparent via-background/15 to-background/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-1"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 56% 46% at 50% 50%, rgba(7, 11, 20, 0.72) 0%, rgba(7, 11, 20, 0.34) 55%, rgba(7, 11, 20, 0.0) 100%)',
          }}
        />

        {/* Foreground Hero Content */}
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 pt-5 pb-6 sm:px-6 sm:py-12 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">

            <h1 className="text-2xl font-extrabold tracking-tight text-foreground drop-shadow-[0_4px_24px_rgba(7,11,20,0.85)] sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              Top Up Game{' '}
              <span className="bg-linear-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                Favoritmu
              </span>
            </h1>

            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-200/90 drop-shadow-[0_2px_12px_rgba(7,11,20,0.9)] sm:mt-5 sm:text-lg">
              Semua kebutuhan gaming dalam satu tempat.
            </p>

            <div className="mt-5 grid w-full grid-cols-2 gap-2.5 sm:mt-9 sm:flex sm:w-auto sm:flex-row sm:items-center sm:justify-center sm:gap-3.5">
              <a
                href="#katalog-game"
                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-linear-to-r from-violet-600 via-indigo-500 to-cyan-500 px-3 text-xs font-semibold text-white shadow-[0_10px_30px_-8px_rgba(99,102,241,0.65)] transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:min-h-12 sm:w-auto sm:gap-2 sm:px-7 sm:text-base"
              >
                <span>Jelajahi Game</span>
                <ArrowDown className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              </a>

              {isAuthenticated ? (
                <Link
                  href="/orders"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-border-strong/90 bg-surface/75 px-3 text-xs font-semibold text-foreground backdrop-blur-md transition-colors hover:border-cyan-400/50 hover:bg-surface-elevated/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:min-h-12 sm:w-auto sm:gap-2 sm:px-6 sm:text-sm"
                >
                  <Receipt className="h-3.5 w-3.5 shrink-0 text-cyan-400 sm:h-4 sm:w-4" aria-hidden="true" />
                  <span>Cek Pesanan Saya</span>
                </Link>
              ) : (
                <Link
                  href="/register"
                  className="inline-flex min-h-11 w-full items-center justify-center whitespace-nowrap rounded-xl border border-border-strong/90 bg-surface/75 px-3 text-xs font-semibold text-foreground backdrop-blur-md transition-colors hover:border-violet-400/60 hover:bg-surface-elevated/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:min-h-12 sm:w-auto sm:px-6 sm:text-sm"
                >
                  <span>Buat Akun Gratis</span>
                </Link>
              )}
            </div>
          </div>

          {/* Compact Value Pillars */}
          <div className="mx-auto mt-5 grid w-full max-w-4xl grid-cols-3 gap-2 sm:mt-12 sm:gap-3.5 lg:mt-16">
            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border/80 bg-surface/65 p-2.5 text-center backdrop-blur-md sm:flex-row sm:items-start sm:gap-3 sm:rounded-2xl sm:p-4 sm:text-left">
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

            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border/80 bg-surface/65 p-2.5 text-center backdrop-blur-md sm:flex-row sm:items-start sm:gap-3 sm:rounded-2xl sm:p-4 sm:text-left">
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

            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border/80 bg-surface/65 p-2.5 text-center backdrop-blur-md sm:flex-row sm:items-start sm:gap-3 sm:rounded-2xl sm:p-4 sm:text-left">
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
        className="mx-auto max-w-6xl px-4 pt-5 pb-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12"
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
    </>
  );
}
