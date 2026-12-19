import type { BadgeProps } from '@/components/ui/badge';
import type { Order, OrderStatus, PaymentStatus, TopUpStatus } from '@/types';

type BadgeVariant = NonNullable<BadgeProps['variant']>;

export interface OrderStatusMeta {
  label: string;
  badgeVariant: BadgeVariant;
}

export interface OrderSubsystemStatusMeta {
  label: string;
  description: string;
  badgeVariant: BadgeVariant;
}

export interface OrderFailureNotice {
  variant: 'error' | 'warning' | 'info';
  title: string;
  message: string;
}

export type OrderStatusSnapshot = Pick<
  Order,
  'status' | 'payment_status' | 'top_up_status'
> &
  Partial<Pick<Order, 'is_simulated' | 'game_slug' | 'product_name' | 'late_settlement_detected'>>;

export const SIMULATION_DEMO_BADGE_LABEL = 'Simulasi Demo';

export const SIMULATION_DEMO_NOTICE =
  'Transaksi top-up ini diproses dalam mode simulasi demo. Tidak ada pengiriman produk atau kode voucher melalui provider eksternal.';

export function isSimulatedTopUp(
  item?: { is_simulated?: boolean } | null
): boolean {
  return item?.is_simulated === true;
}

export type TimelineStepState =
  | 'completed'
  | 'current'
  | 'warning'
  | 'failed'
  | 'waiting';

export interface TimelineStep {
  key: string;
  label: string;
  state: TimelineStepState;
  statusText: string;
}

const UNSAFE_FAILURE_MESSAGE_PATTERN =
  /(sqlstate|queryexception|pdoexception|stack trace|fatal error|bearer\s+[a-z0-9._|-]+|[a-z]:\\|\/var\/www\/|\/home\/)/i;

function sanitizeSafeOrderMessage(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') {
    return null;
  }

  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 320 || UNSAFE_FAILURE_MESSAGE_PATTERN.test(trimmed)) {
    return null;
  }

  return trimmed;
}

export function isPaymentConfirmedPaid(
  order: Pick<Order, 'status' | 'payment_status'>
): boolean {
  if (order.payment_status !== null) {
    return order.payment_status === 'paid';
  }

  return (
    order.status === 'paid' ||
    order.status === 'processing' ||
    order.status === 'success'
  );
}

export function isRefundedAfterSuccess(
  order: Pick<Order, 'status' | 'payment_status'>
): boolean {
  return order.status === 'success' && order.payment_status === 'refunded';
}

export function isLateSettlementRequiresReview(
  order: OrderStatusSnapshot
): boolean {
  if (
    order.top_up_status === 'success' ||
    order.top_up_status === 'failed' ||
    order.top_up_status === 'in_flight' ||
    order.top_up_status === 'reconciling'
  ) {
    return false;
  }

  if (order.late_settlement_detected === true) {
    return true;
  }

  return (
    (order.status === 'expired' || order.status === 'cancelled') &&
    order.payment_status === 'paid'
  );
}

export const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  pending: {
    label: 'Menunggu Pembayaran',
    badgeVariant: 'warning',
  },
  paid: {
    label: 'Pembayaran Diterima',
    badgeVariant: 'cyan',
  },
  processing: {
    label: 'Top-Up Diproses',
    badgeVariant: 'primary',
  },
  success: {
    label: 'Top-Up Selesai',
    badgeVariant: 'success',
  },
  failed: {
    label: 'Gagal',
    badgeVariant: 'error',
  },
  expired: {
    label: 'Dibatalkan (Kedaluwarsa)',
    badgeVariant: 'neutral',
  },
  cancelled: {
    label: 'Dibatalkan',
    badgeVariant: 'neutral',
  },
};

export function getOrderStatusMeta(status: OrderStatus): OrderStatusMeta {
  if (Object.hasOwn(ORDER_STATUS_META, status)) {
    return ORDER_STATUS_META[status];
  }

  return {
    label: 'Status Dalam Peninjauan',
    badgeVariant: 'neutral',
  };
}

