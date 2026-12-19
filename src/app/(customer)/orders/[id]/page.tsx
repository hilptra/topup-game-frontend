'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Receipt,
  RefreshCw,
  XCircle,
} from 'lucide-react';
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
import { CancelOrderButton } from '@/features/orders/components/cancel-order-button';
import { OrderCountdown } from '@/features/orders/components/order-countdown';
import { OrderStatusBreakdown } from '@/features/orders/components/order-status-breakdown';
import { useOrderDetailWithPolling } from '@/features/orders/hooks/use-orders';
import { buildPostOrderPaymentUrl } from '@/features/orders/utils/checkout-navigation';
import {
  type OrderStatusSnapshot,
  SIMULATION_DEMO_BADGE_LABEL,
  SIMULATION_DEMO_NOTICE,
  buildOrderTimelineSteps,
  formatOrderTimestamp,
  getOrderFailureNotice,
  getOrderStatusMeta,
  isSimulatedTopUp,
} from '@/features/orders/utils/order-display';
import {
  canCancelOrder,
  getOrderPaymentEligibility,
  isOrderCountdownEligible,
} from '@/features/orders/utils/order-expiration';
import { getApiErrorMessage, isApiError } from '@/lib/axios';
import { parsePositiveIntParam } from '@/lib/utils';

