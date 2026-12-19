'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Receipt,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { RequireAuth } from '@/features/auth/components/auth-guard';
import { GameThumbnail } from '@/features/catalog/components/game-thumbnail';
import { useGameDetailQuery } from '@/features/catalog/hooks/use-catalog';
import { formatRupiah } from '@/features/catalog/utils/format-currency';
import { OrderCountdown } from '@/features/orders/components/order-countdown';
import { OrderStatusBreakdown } from '@/features/orders/components/order-status-breakdown';
import { useOrderDetailWithPolling } from '@/features/orders/hooks/use-orders';
import { buildOrderDetailUrl } from '@/features/orders/utils/checkout-navigation';
import { getOrderStatusMeta } from '@/features/orders/utils/order-display';
import {
  getOrderPaymentEligibility,
  isOrderCountdownEligible,
} from '@/features/orders/utils/order-expiration';
import { useCreatePaymentMutation } from '@/features/payments/hooks/use-payments';
import {
  getMidtransClientKey,
  loadMidtransSnapScript,
} from '@/features/payments/lib/midtrans-snap';
import {
  getNonPayableOrderCopy,
  resolvePostCallbackFeedback,
  type PaymentFeedback,
  type SnapCallbackSource,
} from '@/features/payments/utils/payment-flow';
import { getApiErrorMessage, isApiError } from '@/lib/axios';
import { getSafeRedirectPath } from '@/lib/form-errors';
import { queryKeys } from '@/lib/query-keys';
import { parsePositiveIntParam } from '@/lib/utils';

type PaymentFlowStatus = 'idle' | 'loading_snap' | 'creating_payment' | 'snap_open';