const PAYMENT_STATUS_META: Record<PaymentStatus, OrderSubsystemStatusMeta> = {
  pending: {
    label: 'Menunggu Pembayaran',
    description: 'Menunggu penyelesaian pembayaran melalui Midtrans Sandbox.',
    badgeVariant: 'warning',
  },
  paid: {
    label: 'Lunas',
    description: 'Pembayaran telah dikonfirmasi diterima oleh server.',
    badgeVariant: 'success',
  },
  challenged: {
    label: 'Menunggu Verifikasi',
    description: 'Transaksi sedang ditinjau oleh sistem keamanan Midtrans.',
    badgeVariant: 'warning',
  },
  failed: {
    label: 'Pembayaran Gagal',
    description: 'Pembayaran gagal atau ditolak oleh penyedia pembayaran.',
    badgeVariant: 'error',
  },
  cancelled: {
    label: 'Dibatalkan',
    description: 'Pembayaran dibatalkan sebelum diselesaikan.',
    badgeVariant: 'neutral',
  },
  expired: {
    label: 'Kedaluwarsa',
    description: 'Batas waktu sesi pembayaran telah berakhir.',
    badgeVariant: 'neutral',
  },
  refunded: {
    label: 'Dana Dikembalikan',
    description: 'Dana transaksi ini telah berstatus refund.',
    badgeVariant: 'cyan',
  },
};

const TOP_UP_STATUS_META: Record<TopUpStatus, OrderSubsystemStatusMeta> = {
  pending: {
    label: 'Menunggu Antrean',
    description: 'Pembayaran diterima dan pengiriman item menunggu antrean proses.',
    badgeVariant: 'cyan',
  },
  in_flight: {
    label: 'Mengirim Item',
    description: 'Permintaan top-up sedang dikirim ke layanan provider.',
    badgeVariant: 'primary',
  },
  reconciling: {
    label: 'Memverifikasi Provider',
    description: 'Sistem sedang memverifikasi hasil pengiriman dari provider.',
    badgeVariant: 'primary',
  },
  success: {
    label: 'Top-Up Berhasil',
    description: 'Item top-up telah berhasil dikirim ke akun game tujuan.',
    badgeVariant: 'success',
  },
  failed: {
    label: 'Top-Up Gagal',
    description: 'Pengiriman item top-up ke akun game gagal diproses.',
    badgeVariant: 'error',
  },
};

export function getPaymentStatusMeta(
  order:
    | (Pick<Order, 'status' | 'payment_status' | 'top_up_status'> &
        Partial<Pick<Order, 'late_settlement_detected'>>)
    | (Pick<Order, 'status' | 'payment_status'> &
        Partial<Pick<Order, 'late_settlement_detected'>>)
): OrderSubsystemStatusMeta {
  if (isRefundedAfterSuccess(order)) {
    return {
      label: 'Dana Dikembalikan',
      description:
        'Dana pembayaran berstatus refund setelah item top-up berhasil dikirim. Transaksi ini memerlukan peninjauan tim dukungan.',
      badgeVariant: 'warning',
    };
  }

  const topUpStatus = 'top_up_status' in order ? order.top_up_status : null;
  if (
    isLateSettlementRequiresReview({
      status: order.status,
      payment_status: order.payment_status,
      top_up_status: topUpStatus,
      late_settlement_detected: order.late_settlement_detected,
    })
  ) {
    if (order.payment_status !== 'paid') {
      return {
        label: 'Dilaporkan Diterima (Perlu Tinjauan)',
        description:
          order.status === 'cancelled'
            ? 'Penyedia pembayaran melaporkan pembayaran diterima setelah pesanan dibatalkan. Status lokal tetap dibatalkan dan memerlukan peninjauan manual.'
            : order.status === 'expired'
              ? 'Penyedia pembayaran melaporkan pembayaran diterima setelah batas waktu pesanan berakhir. Status lokal tetap kedaluwarsa dan memerlukan peninjauan manual.'
              : order.status === 'failed'
                ? 'Penyedia pembayaran melaporkan pembayaran diterima setelah percobaan pembayaran dinyatakan gagal. Status lokal tetap gagal dan memerlukan peninjauan manual.'
                : 'Penyedia pembayaran melaporkan pembayaran diterima pada percobaan pembayaran sebelumnya. Status pesanan memerlukan peninjauan manual.',
        badgeVariant: 'warning',
      };
    }

    return {
      label: 'Lunas',
      description:
        order.status === 'cancelled'
          ? 'Pembayaran telah dikonfirmasi diterima setelah pesanan dibatalkan dan memerlukan rekonsiliasi manual.'
          : order.status === 'expired'
            ? 'Pembayaran telah dikonfirmasi diterima setelah batas waktu pesanan berakhir dan memerlukan rekonsiliasi manual.'
            : order.status === 'failed'
              ? 'Pembayaran telah dikonfirmasi diterima pada pesanan berstatus gagal dan memerlukan rekonsiliasi manual.'
              : 'Pembayaran telah dikonfirmasi diterima dan memerlukan rekonsiliasi manual.',
      badgeVariant: 'success',
    };
  }

  if (order.payment_status) {
    if (Object.hasOwn(PAYMENT_STATUS_META, order.payment_status)) {
      return PAYMENT_STATUS_META[order.payment_status];
    }

    return {
      label: 'Status Pembayaran Diperiksa',
      description: 'Status pembayaran sedang diperiksa oleh sistem.',
      badgeVariant: 'neutral',
    };
  }

  if (order.status === 'paid' || order.status === 'processing' || order.status === 'success') {
    return PAYMENT_STATUS_META.paid;
  }

  if (order.status === 'expired') {
    return PAYMENT_STATUS_META.expired;
  }

  if (order.status === 'cancelled') {
    return PAYMENT_STATUS_META.cancelled;
  }

  if (order.status === 'failed') {
    return {
      label: 'Belum Dibayar / Gagal',
      description: 'Transaksi tidak diselesaikan sebelum berakhir.',
      badgeVariant: 'error',
    };
  }

  return {
    label: 'Belum Dibayar',
    description: 'Klik lanjutkan pembayaran untuk membuat sesi Midtrans Sandbox.',
    badgeVariant: 'warning',
  };
}

