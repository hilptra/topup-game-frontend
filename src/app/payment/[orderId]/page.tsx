'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';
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
import { AppShell } from '@/components/layout/app-shell';
import { Alert, type AlertVariant } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { RequireAuth } from '@/features/auth/components/auth-guard';
import { formatRupiah } from '@/features/catalog/utils/format-currency';
import { useOrderDetailQuery } from '@/features/orders/hooks/use-orders';
import { getOrderStatusMeta } from '@/features/orders/utils/order-display';
import { useCreatePaymentMutation } from '@/features/payments/hooks/use-payments';
import {
  getMidtransClientKey,
  loadMidtransSnapScript,
} from '@/features/payments/lib/midtrans-snap';
import { getApiErrorMessage, isApiError } from '@/lib/axios';
import { getSafeRedirectPath } from '@/lib/form-errors';
import type { OrderStatus } from '@/types';

const POSITIVE_INT_REGEX = /^[1-9]\d*$/;

function parsePositiveOrderId(rawOrderId: string | string[] | undefined): number | null {
  if (typeof rawOrderId !== 'string') {
    if (Array.isArray(rawOrderId) && rawOrderId.length === 1) {
      return parsePositiveOrderId(rawOrderId[0]);
    }
    return null;
  }

  const trimmed = rawOrderId.trim();
  if (!POSITIVE_INT_REGEX.test(trimmed)) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

type PaymentFlowStatus = 'idle' | 'loading_snap' | 'creating_payment' | 'snap_open';

interface PaymentFeedback {
  source: 'success' | 'pending' | 'error' | 'close' | 'api_error';
  variant: AlertVariant;
  title: string;
  message: string;
  showOrdersLink?: boolean;
}

interface NonPayableMeta {
  variant: AlertVariant;
  title: string;
  description: string;
}

type NonPayableOrderStatus = Exclude<OrderStatus, 'pending'>;

function isNonPayableStatus(
  status: OrderStatus
): status is NonPayableOrderStatus {
  return status !== 'pending';
}

const NON_PAYABLE_STATUS_COPY: Record<NonPayableOrderStatus, NonPayableMeta> = {
  paid: {
    variant: 'info',
    title: 'Pembayaran Sudah Diterima',
    description:
      'Pesanan ini sudah berstatus dibayar dan tidak memerlukan pembayaran baru.',
  },
  processing: {
    variant: 'info',
    title: 'Pesanan Sedang Diproses',
    description:
      'Pembayaran sudah diterima dan item top-up sedang diproses oleh sistem.',
  },
  success: {
    variant: 'success',
    title: 'Pesanan Telah Selesai',
    description:
      'Transaksi top-up untuk pesanan ini telah berhasil diselesaikan.',
  },
  failed: {
    variant: 'error',
    title: 'Pesanan Berstatus Gagal',
    description:
      'Pesanan ini saat ini berstatus gagal. Periksa detail atau daftar pesanan Anda sebelum mengambil tindakan lebih lanjut.',
  },
  expired: {
    variant: 'warning',
    title: 'Pesanan Telah Kedaluwarsa',
    description:
      'Batas waktu pesanan ini telah berakhir. Silakan periksa detail pesanan atau buat pesanan baru dari katalog.',
  },
};

function PaymentPageContent() {
  const params = useParams<{ orderId?: string | string[] }>();
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const orderId = parsePositiveOrderId(params?.orderId);
  const midtransClientKey = getMidtransClientKey();

  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useOrderDetailQuery(orderId);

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
                    void refetch();
                  }}
                  disabled={isFetching}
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

  const syncOrderAfterCallback = async (nextFeedback: PaymentFeedback) => {
    if (!isMountedRef.current) {
      return;
    }

    isPayingRef.current = false;
    setFlowStatus('idle');
    setFeedback(nextFeedback);

    await queryClient.invalidateQueries({
      queryKey: ['orders', 'list'],
    });

    const refreshed = await refetch();
    if (!isMountedRef.current) {
      return;
    }

    if (
      nextFeedback.source === 'success' &&
      refreshed.data?.status === 'pending'
    ) {
      setFeedback({
        source: 'success',
        variant: 'info',
        title: 'Menunggu Konfirmasi Pembayaran Server',
        message:
          'Pembayaran telah disubmit di Midtrans, namun status pesanan di server masih menunggu konfirmasi webhook (pending). Gunakan tombol "Periksa Status Terbaru" atau cek halaman Daftar Pesanan.',
        showOrdersLink: true,
      });
    }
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
        showOrdersLink: true,
      });
      return;
    }

    if (err.status === 401 || err.code === 'UNAUTHORIZED') {
      const safeNext = getSafeRedirectPath(pathname, '/orders');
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
        showOrdersLink: true,
      });
      void refetch();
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
        showOrdersLink: true,
      });
      void refetch();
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
        showOrdersLink: true,
      });
      return;
    }

    setFeedback({
      source: 'api_error',
      variant: 'error',
      title: 'Gangguan Server Pembayaran',
      message: err.message,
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

      setLastMidtransOrderId(response.data.payment.midtrans_order_id);
      setFlowStatus('snap_open');

      snap.pay(snapToken, {
        onSuccess: () => {
          void syncOrderAfterCallback({
            source: 'success',
            variant: 'info',
            title: 'Pembayaran Disubmit — Memeriksa Status Server',
            message:
              'Jendela Midtrans melaporkan transaksi disubmit. Sedang memeriksa status resmi pesanan dari server...',
            showOrdersLink: true,
          });
        },
        onPending: () => {
          void syncOrderAfterCallback({
            source: 'pending',
            variant: 'warning',
            title: 'Pembayaran Menunggu Penyelesaian',
            message:
              'Pembayaran Anda berstatus pending di Midtrans. Selesaikan pembayaran sesuai instruksi, lalu periksa status terbaru pesanan Anda.',
            showOrdersLink: true,
          });
        },
        onError: () => {
          void syncOrderAfterCallback({
            source: 'error',
            variant: 'error',
            title: 'Kendala Pembayaran di Midtrans',
            message:
              'Terjadi kendala saat memproses pembayaran di Midtrans. Kami telah memperbarui status pesanan dari server.',
            showOrdersLink: true,
          });
        },
        onClose: () => {
          void syncOrderAfterCallback({
            source: 'close',
            variant: 'warning',
            title: 'Jendela Pembayaran Ditutup',
            message:
              'Jendela pembayaran ditutup sebelum konfirmasi selesai. Pembayaran belum dianggap gagal; silakan periksa status pesanan terbaru dari server.',
            showOrdersLink: true,
          });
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
  const nonPayableCopy = isNonPayableStatus(order.status)
    ? NON_PAYABLE_STATUS_COPY[order.status]
    : null;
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

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <nav
        aria-label="Navigasi pembayaran"
        className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-6"
      >
        <Link
          href={`/orders/${encodeURIComponent(String(order.id))}`}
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
          description="Pembayaran diproses melalui Midtrans Sandbox dan status akhir selalu diverifikasi dari server."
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
                <span>
                  {statusMeta.label} ({order.status})
                </span>
              </Badge>
            </div>

            <dl className="space-y-3 border-b border-border pb-5 text-sm">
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

            {!isPayable && nonPayableCopy ? (
              <div className="space-y-4">
                <Alert
                  variant={nonPayableCopy.variant}
                  title={nonPayableCopy.title}
                  icon={
                    order.status === 'success' ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : undefined
                  }
                >
                  {nonPayableCopy.description}
                </Alert>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    href={`/orders/${encodeURIComponent(String(order.id))}`}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    <Receipt className="h-4 w-4" aria-hidden="true" />
                    <span>Lihat Detail Pesanan</span>
                  </Link>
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
                    Selesaikan transaksi Anda pada popup Midtrans Sandbox yang terbuka. Status akhir akan diperbarui setelah konfirmasi server.
                  </Alert>
                )}

                {feedback && (
                  <Alert variant={feedback.variant} title={feedback.title}>
                    <div className="space-y-2">
                      <p>{feedback.message}</p>
                      {feedback.showOrdersLink && (
                        <Link
                          href="/orders"
                          className="inline-flex items-center gap-1 font-semibold text-white underline underline-offset-4 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
                        >
                          <span>Periksa Daftar Pesanan (/orders)</span>
                        </Link>
                      )}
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
                    className="flex-1"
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
                      void refetch();
                    }}
                    disabled={isFetching || flowStatus === 'creating_payment'}
                    aria-busy={isFetching}
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>Periksa Status Terbaru</span>
                  </Button>
                </div>

                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>
                    Mode Midtrans Sandbox. Callback browser hanya indikator awal; status lunas tetap menunggu konfirmasi resmi dari backend.
                  </span>
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

export default function PaymentPage() {
  return (
    <RequireAuth>
      <AppShell>
        <PaymentPageContent />
      </AppShell>
    </RequireAuth>
  );
}
