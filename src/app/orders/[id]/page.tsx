'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Receipt,
  RefreshCw,
} from 'lucide-react';
import { Navbar } from '@/components/layout/navbar';
import { RequireAuth } from '@/features/auth/components/auth-guard';
import { GameThumbnail } from '@/features/catalog/components/game-thumbnail';
import { useGameDetailQuery } from '@/features/catalog/hooks/use-catalog';
import { formatRupiah } from '@/features/catalog/utils/format-currency';
import { useOrderDetailQuery } from '@/features/orders/hooks/use-orders';
import {
  formatOrderTimestamp,
  getOrderStatusMeta,
} from '@/features/orders/utils/order-display';
import { getApiErrorMessage, isApiError } from '@/lib/axios';

const POSITIVE_INT_REGEX = /^[1-9]\d*$/;

function parsePositiveOrderId(rawId: string | string[] | undefined): number | null {
  const single = Array.isArray(rawId) ? rawId[0] : rawId;
  if (!single) {
    return null;
  }

  const trimmed = single.trim();
  if (!POSITIVE_INT_REGEX.test(trimmed)) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function OrderErrorState({
  title,
  message,
  canRetry,
  isRetrying,
  onRetry,
}: {
  title: string;
  message: string;
  canRetry?: boolean;
  isRetrying?: boolean;
  onRetry?: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="text-xl font-bold text-[#0B1736]">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {canRetry && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isRetrying ? 'Memuat...' : 'Coba Lagi'}</span>
          </button>
        )}
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B1736] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#162958] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Katalog Game</span>
        </Link>
      </div>
    </div>
  );
}

function OrderConfirmationContent() {
  const params = useParams();
  const searchParams = useSearchParams();

  const orderId = parsePositiveOrderId(params?.id);
  const gameSlug = searchParams.get('game')?.trim() ?? '';

  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useOrderDetailQuery(orderId);

  const { data: game } = useGameDetailQuery(gameSlug);

  if (orderId === null) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <OrderErrorState
          title="ID Pesanan Tidak Valid"
          message="Nomor referensi halaman pesanan tidak valid. Silakan kembali ke katalog game."
        />
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl animate-pulse space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="h-6 w-40 rounded bg-slate-200" />
          <div className="h-8 w-64 rounded bg-slate-200" />
          <div className="space-y-3 border-t border-slate-100 pt-6">
            <div className="h-5 w-full rounded bg-slate-100" />
            <div className="h-5 w-full rounded bg-slate-100" />
            <div className="h-5 w-3/4 rounded bg-slate-100" />
          </div>
        </div>
      </main>
    );
  }

  if (isError || !order) {
    const isForbidden = isApiError(error) && error.status === 403;
    const isNotFound = isApiError(error) && error.status === 404;

    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <OrderErrorState
          title={
            isForbidden
              ? 'Akses Pesanan Ditolak'
              : isNotFound
                ? 'Pesanan Tidak Ditemukan'
                : 'Gagal Memuat Detail Pesanan'
          }
          message={
            isForbidden
              ? 'Anda tidak memiliki izin untuk mengakses detail pesanan ini.'
              : isNotFound
                ? 'Pesanan yang Anda cari tidak ditemukan.'
                : getApiErrorMessage(
                    error,
                    'Terjadi kendala saat mengambil data pesanan dari server.'
                  )
          }
          canRetry={!isForbidden && !isNotFound}
          isRetrying={isFetching}
          onRetry={() => {
            void refetch();
          }}
        />
      </main>
    );
  }

  const statusMeta = getOrderStatusMeta(order.status);
  const formattedCreatedAt = formatOrderTimestamp(order.created_at);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <nav aria-label="Navigasi konfirmasi pesanan" className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 rounded text-xs font-medium text-[#0B1736] transition-colors hover:text-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Daftar Pesanan</span>
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded text-xs font-medium text-slate-600 transition-colors hover:text-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 sm:text-sm"
        >
          <span>Katalog Game</span>
        </Link>
      </nav>

      <div className="mx-auto max-w-2xl space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                  Konfirmasi Pesanan
                </p>
                <h1 className="mt-1 text-xl font-bold text-[#0B1736] sm:text-2xl">
                  Pesanan Berhasil Dibuat
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Detail pesanan berikut bersumber langsung dari server.
                </p>
              </div>
            </div>

            <span
              className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {statusMeta.label} ({order.status})
              </span>
            </span>
          </div>

          {/* Optional Game Info Card if Slug Query Provided */}
          {game && (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-3">
              <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-[#0B1736]">
                <GameThumbnail
                  name={game.name}
                  thumbnail={game.thumbnail}
                  sizes="64px"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">Game</p>
                <p className="truncate text-sm font-bold text-[#0B1736]">
                  {game.name}
                </p>
              </div>
            </div>
          )}

          {/* Order Snapshot Summary */}
          <dl className="mt-5 space-y-3 border-b border-slate-100 pb-5 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-slate-500">Nomor Order</dt>
              <dd className="text-right font-mono font-bold text-[#0B1736]">
                {order.order_number}
              </dd>
            </div>

            {!game && (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">Game</dt>
                <dd className="text-right font-medium text-slate-700">
                  {gameSlug || 'Top Up Game'}
                </dd>
              </div>
            )}

            <div className="flex items-start justify-between gap-4">
              <dt className="text-slate-500">Produk</dt>
              <dd className="text-right font-semibold text-[#0B1736]">
                {order.product_name}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4">
              <dt className="text-slate-500">Akun Tujuan (User ID)</dt>
              <dd className="text-right font-medium text-slate-800 break-all">
                {order.game_account_id}
              </dd>
            </div>

            {order.game_server_id && (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">Server ID</dt>
                <dd className="text-right font-medium text-slate-800 break-all">
                  {order.game_server_id}
                </dd>
              </div>
            )}

            <div className="flex items-start justify-between gap-4">
              <dt className="text-slate-500">Status Order</dt>
              <dd className="text-right font-semibold text-[#0B1736]">
                {statusMeta.label} ({order.status})
              </dd>
            </div>

            {formattedCreatedAt && (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">Waktu Dibuat</dt>
                <dd className="text-right font-medium text-slate-700">
                  {formattedCreatedAt}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-5 flex items-baseline justify-between">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600">
              <Receipt className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span>Nominal Pesanan (Snapshot Backend)</span>
            </span>
            <span className="text-xl font-extrabold text-orange-600">
              {formatRupiah(order.price)}
            </span>
          </div>

          {/* Explicit Payment Notice (Payment Not Done Yet) */}
          <div
            role="status"
            className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900"
          >
            <CreditCard
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-bold">Pembayaran Belum Dilakukan</p>
              <p>
                Pesanan Anda saat ini berstatus menunggu pembayaran ({order.status}). Proses pembayaran Midtrans akan tersedia pada tahap berikutnya.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/orders"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B1736] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#162958] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
            >
              <Receipt className="h-4 w-4" aria-hidden="true" />
              <span>Daftar Pesanan</span>
            </Link>
            <Link
              href="/"
              className="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1736] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
            >
              <span>Kembali ke Katalog</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function OrderConfirmationFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <Navbar />
        <Suspense fallback={<OrderConfirmationFallback />}>
          <OrderConfirmationContent />
        </Suspense>
      </div>
    </RequireAuth>
  );
}
