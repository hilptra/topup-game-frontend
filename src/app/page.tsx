'use client';

import { Navbar } from '@/components/layout/navbar';
import {
  GameCatalogEmpty,
  GameCatalogError,
  GameCatalogSkeleton,
} from '@/features/catalog/components/catalog-states';
import { GameCard } from '@/features/catalog/components/game-card';
import { useGamesQuery } from '@/features/catalog/hooks/use-catalog';

export default function HomePage() {
  const { data: games, isLoading, isError, error, refetch, isFetching } = useGamesQuery();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <section className="border-b border-slate-800 bg-[#0B1736] text-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-400">
            Katalog Resmi TopUpGame
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Top Up Game Cepat &amp; Terpercaya
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Pilih game favoritmu di bawah ini untuk melihat pilihan nominal diamond, UC, atau
            voucher yang tersedia.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#0B1736]">Daftar Game Tersedia</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Klik salah satu game untuk memilih nominal top-up.
            </p>
          </div>
          {games && games.length > 0 && (
            <span className="shrink-0 text-xs font-semibold text-slate-500">
              {games.length} Game Aktif
            </span>
          )}
        </div>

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
          <GameCatalogEmpty />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {games.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