function OrderStatusTimeline({
  order,
}: {
  order: OrderStatusSnapshot;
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
          const isWarning = step.state === 'warning';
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
                        : isWarning
                          ? 'border-amber-500/55'
                          : 'border-border-strong'
                  }`}
                />
              )}

              <span
                className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isFailed
                    ? 'border-rose-400/80 bg-rose-500/20 text-rose-300'
                    : isWarning
                      ? 'border-amber-400/80 bg-amber-500/20 text-amber-300'
                      : isCurrent
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300 ring-4 ring-cyan-500/15'
                        : isCompleted
                          ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-300'
                          : 'border-border-strong bg-surface text-slate-500'
                }`}
              >
                {isFailed ? (
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                ) : isWarning ? (
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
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
                      : isWarning
                        ? 'text-amber-300'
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
                      : isWarning
                        ? 'text-amber-400'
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

  const orderId = parsePositiveIntParam(params?.id);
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

  const effectiveGameSlug = gameSlug || (order?.game_slug?.trim() ?? '');
  const { data: game } = useGameDetailQuery(effectiveGameSlug);
  const [actionFeedback, setActionFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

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
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-5 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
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
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-strong bg-surface-elevated px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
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
  const formattedExpiresAt = formatOrderTimestamp(order.expires_at ?? null);
  const formattedCancelledAt = formatOrderTimestamp(order.cancelled_at ?? null);
  const showCountdown = isOrderCountdownEligible(order) && Boolean(order.expires_at);
  const { canAttemptPayment, clientClockSuspectsExpired } =
    getOrderPaymentEligibility(order);
  const showCancelButton = canCancelOrder(order);
  const hasPendingStickyCta = canAttemptPayment;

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
          className="inline-flex min-h-11 items-center gap-1.5 rounded py-2 text-xs font-medium text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Daftar Pesanan</span>
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-sm"
        >
          Katalog Game
        </Link>
      </nav>

      <div className="mx-auto max-w-2xl">
        <Card>
          <CardContent className="space-y-6">
            {/* Invoice Header */}
            <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
              <div className="flex min-w-0 flex-1 items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                  <Receipt className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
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

              <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <Badge variant={statusMeta.badgeVariant} className="w-fit shrink-0">
                    {order.status === 'cancelled' || order.status === 'expired' ? (
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{statusMeta.label}</span>
                  </Badge>

                  {isSimulatedTopUp(order) && (
                    <Badge variant="neutral" className="w-fit shrink-0">
                      <span>{SIMULATION_DEMO_BADGE_LABEL}</span>
                    </Badge>
                  )}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="whitespace-nowrap"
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

            {isSimulatedTopUp(order) && (
              <Alert variant="info" title="Mode Simulasi Demo">
                {SIMULATION_DEMO_NOTICE}
              </Alert>
            )}

            {showCountdown && order.expires_at && (
              <OrderCountdown
                expiresAt={order.expires_at}
                onExpire={() => manualRefresh(false)}
              />
            )}

            {actionFeedback && (
              <Alert
                variant={actionFeedback.variant === 'success' ? 'success' : 'error'}
                title={
                  actionFeedback.variant === 'success'
                    ? 'Pesanan Dibatalkan'
                    : 'Pembatalan Gagal'
                }
              >
                {actionFeedback.message}
              </Alert>
            )}

            {/* Clear Failure / Paid-but-Failed Explanation */}
            {failureNotice && (
              <Alert variant={failureNotice.variant} title={failureNotice.title}>
                {failureNotice.message}
              </Alert>
            )}

            {/* Optional Game Info Card if Slug Query Provided */}
            {game && (
              <div className="flex items-center gap-3 rounded-xl border border-border bg-background/60 p-3">
                <div className="relative aspect-square h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
                  <GameThumbnail
                    name={game.name}
                    thumbnail={game.thumbnail}
                    sizes="48px"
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
                    {order.game_name ?? 'Top-Up Game (sesuai produk)'}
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

              {formattedExpiresAt && order.status === 'pending' && (
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Batas Pembayaran</dt>
                  <dd className="text-right font-medium text-amber-200">
                    {formattedExpiresAt}
                  </dd>
                </div>
              )}

              {formattedCancelledAt && (order.status === 'cancelled' || order.status === 'expired') && (
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">
                    {order.status === 'expired' ? 'Waktu Kedaluwarsa' : 'Waktu Dibatalkan'}
                  </dt>
                  <dd className="text-right font-medium text-slate-300">
                    {formattedCancelledAt}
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

            {canAttemptPayment && (
              <Alert
                variant="warning"
                role="status"
                title={
                  clientClockSuspectsExpired
                    ? 'Perkiraan Batas Waktu Lokal Tercapai'
                    : 'Pembayaran Belum Selesai'
                }
                icon={<CreditCard className="h-4 w-4" />}
              >
                {clientClockSuspectsExpired
                  ? 'Jam perangkat Anda menunjukkan batas waktu pembayaran telah lewat, namun status di server masih menunggu. Anda tetap dapat memeriksa status terbaru atau melanjutkan ke halaman pembayaran; server akan memverifikasi kelayakan secara resmi.'
                  : 'Pesanan ini masih menunggu konfirmasi pembayaran. Lanjutkan ke halaman pembayaran untuk menyelesaikan transaksi melalui Midtrans Sandbox.'}
              </Alert>
            )}

            <div className="space-y-3">
              {(canAttemptPayment || showCancelButton) && (
                <div
                  className={
                    canAttemptPayment && showCancelButton
                      ? 'grid grid-cols-1 gap-3 md:grid-cols-2'
                      : canAttemptPayment
                        ? 'hidden gap-3 md:grid md:grid-cols-1'
                        : 'grid grid-cols-1 gap-3'
                  }
                >
                  {canAttemptPayment && (
                    <Link
                      href={buildPostOrderPaymentUrl(order.id, effectiveGameSlug)}
                      className="hidden min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-5 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 md:inline-flex"
                    >
                      <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Lanjutkan ke Pembayaran</span>
                    </Link>
                  )}
                  {showCancelButton && (
                    <CancelOrderButton
                      orderId={order.id}
                      orderNumber={order.order_number}
                      size="lg"
                      className="w-full whitespace-nowrap"
                      onSuccess={(_updated, message) => {
                        setActionFeedback({ variant: 'success', message });
                      }}
                      onError={(message) => {
                        setActionFeedback({ variant: 'error', message });
                      }}
                    />
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Link
                  href="/orders"
                  className={
                    canAttemptPayment
                      ? 'inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-border-strong bg-surface-elevated px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400'
                      : 'inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-5 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400'
                  }
                >
                  <Receipt className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Daftar Pesanan</span>
                </Link>
                <Link
                  href="/"
                  className="inline-flex min-h-11 w-full items-center justify-center whitespace-nowrap rounded-xl border border-border-strong bg-surface-elevated px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <span>Kembali ke Katalog</span>
                </Link>
              </div>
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
              href={buildPostOrderPaymentUrl(order.id, effectiveGameSlug)}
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
      <Suspense fallback={<OrderConfirmationFallback />}>
        <OrderConfirmationContent />
      </Suspense>
    </RequireAuth>
  );
}
