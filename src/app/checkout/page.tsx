'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { Navbar } from '@/components/layout/navbar';
import { RequireAuth } from '@/features/auth/components/auth-guard';
import {
  GameCatalogError,
  GameDetailSkeleton,
  GameNotFoundState,
} from '@/features/catalog/components/catalog-states';
import { useGameDetailQuery } from '@/features/catalog/hooks/use-catalog';
import { parsePrice } from '@/features/catalog/utils/format-currency';
import { CheckoutForm } from '@/features/orders/components/checkout-form';
import { isApiError } from '@/lib/axios';

const POSITIVE_INT_REGEX = /^[1-9]\d*$/;

function parsePositiveProductId(rawProduct: string | null): number | null {
  if (!rawProduct) {
    return null;
  }

  const trimmed = rawProduct.trim();
  if (!POSITIVE_INT_REGEX.test(trimmed)) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function InvalidCheckoutState({
  title,
  description,
  backHref = '/',
  backLabel = 'Kembali ke Katalog Game',
}: {
  title: string;
  description: string;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="text-xl font-bold text-[#0B1736]">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
      <Link
        href={backHref}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B1736] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#162958] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{backLabel}</span>
      </Link>
    </div>
  );
}

function CheckoutPageContent() {
  const searchParams = useSearchParams();
  const gameSlug = searchParams.get('game')?.trim() ?? '';
  const productId = parsePositiveProductId(searchParams.get('product'));

  const hasValidParams = gameSlug.length > 0 && productId !== null;

  const {
    data: game,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useGameDetailQuery(hasValidParams ? gameSlug : '');

  const isNotFound = isError && isApiError(error) && error.status === 404;

  const selectedProduct =
    game && productId !== null
      ? game.products.find(
          (product) => product.id === productId && product.game_id === game.id
        ) ?? null
      : null;

  const isSelectedPriceValid = selectedProduct
    ? parsePrice(selectedProduct.price) !== null
    : false;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <nav aria-label="Navigasi checkout" className="mb-6">
        <Link
          href={gameSlug ? `/games/${encodeURIComponent(gameSlug)}` : '/'}
          className="inline-flex items-center gap-1.5 rounded text-xs font-medium text-[#0B1736] transition-colors hover:text-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{game ? `Kembali ke ${game.name}` : 'Kembali ke Katalog Game'}</span>
        </Link>
      </nav>

      {!hasValidParams ? (
        <InvalidCheckoutState
          title="Parameter checkout tidak valid"
          description="Pilih game dan nominal produk terlebih dahulu dari katalog sebelum melanjutkan ke checkout."
        />
      ) : isNotFound ? (
        <GameNotFoundState />
      ) : isLoading ? (
        <GameDetailSkeleton />
      ) : isError ? (
        <GameCatalogError
          title="Data checkout belum dapat dimuat"
          fallbackMessage="Terjadi kendala saat mengambil data game dan produk. Silakan coba lagi."
          error={error}
          onRetry={() => {
            void refetch();
          }}
          isRetrying={isFetching}
        />
      ) : !game ? (
        <GameNotFoundState />
      ) : !selectedProduct ? (
        <InvalidCheckoutState
          title="Produk tidak ditemukan"
          description="Produk yang dipilih tidak tersedia atau tidak termasuk dalam game ini."
          backHref={`/games/${encodeURIComponent(game.slug)}`}
          backLabel={`Pilih Nominal ${game.name}`}
        />
      ) : !isSelectedPriceValid ? (
        <InvalidCheckoutState
          title="Harga produk tidak valid"
          description="Nominal ini tidak dapat diproses saat ini karena data harga tidak valid."
          backHref={`/games/${encodeURIComponent(game.slug)}`}
          backLabel={`Pilih Nominal ${game.name}`}
        />
      ) : (
        <div className="space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
              Checkout Top Up
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0B1736] sm:text-3xl">
              {game.name} — {selectedProduct.name}
            </h1>
          </div>

          <CheckoutForm
            key={`${game.slug}-${selectedProduct.id}`}
            game={game}
            product={selectedProduct}
          />
        </div>
      )}
    </main>
  );
}

function CheckoutSuspenseFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <Navbar />
        <Suspense fallback={<CheckoutSuspenseFallback />}>
          <CheckoutPageContent />
        </Suspense>
      </div>
    </RequireAuth>
  );
}
