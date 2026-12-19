import type { Order, OrderStatus } from '@/types';

export const ORDER_POLL_INTERVAL_MS = 3_000;
export const ORDER_POLL_MAX_DURATION_MS = 120_000;

export function isOrderTerminal(status: OrderStatus): boolean {
  return (
    status === 'success' ||
    status === 'failed' ||
    status === 'expired' ||
    status === 'cancelled'
  );
}

export function isTransitionalOrder(
  order: Pick<Order, 'status' | 'payment_status' | 'top_up_status'>,
  options?: {
    includePendingPayment?: boolean;
    forcePendingOrderPoll?: boolean;
  }
): boolean {
  if (isOrderTerminal(order.status)) {
    return false;
  }

  if (order.status === 'paid' || order.status === 'processing') {
    return true;
  }

  if (order.payment_status === 'challenged') {
    return true;
  }

  if (
    order.top_up_status === 'pending' ||
    order.top_up_status === 'in_flight' ||
    order.top_up_status === 'reconciling'
  ) {
    return true;
  }

  if (
    order.status === 'pending' &&
    (options?.forcePendingOrderPoll ||
      (options?.includePendingPayment && order.payment_status === 'pending'))
  ) {
    return true;
  }

  return false;
}

export function hasOrderPollingTimedOut(
  startedAt: number | null,
  now = Date.now()
): boolean {
  if (startedAt === null) {
    return false;
  }

  return now - startedAt >= ORDER_POLL_MAX_DURATION_MS;
}

export function getNextOrderPollInterval(params: {
  order: Pick<Order, 'status' | 'payment_status' | 'top_up_status'> | undefined;
  enabled: boolean;
  startedAt: number | null;
  now?: number;
  includePendingPayment?: boolean;
  forcePendingOrderPoll?: boolean;
}): number | false {
  const {
    order,
    enabled,
    startedAt,
    now = Date.now(),
    includePendingPayment = false,
    forcePendingOrderPoll = false,
  } = params;

  if (!enabled || !order || startedAt === null) {
    return false;
  }

  if (
    !isTransitionalOrder(order, {
      includePendingPayment,
      forcePendingOrderPoll,
    })
  ) {
    return false;
  }

  if (hasOrderPollingTimedOut(startedAt, now)) {
    return false;
  }

  return ORDER_POLL_INTERVAL_MS;
}
