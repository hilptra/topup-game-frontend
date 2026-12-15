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

export function getAdminOrderBadges(order: AdminOrder) {
  const orderMeta = getOrderStatusMeta(order.status);
  const paymentStatus = order.latest_payment?.status ?? null;
  const topUpStatus = order.top_up_transaction?.status ?? null;

  const paymentMeta = paymentStatus
    ? getPaymentStatusMeta({
        status: order.status,
        payment_status: paymentStatus,
      })
    : null;

  const topUpMeta = topUpStatus
    ? getTopUpStatusMeta({
        status: order.status,
        payment_status: paymentStatus,
        top_up_status: topUpStatus,
      })
    : null;

  return {
    orderMeta,
    paymentMeta,
    topUpMeta,
    paymentStatus,
    topUpStatus,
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
