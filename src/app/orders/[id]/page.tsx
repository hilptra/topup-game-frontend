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
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { RequireAuth } from '@/features/auth/components/auth-guard';
import { GameThumbnail } from '@/features/catalog/components/game-thumbnail';
import { useGameDetailQuery } from '@/features/catalog/hooks/use-catalog';
import { formatRupiah } from '@/features/catalog/utils/format-currency';
import { OrderStatusBreakdown } from '@/features/orders/components/order-status-breakdown';
import { useOrderDetailWithPolling } from '@/features/orders/hooks/use-orders';
import { buildPostOrderPaymentUrl } from '@/features/orders/utils/checkout-navigation';
import {
  formatOrderTimestamp,
  getOrderFailureNotice,
  getOrderStatusMeta,
  isPaidButFulfillmentFailed,
} from '@/features/orders/utils/order-display';
import { getApiErrorMessage, isApiError } from '@/lib/axios';
import type { Order } from '@/types';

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

type TimelineStepState = 'completed' | 'current' | 'failed' | 'waiting';

interface TimelineStep {
  key: string;
  label: string;
  state: TimelineStepState;
  statusText: string;
}

function buildOrderTimelineSteps(
  order: Pick<Order, 'status' | 'payment_status' | 'top_up_status'>
): TimelineStep[] {
  const isPaid =
    order.payment_status === 'paid' ||
    order.status === 'paid' ||
    order.status === 'processing' ||
    order.status === 'success';

  const isPaymentFailed =
    !isPaid &&
    (order.status === 'expired' ||
      order.status === 'failed' ||
      order.payment_status === 'failed' ||
      order.payment_status === 'cancelled' ||
      order.payment_status === 'expired' ||
      order.payment_status === 'refunded');

  const isTopUpSuccess =
    order.status === 'success' || order.top_up_status === 'success';

  const isTopUpFailed =
    isPaidButFulfillmentFailed(order) || order.top_up_status === 'failed';

  const isTopUpInProgress =
    !isTopUpSuccess &&
    !isTopUpFailed &&
    (order.status === 'paid' ||
      order.status === 'processing' ||
      order.top_up_status === 'pending' ||
      order.top_up_status === 'in_flight' ||
      order.top_up_status === 'reconciling');

  const paymentStepState: TimelineStepState = isPaid
    ? 'completed'
    : isPaymentFailed
      ? 'failed'
      : 'current';

  const topUpStepState: TimelineStepState = isTopUpSuccess
    ? 'completed'
    : isTopUpFailed
      ? 'failed'
      : isTopUpInProgress
        ? 'current'
        : 'waiting';

  const doneStepState: TimelineStepState = isTopUpSuccess
    ? 'completed'
    : isTopUpFailed || isPaymentFailed
      ? 'waiting'
      : 'waiting';

  return [
    {
      key: 'created',
      label: 'Pesanan Dibuat',
      state: 'completed',
      statusText: 'Selesai',
    },
    {
      key: 'payment',
      label: 'Pembayaran Diterima',
      state: paymentStepState,
      statusText:
        paymentStepState === 'completed'
          ? 'Lunas'
          : paymentStepState === 'failed'
            ? order.status === 'expired' || order.payment_status === 'expired'
              ? 'Kedaluwarsa'
              : 'Gagal / Dibatalkan'
            : 'Menunggu pembayaran',
    },
    {
      key: 'fulfillment',
      label: 'Proses Pengiriman Top-Up',
      state: topUpStepState,
      statusText:
        topUpStepState === 'completed'
          ? 'Selesai'
          : topUpStepState === 'failed'
            ? 'Gagal di provider'
            : topUpStepState === 'current'
              ? order.top_up_status === 'reconciling'
                ? 'Memverifikasi provider'
                : 'Sedang diproses'
              : isPaymentFailed
                ? 'Tidak dijalankan'
                : 'Menunggu pembayaran',
    },
    {
      key: 'success',
      label: 'Top-Up Selesai',
      state: doneStepState,
      statusText:
        doneStepState === 'completed'
          ? 'Berhasil'
          : isTopUpFailed || isPaymentFailed
            ? 'Belum selesai'
            : 'Menunggu',
    },
  ];
}