const SIMULATED_TOP_UP_DESCRIPTIONS: Record<TopUpStatus, string> = {
  pending:
    'Pembayaran diterima dan simulasi top-up demo menunggu antrean proses. Tidak ada pengiriman produk melalui provider eksternal.',
  in_flight:
    'Permintaan simulasi top-up demo sedang diproses tanpa pengiriman ke provider eksternal.',
  reconciling:
    'Sistem sedang memverifikasi status simulasi top-up demo. Tidak ada pengiriman produk melalui provider eksternal.',
  success:
    'Simulasi top-up demo berhasil diproses. Tidak ada pengiriman produk atau kode voucher melalui provider eksternal.',
  failed:
    'Simulasi top-up demo gagal sesuai mode demo. Tidak ada pengiriman produk melalui provider eksternal.',
};

function applySimulationTopUpCopy(
  meta: OrderSubsystemStatusMeta,
  statusKey: TopUpStatus,
  order: OrderStatusSnapshot
): OrderSubsystemStatusMeta {
  if (isSimulatedTopUp(order)) {
    return {
      ...meta,
      description: SIMULATED_TOP_UP_DESCRIPTIONS[statusKey],
    };
  }

  const isSteamWallet =
    order.game_slug === 'steam-wallet' ||
    order.product_name?.toLowerCase().includes('steam wallet') === true;

  if (statusKey === 'success' && isSteamWallet) {
    return {
      ...meta,
      description: 'Transaksi Steam Wallet tercatat selesai pada sistem.',
    };
  }

  return meta;
}

export function getTopUpStatusMeta(
  order: OrderStatusSnapshot
): OrderSubsystemStatusMeta {
  if (order.top_up_status) {
    if (Object.hasOwn(TOP_UP_STATUS_META, order.top_up_status)) {
      return applySimulationTopUpCopy(
        TOP_UP_STATUS_META[order.top_up_status],
        order.top_up_status,
        order
      );
    }

    return {
      label: 'Status Top-Up Diperiksa',
      description: 'Status pengiriman top-up sedang diperiksa oleh sistem.',
      badgeVariant: 'neutral',
    };
  }

  if (isLateSettlementRequiresReview(order)) {
    return {
      label: 'Perlu Rekonsiliasi',
      description:
        order.status === 'cancelled'
          ? 'Pembayaran dilaporkan diterima setelah pesanan dibatalkan. Pengiriman top-up belum dijalankan otomatis dan memerlukan pemeriksaan manual.'
          : order.status === 'expired'
            ? 'Pembayaran dilaporkan diterima setelah pesanan kedaluwarsa. Pengiriman top-up belum dijalankan otomatis dan memerlukan pemeriksaan manual.'
            : order.status === 'failed'
              ? 'Pembayaran dilaporkan diterima setelah percobaan pembayaran dinyatakan gagal. Pengiriman top-up belum dijalankan otomatis dan memerlukan pemeriksaan manual.'
              : 'Pembayaran dilaporkan diterima dan memerlukan rekonsiliasi manual sebelum pengiriman top-up diproses.',
      badgeVariant: 'warning',
    };
  }

  if (order.status === 'success') {
    return applySimulationTopUpCopy(TOP_UP_STATUS_META.success, 'success', order);
  }

  if (order.status === 'paid' || order.status === 'processing') {
    return applySimulationTopUpCopy(TOP_UP_STATUS_META.pending, 'pending', order);
  }

  if (isPaidButFulfillmentFailed(order)) {
    return applySimulationTopUpCopy(TOP_UP_STATUS_META.failed, 'failed', order);
  }

  if (order.status === 'failed' || order.status === 'expired' || order.status === 'cancelled') {
    return {
      label: 'Tidak Diproses',
      description:
        order.payment_status === 'refunded'
          ? 'Pengiriman top-up tidak dijalankan karena dana pembayaran telah berstatus refund.'
          : order.status === 'cancelled'
            ? 'Pengiriman top-up tidak dijalankan karena pesanan telah dibatalkan.'
            : 'Pengiriman top-up tidak dijalankan karena pembayaran belum selesai.',
      badgeVariant: 'neutral',
    };
  }

  return {
    label: 'Menunggu Pembayaran',
    description: 'Pengiriman top-up baru dimulai setelah pembayaran lunas.',
    badgeVariant: 'neutral',
  };
}

