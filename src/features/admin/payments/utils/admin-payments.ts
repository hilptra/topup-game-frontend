import {
  formatOrderDateTime,
  formatOrderPrice,
  getPaymentStatusLabel,
  isLateSettlementProviderStatus,
} from '@/features/admin/orders/utils/admin-orders';
import { getPaymentStatusMeta } from '@/features/orders/utils/order-display';
import type { AdminPayment } from '@/types';

export interface ReconciliationReasonMeta {
  label: string;
  description: string;
}

const RECONCILIATION_REASON_META: Record<string, ReconciliationReasonMeta> = {
  challenged: {
    label: 'Challenged (FDS)',
    description:
      'Transaksi ditandai challenge oleh Fraud Detection System Midtrans dan menunggu tinjauan.',
  },
  snap_uncertain: {
    label: 'Snap Uncertain',
    description:
      'Pembuatan Snap token mengalami gangguan/timeout sehingga status gateway perlu diverifikasi.',
  },
  stale_snap_request: {
    label: 'Snap Stale',
    description:
      'Permintaan Snap token melewati batas waktu tanpa penyelesaian dan memerlukan rekonsiliasi.',
  },
  late_settlement: {
    label: 'Late Settlement',
    description:
      'Terdeteksi indikasi pembayaran diterima secara terlambat: payment berstatus PAID pada order non-paid, atau payment terminal (CANCELLED/EXPIRED/FAILED) ditandai late_settlement_requires_review dan memerlukan rekonsiliasi manual.',
  },
};

export function getReconciliationReasonMeta(
  reason: string | null | undefined
): ReconciliationReasonMeta {
  if (reason && Object.hasOwn(RECONCILIATION_REASON_META, reason)) {
    return RECONCILIATION_REASON_META[reason];
  }

  return {
    label: 'Perlu Rekonsiliasi',
    description:
      'Pembayaran ditandai memerlukan pemeriksaan atau rekonsiliasi manual.',
  };
}

export function formatPaymentMethodLabel(method: string | null | undefined): string {
  if (!method || !method.trim()) {
    return '-';
  }

  return method
    .trim()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function getAdminPaymentBadge(payment: AdminPayment) {
  const orderStatus = payment.order?.status ?? 'pending';
  const isLateSettlementMarker = isLateSettlementProviderStatus(
    payment.provider_status
  );
  const statusMeta = getPaymentStatusMeta({
    status: orderStatus,
    payment_status: payment.status,
    late_settlement_detected: isLateSettlementMarker,
  });

  return {
    statusMeta,
    statusLabel: isLateSettlementMarker
      ? statusMeta.label
      : getPaymentStatusLabel(payment.status),
    reconciliationMeta: payment.needs_reconciliation
      ? getReconciliationReasonMeta(payment.reconciliation_reason)
      : null,
  };
}

export { formatOrderDateTime as formatPaymentDateTime, formatOrderPrice as formatPaymentAmount };
