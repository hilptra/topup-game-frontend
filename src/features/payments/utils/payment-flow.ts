import type { AlertVariant } from '@/components/ui/alert';
import { isPaidButFulfillmentFailed } from '@/features/orders/utils/order-display';
import type { Order } from '@/types';

export type SnapCallbackSource = 'success' | 'pending' | 'error' | 'close';

export interface PaymentFeedback {
  source: SnapCallbackSource | 'api_error' | 'snap_reset';
  variant: AlertVariant;
  title: string;
  message: string;
  showOrdersLink?: boolean;
  showOrderDetailLink?: boolean;
}

export interface NonPayableOrderMeta {
  variant: AlertVariant;
  title: string;
  description: string;
}

export function resolvePostCallbackFeedback(
  source: SnapCallbackSource,
  order:
    | Pick<Order, 'status' | 'payment_status' | 'top_up_status' | 'failure_message'>
    | undefined
): PaymentFeedback {
  if (source === 'success') {
    if (!order || order.status === 'pending') {
      return {
        source: 'success',
        variant: 'info',
        title: 'Pembayaran Disubmit — Menunggu Konfirmasi Server',
        message:
          'Pembayaran telah disubmit di Midtrans Sandbox. Sistem sedang menunggu konfirmasi resmi dari backend dan memeriksa status terbaru secara otomatis.',
        showOrderDetailLink: true,
        showOrdersLink: true,
      };
    }

    if (order.status === 'paid' || order.status === 'processing') {
      return {
        source: 'success',
        variant: 'info',
        title: 'Pembayaran Berhasil — Menunggu Proses Top-Up',
        message:
          'Pembayaran Anda telah dikonfirmasi lunas oleh server. Pengiriman top-up ke akun game sedang diproses oleh sistem dan status akan diperbarui secara otomatis.',
        showOrderDetailLink: true,
        showOrdersLink: true,
      };
    }

    if (order.status === 'success') {
      return {
        source: 'success',
        variant: 'success',
        title: 'Pembayaran & Top-Up Berhasil',
        message:
          'Pembayaran telah lunas dan pengiriman item top-up untuk pesanan ini telah selesai diproses.',
        showOrderDetailLink: true,
        showOrdersLink: true,
      };
    }

    if (isPaidButFulfillmentFailed(order)) {
      return {
        source: 'success',
        variant: 'error',
        title: 'Pembayaran Diterima — Pengiriman Top-Up Gagal',
        message:
          order.failure_message ??
          'Pembayaran Anda telah diterima, namun pengiriman item top-up gagal diproses. Jangan melakukan pembayaran ulang; periksa detail pesanan Anda.',
        showOrderDetailLink: true,
        showOrdersLink: true,
      };
    }

    return {
      source: 'success',
      variant: 'warning',
      title: 'Status Pesanan Diperbarui dari Server',
      message:
        order.failure_message ??
        'Status resmi pesanan telah diperbarui dari server. Periksa detail pesanan untuk informasi lengkap.',
      showOrderDetailLink: true,
      showOrdersLink: true,
    };
  }

  if (source === 'pending') {
    return {
      source: 'pending',
      variant: 'warning',
      title: 'Pembayaran Tertunda (Menunggu Penyelesaian)',
      message:
        'Pembayaran Anda masih berstatus tertunda di Midtrans Sandbox. Selesaikan pembayaran sesuai instruksi pada kanal yang dipilih; sistem memantau pembaruan status dari server.',
      showOrderDetailLink: true,
      showOrdersLink: true,
    };
  }

  if (source === 'error') {
    return {
      source: 'error',
      variant: 'error',
      title: 'Pembayaran Gagal atau Tidak Dapat Diproses',
      message:
        order?.failure_message ??
        'Terjadi kendala saat memproses pembayaran di Midtrans Sandbox. Periksa status terbaru dari server sebelum mencoba kembali.',
      showOrderDetailLink: true,
      showOrdersLink: true,
    };
  }

  return {
    source: 'close',
    variant: 'warning',
    title: 'Jendela Pembayaran Ditutup / Dibatalkan',
    message:
      'Anda menutup jendela pembayaran sebelum transaksi selesai. Apabila pembayaran belum diselesaikan, status tetap menunggu sampai pembayaran selesai atau kedaluwarsa.',
    showOrderDetailLink: true,
    showOrdersLink: true,
  };
}

export function getNonPayableOrderCopy(
  order: Pick<Order, 'status' | 'payment_status' | 'top_up_status' | 'failure_message'>
): NonPayableOrderMeta | null {
  if (order.status === 'pending') {
    return null;
  }

  if (order.status === 'paid') {
    return {
      variant: 'info',
      title: 'Pembayaran Sudah Diterima — Menunggu Antrean Top-Up',
      description:
        'Pembayaran untuk pesanan ini sudah dikonfirmasi lunas. Sistem sedang menyiapkan pengiriman item top-up dan tidak memerlukan pembayaran ulang.',
    };
  }

  if (order.status === 'processing') {
    return {
      variant: 'info',
      title: 'Pembayaran Lunas — Top-Up Sedang Diproses',
      description:
        'Pembayaran sudah diterima dan item top-up sedang dikirim ke akun game tujuan. Halaman ini memantau pembaruan status secara otomatis.',
    };
  }

  if (order.status === 'success') {
    return {
      variant: 'success',
      title: 'Pembayaran & Top-Up Selesai',
      description:
        'Pembayaran lunas dan transaksi top-up untuk pesanan ini telah berhasil diselesaikan.',
    };
  }

  if (order.status === 'failed') {
    if (isPaidButFulfillmentFailed(order)) {
      return {
        variant: 'error',
        title: 'Pembayaran Diterima — Pengiriman Top-Up Gagal',
        description:
          order.failure_message ??
          'Pembayaran Anda telah tercatat lunas, namun pengiriman item top-up gagal diproses oleh provider. Jangan melakukan pembayaran ulang; periksa detail pesanan Anda.',
      };
    }

    return {
      variant: 'error',
      title: 'Pembayaran Gagal atau Pesanan Tidak Dapat Dilanjutkan',
      description:
        order.failure_message ??
        'Pembayaran atau pesanan ini berstatus gagal. Anda dapat memeriksa detail pesanan atau membuat pesanan baru dari katalog.',
    };
  }

  if (order.status === 'expired') {
    return {
      variant: 'warning',
      title: 'Pesanan Telah Kedaluwarsa',
      description:
        order.failure_message ??
        'Batas waktu pembayaran pesanan ini telah berakhir. Silakan buat pesanan baru dari katalog.',
    };
  }

  return {
    variant: 'info',
    title: 'Status Pesanan Sedang Diperiksa',
    description:
      'Status pesanan saat ini belum memungkinkan pembayaran baru. Silakan periksa detail pesanan atau muat ulang beberapa saat lagi.',
  };
}