export function isPaidButFulfillmentFailed(
  order: OrderStatusSnapshot
): boolean {
  return (
    order.payment_status === 'paid' &&
    (order.top_up_status === 'failed' || order.status === 'failed')
  );
}

export function getOrderFailureNotice(
  order: Pick<Order, 'status' | 'payment_status' | 'top_up_status' | 'failure_message'> &
    Partial<Pick<Order, 'late_settlement_detected'>>
): OrderFailureNotice | null {
  if (isRefundedAfterSuccess(order)) {
    return {
      variant: 'warning',
      title: 'Pembayaran Berstatus Refund Setelah Top-Up Berhasil',
      message:
        'Item top-up tercatat sudah berhasil dikirim ke akun game tujuan, namun pembayaran untuk pesanan ini berstatus refund dan memerlukan peninjauan tim dukungan. Silakan hubungi tim dukungan dengan menyertakan nomor pesanan Anda.',
    };
  }

  if (isPaidButFulfillmentFailed(order)) {
    return {
      variant: 'error',
      title: 'Pembayaran Diterima, Pengiriman Top-Up Gagal',
      message:
        sanitizeSafeOrderMessage(order.failure_message) ??
        'Pembayaran Anda telah diterima (lunas), namun pengiriman item top-up ke akun game gagal diproses oleh provider. Jangan melakukan pembayaran ulang; silakan hubungi dukungan dengan menyertakan nomor pesanan Anda.',
    };
  }

  if (isLateSettlementRequiresReview(order)) {
    const isCancelled = order.status === 'cancelled';
    const isExpired = order.status === 'expired';
    const isFailed = order.status === 'failed';

    return {
      variant: 'warning',
      title: isCancelled
        ? 'Pembayaran Diterima Setelah Pesanan Dibatalkan'
        : isExpired
          ? 'Pembayaran Diterima Setelah Pesanan Kedaluwarsa'
          : isFailed
            ? 'Pembayaran Dilaporkan Diterima Pada Pesanan Gagal'
            : 'Pembayaran Dilaporkan Diterima (Perlu Peninjauan)',
      message: isCancelled
        ? 'Penyedia pembayaran melaporkan pembayaran telah diterima setelah pesanan dibatalkan. Pesanan tetap berstatus dibatalkan sambil menunggu peninjauan atau rekonsiliasi manual; pengiriman top-up belum dikonfirmasi dan tidak dijalankan otomatis. Jangan melakukan pembayaran ulang atau membuat pesanan duplikat hingga peninjauan selesai; silakan hubungi tim dukungan dengan menyertakan nomor pesanan Anda.'
        : isExpired
          ? 'Penyedia pembayaran melaporkan pembayaran telah diterima setelah batas waktu pesanan berakhir. Pesanan tetap berstatus kedaluwarsa sambil menunggu peninjauan atau rekonsiliasi manual; pengiriman top-up belum dikonfirmasi dan tidak dijalankan otomatis. Jangan melakukan pembayaran ulang atau membuat pesanan duplikat hingga peninjauan selesai; silakan hubungi tim dukungan dengan menyertakan nomor pesanan Anda.'
          : isFailed
            ? 'Penyedia pembayaran melaporkan pembayaran telah diterima setelah percobaan pembayaran dinyatakan gagal. Pesanan tetap berstatus gagal sambil menunggu peninjauan atau rekonsiliasi manual; pengiriman top-up belum dikonfirmasi dan tidak dijalankan otomatis. Jangan melakukan pembayaran ulang atau membuat pesanan duplikat hingga peninjauan selesai; silakan hubungi tim dukungan dengan menyertakan nomor pesanan Anda.'
            : 'Penyedia pembayaran melaporkan pembayaran telah diterima pada percobaan pembayaran sebelumnya. Pesanan memerlukan peninjauan atau rekonsiliasi manual dan pengiriman top-up belum dikonfirmasi atau dijalankan otomatis. Jangan melakukan pembayaran ulang atau membuat pesanan duplikat hingga peninjauan selesai; silakan hubungi tim dukungan dengan menyertakan nomor pesanan Anda.',
    };
  }

  if (order.status === 'failed') {
    if (order.payment_status === 'refunded') {
      return {
        variant: 'warning',
        title: 'Dana Pembayaran Dikembalikan',
        message:
          sanitizeSafeOrderMessage(order.failure_message) ??
          'Dana pembayaran untuk pesanan ini telah berstatus refund sebelum item top-up diselesaikan.',
      };
    }

    return {
      variant: 'error',
      title: 'Pesanan Gagal',
      message:
        sanitizeSafeOrderMessage(order.failure_message) ??
        'Pembayaran atau pemrosesan pesanan tidak dapat diselesaikan. Silakan buat pesanan baru dari katalog.',
    };
  }

  if (order.status === 'expired') {
    return {
      variant: 'warning',
      title: 'Dibatalkan — Batas Waktu Pembayaran Berakhir',
      message:
        sanitizeSafeOrderMessage(order.failure_message) ??
        'Batas waktu penyelesaian pembayaran telah berakhir sebelum transaksi dibayar. Silakan buat pesanan baru dari katalog.',
    };
  }

  if (order.status === 'cancelled') {
    return {
      variant: 'warning',
      title: 'Pesanan Dibatalkan',
      message:
        sanitizeSafeOrderMessage(order.failure_message) ??
        'Pesanan ini telah dibatalkan sebelum pembayaran diselesaikan. Silakan buat pesanan baru dari katalog apabila masih ingin melakukan top-up.',
    };
  }

  return null;
}

