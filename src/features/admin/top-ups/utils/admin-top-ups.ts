import {
  formatOrderDateTime,
  formatOrderPrice,
  getTopUpStatusLabel,
} from '@/features/admin/orders/utils/admin-orders';
import { getTopUpStatusMeta } from '@/features/orders/utils/order-display';
import type { AdminTopUp } from '@/types';

export interface TopUpReconciliationMeta {
  label: string;
  description: string;
}

const TOP_UP_RECONCILIATION_META: Record<string, TopUpReconciliationMeta> = {
  reconciliation_required: {
    label: 'Wajib Rekonsiliasi',
    description:
      'Transaksi top-up ditandai memerlukan pemeriksaan manual (misalnya akibat respons provider ambigu, refund saat proses, atau kegagalan pembaruan).',
  },
  reconciling: {
    label: 'Sedang Rekonsiliasi',
    description:
      'Transaksi sedang berada pada status reconciling untuk verifikasi hasil pengiriman provider.',
  },
};

export function getTopUpReconciliationMeta(
  reason: string | null | undefined
): TopUpReconciliationMeta {
  if (reason && Object.hasOwn(TOP_UP_RECONCILIATION_META, reason)) {
    return TOP_UP_RECONCILIATION_META[reason];
  }

  return {
    label: 'Perlu Rekonsiliasi',
    description:
      'Transaksi memerlukan pemeriksaan manual sebelum langkah lanjutan.',
  };
}

export function formatProviderLabel(provider: string | null | undefined): string {
  if (!provider || !provider.trim()) {
    return '-';
  }

  return provider
    .trim()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function getAdminTopUpBadge(tx: AdminTopUp) {
  const orderStatus = tx.order?.status ?? 'processing';
  const paymentStatus = tx.order?.latest_payment?.status ?? 'paid';
  const statusMeta = getTopUpStatusMeta({
    status: orderStatus,
    payment_status: paymentStatus,
    top_up_status: tx.status,
  });

  return {
    statusMeta,
    statusLabel: getTopUpStatusLabel(tx.status),
    reconciliationMeta: tx.needs_reconciliation
      ? getTopUpReconciliationMeta(tx.reconciliation_reason)
      : null,
  };
}

export {
  formatOrderDateTime as formatTopUpDateTime,
  formatOrderPrice as formatTopUpPrice,
};
