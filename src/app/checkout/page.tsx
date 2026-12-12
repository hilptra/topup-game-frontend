'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/ui/page-header';
import { StatePanel } from '@/components/ui/state-panel';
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
    <StatePanel
      tone="warning"
      headingAs="h1"
      icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
      title={title}
      description={description}
      action={
        <Link
          href={backHref}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-5 text-sm font-semibold text-white shadow-[var(--shadow-glow-primary)] transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>
      }
    />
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
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <nav aria-label="Navigasi checkout" className="mb-4 sm:mb-6">
        <Link
          href={gameSlug ? `/games/${encodeURIComponent(gameSlug)}` : '/'}
          className="inline-flex items-center gap-1.5 rounded text-xs font-medium text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-sm"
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
        <div className="space-y-7">
          <PageHeader
            eyebrow="Checkout Top Up"
            title={`${game.name} — ${selectedProduct.name}`}
            description="Lengkapi detail akun game tujuan Anda dan tinjau ringkasan sebelum membuat pesanan."
          />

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
      <Loader2 className="h-6 w-6 animate-spin text-indigo-400" aria-hidden="true" />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <RequireAuth>
      <AppShell>
        <Suspense fallback={<CheckoutSuspenseFallback />}>
          <CheckoutPageContent />
        </Suspense>
      </AppShell>
    </RequireAuth>
  );
}