function PaymentPageContent() {
  const params = useParams<{ orderId?: string | string[] }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const orderId = parsePositiveIntParam(params?.orderId);
  const gameSlug = searchParams.get('game')?.trim() ?? '';
  const midtransClientKey = getMidtransClientKey();

  const {
    data: order,
    isLoading,
    isError,
    error,
    isFetching,
    isPollingActive,
    isPollingTimedOut,
    restartPolling,
    manualRefresh,
  } = useOrderDetailWithPolling(orderId, {
    includePendingPayment: true,
  });

  const effectiveGameSlug = gameSlug || (order?.game_slug?.trim() ?? '');
  const { data: game } = useGameDetailQuery(effectiveGameSlug);

  const createPaymentMutation = useCreatePaymentMutation();
  const isPayingRef = useRef(false);
  const isMountedRef = useRef(true);

  const [flowStatus, setFlowStatus] = useState<PaymentFlowStatus>('idle');
  const [feedback, setFeedback] = useState<PaymentFeedback | null>(null);
  const [lastMidtransOrderId, setLastMidtransOrderId] = useState<string | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  if (orderId === null) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <StatePanel
          tone="error"
          headingAs="h1"
          icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
          title="ID Pesanan Tidak Valid"
          description="Nomor referensi pesanan tidak valid. Silakan pilih pesanan dari daftar pesanan Anda."
          action={
            <Link
              href="/orders"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-5 text-sm font-semibold text-white shadow-glow-primary"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Daftar Pesanan</span>
            </Link>
          }
        />
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Card className="mx-auto max-w-2xl">
          <CardContent className="space-y-6">
            <Skeleton className="h-6 w-44" />
            <Skeleton className="h-8 w-64" />
            <div className="space-y-3 border-t border-border pt-6">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-3/4" />
            </div>
            <Skeleton className="h-11 w-full rounded-xl" />
          </CardContent>
        </Card>
      </main>
    );
  }

  if (isError || !order) {
    const isForbidden = isApiError(error) && error.status === 403;
    const isNotFound = isApiError(error) && error.status === 404;

    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <StatePanel
          tone="error"
          role="alert"
          headingAs="h1"
          icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
          title={
            isForbidden
              ? 'Akses Pembayaran Ditolak'
              : isNotFound
                ? 'Pesanan Tidak Ditemukan'
                : 'Gagal Memuat Data Pembayaran'
          }
          description={
            isForbidden
              ? 'Anda tidak memiliki izin untuk mengakses pembayaran pesanan ini.'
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
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-strong bg-surface-elevated px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-subtle"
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

  const orderDetailHref = buildOrderDetailUrl(order.id, effectiveGameSlug);

  const syncOrderAfterCallback = async (source: SnapCallbackSource) => {
    if (!isMountedRef.current) {
      return;
    }

    isPayingRef.current = false;
    setFlowStatus('idle');
    setFeedback(resolvePostCallbackFeedback(source, order));

    await queryClient.invalidateQueries({
      queryKey: queryKeys.private.ordersListRoot(),
    });

    const shouldKeepPendingPolling =
      source === 'success' || source === 'pending' || source === 'close';

    const refreshed = await manualRefresh(shouldKeepPendingPolling);
    if (!isMountedRef.current) {
      return;
    }

    setFeedback(resolvePostCallbackFeedback(source, refreshed.data));
  };

  const handleResetSnapOpen = () => {
    isPayingRef.current = false;
    setFlowStatus('idle');
    setFeedback({
      source: 'snap_reset',
      variant: 'info',
      title: 'Status Jendela Pembayaran Direset',
      message:
        'Jika popup Midtrans Sandbox gagal terbuka atau terblokir browser, periksa status terbaru pesanan dari server sebelum menekan Bayar Sekarang kembali.',
      showOrderDetailLink: true,
      showOrdersLink: true,
    });
    void manualRefresh(true);
  };

  const handlePaymentApiError = (err: unknown) => {
    if (!isApiError(err)) {
      setFeedback({
        source: 'api_error',
        variant: 'error',
        title: 'Gagal Memulai Pembayaran',
        message:
          err instanceof Error && err.message
            ? err.message
            : 'Terjadi kesalahan saat memulai sesi pembayaran. Silakan coba lagi.',
        showOrderDetailLink: true,
        showOrdersLink: true,
      });
      return;
    }

    if (err.status === 401 || err.code === 'UNAUTHORIZED') {
      const queryString = searchParams.toString();
      const currentPath = queryString ? `${pathname}?${queryString}` : pathname;
      const safeNext = getSafeRedirectPath(currentPath, '/orders');
      const loginTarget =
        safeNext !== '/'
          ? `/login?redirect=${encodeURIComponent(safeNext)}`
          : '/login';

      setFeedback({
        source: 'api_error',
        variant: 'warning',
        title: 'Sesi Berakhir',
        message: 'Sesi Anda telah berakhir. Mengarahkan ke halaman masuk...',
      });
      router.replace(loginTarget);
      return;
    }

    if (err.status === 403 || err.code === 'FORBIDDEN') {
      setFeedback({
        source: 'api_error',
        variant: 'error',
        title: 'Akses Ditolak',
        message:
          err.message || 'Anda tidak memiliki izin untuk membayar pesanan ini.',
      });
      return;
    }

    if (err.status === 404 || err.code === 'NOT_FOUND') {
      setFeedback({
        source: 'api_error',
        variant: 'error',
        title: 'Pesanan Tidak Ditemukan',
        message:
          'Pesanan tidak ditemukan atau tidak tersedia untuk dibayar.',
        showOrdersLink: true,
      });
      return;
    }

    if (err.status === 409 || err.code === 'CONFLICT') {
      setFeedback({
        source: 'api_error',
        variant: 'warning',
        title: 'Pembayaran Sebelumnya Sedang Diproses',
        message: `${err.message} Jangan membuat pembayaran baru secara berulang; periksa status pesanan Anda terlebih dahulu.`,
        showOrderDetailLink: true,
        showOrdersLink: true,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.private.orderDetail(order.id),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.private.ordersListRoot(),
      });
      void manualRefresh(true);
      return;
    }

    if (err.status === 422 || err.code === 'VALIDATION_ERROR') {
      const validationMessage =
        err.errors?.order_id?.[0] ??
        err.message ??
        'Pesanan tidak dapat dibayar saat ini.';
      setFeedback({
        source: 'api_error',
        variant: 'error',
        title: 'Pesanan Tidak Dapat Dibayar',
        message: validationMessage,
        showOrderDetailLink: true,
        showOrdersLink: true,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.private.orderDetail(order.id),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.private.ordersListRoot(),
      });
      void manualRefresh(false);
      return;
    }

    if (err.status === 429 || err.code === 'RATE_LIMITED') {
      const waitHint = err.retryAfterSeconds
        ? ` Silakan tunggu sekitar ${err.retryAfterSeconds} detik sebelum mencoba lagi.`
        : '';
      setFeedback({
        source: 'api_error',
        variant: 'error',
        title: 'Terlalu Banyak Permintaan',
        message: `${err.message}${waitHint}`,
      });
      return;
    }

    if (err.status === 502) {
      setFeedback({
        source: 'api_error',
        variant: 'warning',
        title: 'Hasil Permintaan Pembayaran Belum Dapat Dipastikan',
        message:
          'Gateway pembayaran mengalami gangguan komunikasi (HTTP 502), sehingga status pembuatan transaksi belum dapat dipastikan. Jangan langsung mengulang pembayaran sebelum memeriksa daftar pesanan Anda.',
        showOrderDetailLink: true,
        showOrdersLink: true,
      });
      return;
    }

    if (err.code === 'TIMEOUT' || err.code === 'NETWORK_ERROR') {
      setFeedback({
        source: 'api_error',
        variant: 'warning',
        title: 'Hasil Permintaan Pembayaran Belum Diketahui',
        message:
          'Koneksi terputus atau waktu permintaan habis saat menghubungi server. Jangan menyatakan pembayaran gagal atau berhasil sebelum memeriksa status pesanan Anda.',
        showOrderDetailLink: true,
        showOrdersLink: true,
      });
      return;
    }

    setFeedback({
      source: 'api_error',
      variant: 'error',
      title: 'Gangguan Server Pembayaran',
      message: err.message,
      showOrderDetailLink: true,
      showOrdersLink: true,
    });
  };

  const handlePayClick = async () => {
    if (
      isPayingRef.current ||
      createPaymentMutation.isPending ||
      flowStatus !== 'idle' ||
      order.status !== 'pending' ||
      !midtransClientKey
    ) {
      return;
    }

    isPayingRef.current = true;
    setFeedback(null);

    try {
      setFlowStatus('loading_snap');
      const snap = await loadMidtransSnapScript(midtransClientKey);

      if (!isMountedRef.current) {
        return;
      }

      setFlowStatus('creating_payment');
      const response = await createPaymentMutation.mutateAsync(order.id);

      if (!isMountedRef.current) {
        return;
      }

      const snapToken = response.data.snap_token?.trim();
      if (!snapToken) {
        throw new Error('Token pembayaran dari server tidak valid.');
      }

      if (typeof snap?.pay !== 'function') {
        throw new Error('Komponen pembayaran Midtrans Snap belum siap.');
      }

      setLastMidtransOrderId(response.data.payment.midtrans_order_id);
      restartPolling(true);
      setFlowStatus('snap_open');

      snap.pay(snapToken, {
        onSuccess: () => {
          void syncOrderAfterCallback('success');
        },
        onPending: () => {
          void syncOrderAfterCallback('pending');
        },
        onError: () => {
          void syncOrderAfterCallback('error');
        },
        onClose: () => {
          void syncOrderAfterCallback('close');
        },
      });
    } catch (err: unknown) {
      if (!isMountedRef.current) {
        return;
      }
      isPayingRef.current = false;
      setFlowStatus('idle');
      handlePaymentApiError(err);
    }
  };

  const statusMeta = getOrderStatusMeta(order.status);
  const showCountdown = isOrderCountdownEligible(order) && Boolean(order.expires_at);
  const { clientClockSuspectsExpired } = getOrderPaymentEligibility(order);
  const nonPayableCopy = getNonPayableOrderCopy(order);
  const isPayable = !nonPayableCopy;
  const isActionBusy =
    flowStatus !== 'idle' || createPaymentMutation.isPending;

  const buttonLabel =
    flowStatus === 'loading_snap'
      ? 'Menyiapkan Midtrans Snap...'
      : flowStatus === 'creating_payment'
        ? 'Membuat Sesi Pembayaran...'
        : flowStatus === 'snap_open'
          ? 'Jendela Pembayaran Terbuka...'
          : 'Bayar Sekarang';

  const showMobileStickyPayCta = isPayable && flowStatus !== 'snap_open';

  return (
    <main
      className={`mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 ${
        showMobileStickyPayCta ? 'pb-28 md:pb-10' : ''
      }`}
    >
      <nav
        aria-label="Navigasi pembayaran"
        className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-6"
      >
        <Link
          href={orderDetailHref}
          className="inline-flex items-center gap-1.5 rounded text-xs font-medium text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Detail Pesanan</span>
        </Link>
        <Link
          href="/orders"
          className="rounded text-xs font-medium text-muted-foreground transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-sm"
        >
          Daftar Pesanan
        </Link>
      </nav>

      <div className="mx-auto max-w-2xl space-y-6">
        <PageHeader
          eyebrow="Pembayaran Sandbox"
          title="Selesaikan Pembayaran Pesanan"
          description="Pembayaran diproses melalui Midtrans Sandbox dan status pembayaran maupun top-up selalu diverifikasi dari server."
        />

        <Card>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                  <Receipt className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Nomor Order</p>
                  <p className="font-mono text-sm font-bold text-foreground">
                    {order.order_number}
                  </p>
                </div>
              </div>

              <Badge variant={statusMeta.badgeVariant}>
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{statusMeta.label}</span>
              </Badge>
            </div>

            <OrderStatusBreakdown order={order} />

            {showCountdown && order.expires_at && (
              <OrderCountdown
                expiresAt={order.expires_at}
                onExpire={() => manualRefresh(false)}
              />
            )}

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

            <dl className="space-y-3 border-b border-border pb-5 text-sm">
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

              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 text-muted-foreground">Akun Tujuan</dt>
                <dd className="min-w-0 break-all text-right font-medium text-slate-200">
                  {order.game_account_id}
                  {order.game_server_id ? ` (${order.game_server_id})` : ''}
                </dd>
              </div>

              {lastMidtransOrderId && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="shrink-0 text-muted-foreground">
                    Referensi Midtrans
                  </dt>
                  <dd className="min-w-0 break-all text-right font-mono text-xs text-slate-300">
                    {lastMidtransOrderId}
                  </dd>
                </div>
              )}
            </dl>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Total Pembayaran
              </span>
              <span className="text-xl font-extrabold text-cyan-400">
                {formatRupiah(order.price)}
              </span>
            </div>

            {isPollingActive && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2 rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-2.5 text-xs text-cyan-200"
              >
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-cyan-400" aria-hidden="true" />
                <span>
                  Memantau pembaruan status pembayaran dan top-up dari server secara otomatis...
                </span>
              </div>
            )}

            {isPollingTimedOut && (
              <Alert variant="info" title="Pemantauan Otomatis Dijeda">
                Pembaruan otomatis berhenti setelah 2 menit. Tekan tombol &quot;Periksa Status Terbaru&quot; untuk memeriksa status terkini dari server.
              </Alert>
            )}

            {feedback && (
              <Alert variant={feedback.variant} title={feedback.title}>
                <div className="space-y-2">
                  <p>{feedback.message}</p>
                  <div className="flex flex-wrap items-center gap-4">
                    {feedback.showOrderDetailLink && (
                      <Link
                        href={orderDetailHref}
                        className="inline-flex items-center gap-1 rounded font-semibold text-white underline underline-offset-4 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                      >
                        <span>Lihat Detail Pesanan</span>
                      </Link>
                    )}
                    {feedback.showOrdersLink && (
                      <Link
                        href="/orders"
                        className="inline-flex items-center gap-1 rounded font-semibold text-white underline underline-offset-4 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                      >
                        <span>Periksa Daftar Pesanan (/orders)</span>
                      </Link>
                    )}
                  </div>
                </div>
              </Alert>
            )}

            {!isPayable && nonPayableCopy ? (
              <div className="space-y-4">
                <Alert
                  variant={nonPayableCopy.variant}
                  title={nonPayableCopy.title}
                  icon={
                    order.status === 'success' &&
                    order.payment_status !== 'refunded' ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : undefined
                  }
                >
                  {nonPayableCopy.description}
                </Alert>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    href={orderDetailHref}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    <Receipt className="h-4 w-4" aria-hidden="true" />
                    <span>Lihat Detail Pesanan</span>
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      void manualRefresh(false);
                    }}
                    disabled={isFetching}
                    aria-busy={isFetching}
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isFetching ? 'Memeriksa...' : 'Periksa Status Terbaru'}</span>
                  </Button>
                  <Link
                    href="/orders"
                    className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-border-strong bg-surface-elevated px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    <span>Daftar Pesanan</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {clientClockSuspectsExpired && (
                  <Alert
                    variant="warning"
                    title="Perkiraan Batas Waktu Lokal Tercapai"
                  >
                    Jam perangkat Anda menunjukkan batas waktu pembayaran telah lewat, namun status di server masih menunggu. Server akan memverifikasi kelayakan pesanan secara resmi saat Anda menekan Bayar Sekarang.
                  </Alert>
                )}

                {!midtransClientKey && (
                  <Alert
                    variant="warning"
                    title="Konfigurasi Midtrans Sandbox Belum Tersedia"
                  >
                    Client Key Midtrans Sandbox belum dikonfigurasi pada environment frontend. Hubungi administrator sebelum melakukan pembayaran.
                  </Alert>
                )}

                {flowStatus === 'snap_open' && (
                  <Alert variant="info" title="Jendela Pembayaran Midtrans Aktif">
                    <div className="space-y-2.5">
                      <p>
                        Selesaikan transaksi Anda pada popup Midtrans Sandbox yang terbuka. Jika popup tidak tampil atau terblokir browser, Anda dapat mereset status ini secara aman.
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleResetSnapOpen}
                      >
                        Reset Status Popup &amp; Cek Server
                      </Button>
                    </div>
                  </Alert>
                )}

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    type="button"
                    size="lg"
                    onClick={handlePayClick}
                    disabled={!midtransClientKey || isActionBusy}
                    aria-busy={isActionBusy}
                    className={
                      showMobileStickyPayCta
                        ? 'hidden flex-1 md:inline-flex'
                        : 'flex-1'
                    }
                  >
                    {isActionBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <CreditCard className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{buttonLabel}</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      void manualRefresh(true);
                    }}
                    disabled={isFetching || flowStatus === 'creating_payment'}
                    aria-busy={isFetching}
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>
                      {isFetching ? 'Memeriksa...' : 'Periksa Status Terbaru'}
                    </span>
                  </Button>
                </div>

                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>
                    Mode Midtrans Sandbox. Callback browser hanya indikator awal; status pembayaran dan pengiriman top-up selalu menunggu verifikasi resmi dari backend.
                  </span>
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {showMobileStickyPayCta && (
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
            <Button
              type="button"
              size="default"
              onClick={handlePayClick}
              disabled={!midtransClientKey || isActionBusy}
              aria-busy={isActionBusy}
              className="shrink-0"
            >
              {isActionBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <CreditCard className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{buttonLabel}</span>
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}

function PaymentPageFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-indigo-400" aria-hidden="true" />
    </div>
  );
}

export default function PaymentPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<PaymentPageFallback />}>
        <PaymentPageContent />
      </Suspense>
    </RequireAuth>
  );
}
