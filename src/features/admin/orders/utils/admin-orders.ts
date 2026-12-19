import {
  getOrderStatusMeta,
  getPaymentStatusMeta,
  getTopUpStatusMeta,
} from '@/features/orders/utils/order-display';
import type {
  AdminOrder,
  OrderStatus,
  PaymentStatus,
  TopUpStatus,
} from '@/types';

export function formatOrderPrice(raw: string | null | undefined): string {
  if (raw === null || raw === undefined || raw === '') {
    return '-';
  }

  const numeric = Number(raw);
  if (!Number.isFinite(numeric)) {
    return raw;
  }

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(numeric);
}

export function formatOrderDateTime(raw: string | null | undefined): string {
  if (!raw) {
    return '-';
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return '-';
  }

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

export const LATE_SETTLEMENT_PROVIDER_STATUS = 'late_settlement_requires_review';

export function isLateSettlementProviderStatus(
  providerStatus: string | null | undefined
): boolean {
  return providerStatus === LATE_SETTLEMENT_PROVIDER_STATUS;
}

export function hasAdminOrderLateSettlement(order: AdminOrder): boolean {
  if (isLateSettlementProviderStatus(order.latest_payment?.provider_status)) {
    return true;
  }

  return (
    order.payments?.some((attempt) =>
      isLateSettlementProviderStatus(attempt.provider_status)
    ) ?? false
  );
}

export function formatCancellationReasonLabel(
  reason: string | null | undefined
): string {
  if (!reason || !reason.trim()) {
    return '-';
  }

  const normalized = reason.trim();
  if (normalized === 'customer_cancelled') {
    return 'Dibatalkan Pelanggan';
  }

  if (normalized === 'payment_expired') {
    return 'Batas Waktu Pembayaran Berakhir';
  }

  return normalized;
}

export function getAdminOrderBadges(order: AdminOrder) {
  const orderMeta = getOrderStatusMeta(order.status);
  const paymentStatus = order.latest_payment?.status ?? null;
  const topUpStatus = order.top_up_transaction?.status ?? null;
  const hasLateSettlement = hasAdminOrderLateSettlement(order);

  const paymentMeta =
    paymentStatus !== null || hasLateSettlement
      ? getPaymentStatusMeta({
          status: order.status,
          payment_status: paymentStatus,
          top_up_status: topUpStatus,
          late_settlement_detected: hasLateSettlement,
        })
      : null;

  const topUpMeta =
    topUpStatus !== null || hasLateSettlement
      ? getTopUpStatusMeta({
          status: order.status,
          payment_status: paymentStatus,
          top_up_status: topUpStatus,
          late_settlement_detected: hasLateSettlement,
        })
      : null;

  return {
    orderMeta,
    paymentMeta,
    topUpMeta,
    paymentStatus,
    topUpStatus,
    hasLateSettlement,
  };
}

export function getOrderStatusLabel(status: OrderStatus): string {
  return getOrderStatusMeta(status).label;
}

export function getPaymentStatusLabel(status: PaymentStatus): string {
  return getPaymentStatusMeta({ status: 'pending', payment_status: status }).label;
}

export function getTopUpStatusLabel(status: TopUpStatus): string {
  return getTopUpStatusMeta({
    status: 'processing',
    payment_status: 'paid',
    top_up_status: status,
  }).label;
}