export function buildOrderTimelineSteps(order: OrderStatusSnapshot): TimelineStep[] {
  const paymentPaid = isPaymentConfirmedPaid(order);
  const refundedAfterSuccess = isRefundedAfterSuccess(order);
  const lateSettlement = isLateSettlementRequiresReview(order);
  const isRefunded = order.payment_status === 'refunded';

  const isPaymentFailed =
    !paymentPaid &&
    !isRefunded &&
    (order.status === 'expired' ||
      order.status === 'cancelled' ||
      order.status === 'failed' ||
      order.payment_status === 'failed' ||
      order.payment_status === 'cancelled' ||
      order.payment_status === 'expired');

  const isTopUpSuccess =
    order.status === 'success' || order.top_up_status === 'success';

  const isTopUpFailed =
    isPaidButFulfillmentFailed(order) || order.top_up_status === 'failed';

  const isTopUpInProgress =
    !isTopUpSuccess &&
    !isTopUpFailed &&
    !lateSettlement &&
    (order.status === 'paid' ||
      order.status === 'processing' ||
      order.top_up_status === 'pending' ||
      order.top_up_status === 'in_flight' ||
      order.top_up_status === 'reconciling');

  const paymentStepState: TimelineStepState = isRefunded
    ? 'warning'
    : lateSettlement && !paymentPaid
      ? 'warning'
      : paymentPaid
        ? 'completed'
        : isPaymentFailed
          ? 'failed'
          : 'current';

  const topUpStepState: TimelineStepState = isTopUpSuccess
    ? 'completed'
    : isTopUpFailed
      ? 'failed'
      : lateSettlement
        ? 'warning'
        : isTopUpInProgress
          ? 'current'
          : 'waiting';

  const doneStepState: TimelineStepState = isTopUpSuccess
    ? 'completed'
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
      statusText: isRefunded
        ? refundedAfterSuccess
          ? 'Dana Dikembalikan (Perlu Tinjauan)'
          : 'Dana Dikembalikan'
        : lateSettlement
          ? order.status === 'cancelled'
            ? 'Diterima (Setelah Dibatalkan)'
            : order.status === 'expired'
              ? 'Diterima (Setelah Kedaluwarsa)'
              : 'Dilaporkan Diterima (Perlu Tinjauan)'
          : paymentPaid
            ? 'Lunas'
            : isPaymentFailed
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
            : lateSettlement
              ? 'Perlu rekonsiliasi manual'
              : topUpStepState === 'current'
                ? order.top_up_status === 'reconciling'
                  ? 'Memverifikasi provider'
                  : 'Sedang diproses'
                : isPaymentFailed || isRefunded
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
          : lateSettlement
            ? 'Menunggu pemeriksaan'
            : isTopUpFailed || isPaymentFailed || isRefunded
              ? 'Belum selesai'
              : 'Menunggu',
    },
  ];
}

export function formatOrderTimestamp(raw: string | null): string | null {
  if (!raw) {
    return null;
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}