function OrderStatusTimeline({
  order,
}: {
  order: Pick<Order, 'status' | 'payment_status' | 'top_up_status'>;
}) {
  const steps = buildOrderTimelineSteps(order);

  return (
    <div className="rounded-xl border border-border bg-background/60 p-4">
      <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Progres Pembayaran &amp; Pengiriman Top-Up
      </p>

      <ol>
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const isCompleted = step.state === 'completed';
          const isCurrent = step.state === 'current';
          const isFailed = step.state === 'failed';

          return (
            <li
              key={step.key}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative flex items-start gap-3.5 pb-5 last:pb-0"
            >
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute top-6 bottom-0 left-2.75 border-l-2 border-dotted ${
                    isCompleted
                      ? 'border-emerald-500/55'
                      : isFailed
                        ? 'border-rose-500/50'
                        : 'border-border-strong'
                  }`}
                />
              )}

              <span
                className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isFailed
                    ? 'border-rose-400/80 bg-rose-500/20 text-rose-300'
                    : isCurrent
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300 ring-4 ring-cyan-500/15'
                      : isCompleted
                        ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-300'
                        : 'border-border-strong bg-surface text-slate-500'
                }`}
              >
                {isFailed ? (
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                ) : isCurrent ? (
                  <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                ) : isCompleted ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-slate-600" />
                )}
              </span>

              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-2 gap-y-0.5 pt-0.5">
                <span
                  className={`text-xs font-semibold sm:text-sm ${
                    isFailed
                      ? 'text-rose-300'
                      : isCurrent
                        ? 'text-cyan-300'
                        : isCompleted
                          ? 'text-emerald-300'
                          : 'text-muted-foreground'
                  }`}
                >
                  {index + 1}. {step.label}
                </span>

                <span
                  className={`shrink-0 text-[11px] font-medium ${
                    isFailed
                      ? 'text-rose-400'
                      : isCurrent
                        ? 'text-cyan-400'
                        : isCompleted
                          ? 'text-emerald-400/90'
                          : 'text-slate-500'
                  }`}
                >
                  {step.statusText}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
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
    isFetching,
    isPollingActive,
    isPollingTimedOut,
    manualRefresh,
  } = useOrderDetailWithPolling(orderId, {
    includePendingPayment: true,
  });

  const { data: game } = useGameDetailQuery(gameSlug);

  if (orderId === null) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <StatePanel
          tone="error"
          headingAs="h1"
          icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
          title="ID Pesanan Tidak Valid"
          description="Nomor referensi halaman pesanan tidak valid. Silakan kembali ke katalog game."
          action={
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-5 text-sm font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Katalog Game</span>
            </Link>
          }
        />
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Card className="mx-auto max-w-2xl">
          <CardContent className="space-y-6">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-8 w-64" />
            <div className="space-y-3 border-t border-border pt-6">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-3/4" />
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (isError || !order) {
    const isForbidden = isApiError(error) && error.status === 403;
    const isNotFound = isApiError(error) && error.status === 404;

    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <StatePanel
          tone="error"
          role="alert"
          headingAs="h1"
          icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
          title={
            isForbidden
              ? 'Akses Pesanan Ditolak'
              : isNotFound
                ? 'Pesanan Tidak Ditemukan'
                : 'Gagal Memuat Detail Pesanan'
          }
          description={
            isForbidden
              ? 'Anda tidak memiliki izin untuk mengakses detail pesanan ini.'
              : isNotFound
                ? 'Pesanan yang Anda cari tidak ditemukan.'
                : getApiErrorMessage(
                    error,
                    'Terjadi kendala saat mengambil data pesanan dari server.'
                  )
          }
          action={
            <>
              {!isForbidden && !isNotFound && (
                <Button
                  type="button"
                  onClick={() => {
                    void manualRefresh();
                  }}
                  disabled={isFetching}
                  aria-busy={isFetching}
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isFetching ? 'Memuat...' : 'Coba Lagi'}</span>
                </Button>
              )}
              <Link
                href="/orders"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-border-strong bg-surface-elevated px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-subtle"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Daftar Pesanan</span>
              </Link>
            </>
          }
        />
      </main>
    );
  }

  const statusMeta = getOrderStatusMeta(order.status);
  const failureNotice = getOrderFailureNotice(order);
  const formattedCreatedAt = formatOrderTimestamp(order.created_at);

  const hasPendingStickyCta = order.status === 'pending';

  return (
    <main
      className={`mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 ${
        hasPendingStickyCta ? 'pb-28 md:pb-10' : ''
      }`}
    >
      <nav
        aria-label="Navigasi konfirmasi pesanan"
        className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-6"
      >
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 rounded text-xs font-medium text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Daftar Pesanan</span>
        </Link>
        <Link
          href="/"
          className="rounded text-xs font-medium text-muted-foreground transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-sm"
        >
          Katalog Game
        </Link>
      </nav>

      <div className="mx-auto max-w-2xl">
        <Card>
          <CardContent className="space-y-6">
            {/* Invoice Header */}
            <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                  <Receipt className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    Ringkasan Pesanan
                  </p>
                  <h1 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
                    {order.status === 'pending'
                      ? 'Menunggu Pembayaran'
                      : 'Detail Transaksi'}
                  </h1>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Status pembayaran dan status top-up bersumber langsung dari server.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={statusMeta.badgeVariant} className="w-fit">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{statusMeta.label}</span>
                </Badge>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void manualRefresh();
                  }}
                  disabled={isFetching}
                  aria-busy={isFetching}
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>
                    {isFetching ? 'Memeriksa...' : 'Periksa Status Terbaru'}
                  </span>
                </Button>
              </div>
            </div>

            {isPollingActive && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2 rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-2.5 text-xs text-cyan-200"
              >
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-cyan-400" aria-hidden="true" />
                <span>
                  Memeriksa pembaruan status otomatis dari server setiap beberapa detik...
                </span>
              </div>
            )}

            {isPollingTimedOut && (
              <Alert variant="info" title="Pembaruan Otomatis Dijeda">
                Pemantauan otomatis berhenti setelah 2 menit untuk menjaga efisiensi. Klik tombol &quot;Periksa Status Terbaru&quot; kapan saja untuk mengecek status terkini dari server.
              </Alert>
            )}

            {/* Separated Payment vs Top-Up Status */}
            <OrderStatusBreakdown order={order} />

            {/* Clear Failure / Paid-but-Failed Explanation */}
            {failureNotice && (
              <Alert variant={failureNotice.variant} title={failureNotice.title}>
                {failureNotice.message}
              </Alert>
            )}

            {/* Optional Game Info Card if Slug Query Provided */}
            {game && (
              <div className="flex items-center gap-3 rounded-xl border border-border bg-background/60 p-3">
                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
                  <GameThumbnail
                    name={game.name}
                    thumbnail={game.thumbnail}
                    sizes="64px"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">Game</p>
                  <p className="truncate text-sm font-bold text-foreground">
                    {game.name}
                  </p>
                </div>
              </div>
            )}

            {/* Status Timeline */}
            <OrderStatusTimeline order={order} />

            {/* Order Snapshot Summary */}
            <dl className="space-y-3 border-b border-border pb-5 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 text-muted-foreground">Nomor Order</dt>
                <dd className="min-w-0 break-all text-right font-mono text-xs font-bold text-foreground sm:text-sm">
                  {order.order_number}
                </dd>
              </div>

              {!game && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="shrink-0 text-muted-foreground">Game</dt>
                  <dd className="min-w-0 wrap-break-word text-right font-medium text-slate-300">
                    Top-Up Game (sesuai produk)
                  </dd>
                </div>
              )}

              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 text-muted-foreground">Produk</dt>
                <dd className="min-w-0 wrap-break-word text-right font-semibold text-foreground">
                  {order.product_name}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4">
                <dt className="text-muted-foreground">Akun Tujuan (User ID)</dt>
                <dd className="break-all text-right font-medium text-slate-200">
                  {order.game_account_id}
                </dd>
              </div>

              {order.game_server_id && (
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Server ID</dt>
                  <dd className="break-all text-right font-medium text-slate-200">
                    {order.game_server_id}
                  </dd>
                </div>
              )}

              <div className="flex items-start justify-between gap-4">
                <dt className="text-muted-foreground">Status Order</dt>
                <dd className="text-right font-semibold text-foreground">
                  {statusMeta.label}
                </dd>
              </div>

              {formattedCreatedAt && (
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Waktu Dibuat</dt>
                  <dd className="text-right font-medium text-slate-300">
                    {formattedCreatedAt}
                  </dd>
                </div>
              )}
            </dl>

            <div className="flex items-baseline justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                <Receipt className="h-4 w-4" aria-hidden="true" />
                <span>Nominal Pesanan (Snapshot Backend)</span>
              </span>
              <span className="text-xl font-extrabold text-cyan-400">
                {formatRupiah(order.price)}
              </span>
            </div>

            {order.status === 'pending' && (
              <Alert
                variant="warning"
                role="status"
                title="Pembayaran Belum Selesai"
                icon={<CreditCard className="h-4 w-4" />}
              >
                Pesanan ini masih menunggu konfirmasi pembayaran. Lanjutkan ke halaman pembayaran untuk menyelesaikan transaksi melalui Midtrans Sandbox.
              </Alert>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              {order.status === 'pending' && (
                <Link
                  href={buildPostOrderPaymentUrl(order.id, gameSlug)}
                  className="hidden min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 md:inline-flex"
                >
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  <span>Lanjutkan ke Pembayaran</span>
                </Link>
              )}
              <Link
                href="/orders"
                className={
                  order.status === 'pending'
                    ? 'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface-elevated px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400'
                    : 'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400'
                }
              >
                <Receipt className="h-4 w-4" aria-hidden="true" />
                <span>Daftar Pesanan</span>
              </Link>
              <Link
                href="/"
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-border-strong bg-surface-elevated px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <span>Kembali ke Katalog</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {hasPendingStickyCta && (
        <div
          role="region"
          aria-label="Aksi pembayaran pesanan"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-border-strong bg-surface/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md shadow-elevated md:hidden"
        >
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs text-muted-foreground">
                Total Pembayaran
              </p>
              <p className="text-sm font-extrabold text-cyan-400">
                {formatRupiah(order.price)}
              </p>
            </div>
            <Link
              href={buildPostOrderPaymentUrl(order.id, gameSlug)}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              <span>Lanjutkan Bayar</span>
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}

function OrderConfirmationFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-indigo-400" aria-hidden="true" />
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <RequireAuth>
      <AppShell>
        <Suspense fallback={<OrderConfirmationFallback />}>
          <OrderConfirmationContent />
        </Suspense>
      </AppShell>
    </RequireAuth>
  );
}
