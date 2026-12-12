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
    label: 'Kedaluwarsa',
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
  order: Pick<Order, 'status' | 'payment_status'>
): OrderSubsystemStatusMeta {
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

export function getTopUpStatusMeta(
  order: Pick<Order, 'status' | 'payment_status' | 'top_up_status'>
): OrderSubsystemStatusMeta {
  if (order.top_up_status) {
    if (Object.hasOwn(TOP_UP_STATUS_META, order.top_up_status)) {
      return TOP_UP_STATUS_META[order.top_up_status];
    }

    return {
      label: 'Status Top-Up Diperiksa',
      description: 'Status pengiriman top-up sedang diperiksa oleh sistem.',
      badgeVariant: 'neutral',
    };
  }

  if (order.status === 'success') {
    return TOP_UP_STATUS_META.success;
  }

  if (order.status === 'paid' || order.status === 'processing') {
    return TOP_UP_STATUS_META.pending;
  }

  if (order.status === 'failed' && order.payment_status === 'paid') {
    return TOP_UP_STATUS_META.failed;
  }

  if (order.status === 'failed' || order.status === 'expired') {
    return {
      label: 'Tidak Diproses',
      description: 'Pengiriman top-up tidak dijalankan karena pembayaran belum selesai.',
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
  order: Pick<Order, 'status' | 'payment_status' | 'top_up_status'>
): boolean {
  return (
    order.payment_status === 'paid' &&
    (order.top_up_status === 'failed' || order.status === 'failed')
  );
}

export function getOrderFailureNotice(
  order: Pick<Order, 'status' | 'payment_status' | 'top_up_status' | 'failure_message'>
): OrderFailureNotice | null {
  if (isPaidButFulfillmentFailed(order)) {
    return {
      variant: 'error',
      title: 'Pembayaran Diterima, Pengiriman Top-Up Gagal',
      message:
        order.failure_message ??
        'Pembayaran Anda telah diterima (lunas), namun pengiriman item top-up ke akun game gagal diproses oleh provider. Jangan melakukan pembayaran ulang; silakan hubungi dukungan dengan menyertakan nomor pesanan Anda.',
    };
  }

  if (order.status === 'failed') {
    return {
      variant: 'error',
      title: 'Pesanan Gagal',
      message:
        order.failure_message ??
        'Pembayaran atau pemrosesan pesanan tidak dapat diselesaikan. Silakan buat pesanan baru dari katalog.',
    };
  }

  if (order.status === 'expired') {
    return {
      variant: 'warning',
      title: 'Pesanan Kedaluwarsa',
      message:
        order.failure_message ??
        'Batas waktu penyelesaian pembayaran telah berakhir. Silakan buat pesanan baru dari katalog.',
    };
  }

  return null;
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
