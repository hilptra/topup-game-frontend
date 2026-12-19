import type { Order } from '@/types';

export type OrderCancellationSource = Pick<
  Order,
  | 'status'
  | 'payment_status'
  | 'top_up_status'
  | 'expires_at'
  | 'can_cancel'
>;

export function parseOrderExpiresAt(
  expiresAt: string | null | undefined
): number | null {
  if (!expiresAt) {
    return null;
  }

  const parsed = Date.parse(expiresAt);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getOrderRemainingMs(
  expiresAt: string | null | undefined,
  nowMs = Date.now()
): number | null {
  const deadlineMs = parseOrderExpiresAt(expiresAt);
  if (deadlineMs === null) {
    return null;
  }

  return Math.max(0, deadlineMs - nowMs);
}

export function formatOrderCountdown(remainingMs: number): string {
  const safeMs = Number.isFinite(remainingMs) ? Math.max(0, remainingMs) : 0;
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (value: number): string => String(value).padStart(2, '0');

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  return `${pad(minutes)}:${pad(seconds)}`;
}

export type OrderCountdownSource = Pick<
  Order,
  'status' | 'payment_status' | 'expires_at'
> &
  Partial<Pick<Order, 'top_up_status' | 'can_cancel' | 'late_settlement_detected'>>;

export type OrderCountdownSyncState =
  | 'counting'
  | 'syncing'
  | 'unresolved'
  | 'sync_error';

export type OrderCountdownSyncOutcome = 'resolved' | 'pending' | 'error';

export interface OrderPaymentEligibility {
  canAttemptPayment: boolean;
  clientClockSuspectsExpired: boolean;
}

export function isOrderCountdownEligible(order: OrderCountdownSource): boolean {
  if (order.status !== 'pending') {
    return false;
  }

  if (order.late_settlement_detected === true) {
    return false;
  }

  if (
    order.payment_status === 'paid' ||
    order.payment_status === 'refunded' ||
    order.payment_status === 'challenged'
  ) {
    return false;
  }

  if (order.top_up_status !== null && order.top_up_status !== undefined) {
    return false;
  }

  return parseOrderExpiresAt(order.expires_at) !== null;
}

export function isLocallyExpiredAwaitingSync(
  order: OrderCountdownSource,
  nowMs = Date.now()
): boolean {
  if (!isOrderCountdownEligible(order)) {
    return false;
  }

  const remainingMs = getOrderRemainingMs(order.expires_at, nowMs);
  return remainingMs !== null && remainingMs <= 0;
}

/**
 * Payment eligibility strictly follows backend order status rather than client Date.now().
 * Client clock checks only drive a neutral warning banner when the device clock appears ahead.
 */
export function getOrderPaymentEligibility(
  order: OrderCountdownSource,
  nowMs = Date.now()
): OrderPaymentEligibility {
  const canAttemptPayment =
    order.status === 'pending' && order.late_settlement_detected !== true;

  return {
    canAttemptPayment,
    clientClockSuspectsExpired:
      canAttemptPayment && isLocallyExpiredAwaitingSync(order, nowMs),
  };
}

export function classifyOrderSyncResult(result: unknown): OrderCountdownSyncOutcome {
  if (result && typeof result === 'object') {
    const candidate = result as {
      isError?: unknown;
      error?: unknown;
      data?: { status?: unknown } | null;
    };

    if (candidate.isError === true || Boolean(candidate.error)) {
      return 'error';
    }

    const status = candidate.data?.status;
    if (typeof status === 'string' && status !== 'pending') {
      return 'resolved';
    }
  }

  return 'pending';
}

export function createOrderCountdownSyncController(options: {
  onStateChange?: (state: OrderCountdownSyncState) => void;
}) {
  let state: OrderCountdownSyncState = 'counting';
  let triggeredDeadline: string | null = null;
  let inFlightPromise: Promise<OrderCountdownSyncOutcome> | null = null;

  const setState = (next: OrderCountdownSyncState) => {
    if (state !== next) {
      state = next;
      options.onStateChange?.(next);
    }
  };

  const runSync = async (
    deadline: string,
    onExpire?: () => Promise<unknown> | void
  ): Promise<OrderCountdownSyncOutcome> => {
    if (inFlightPromise) {
      return inFlightPromise;
    }

    triggeredDeadline = deadline;

    if (!onExpire) {
      setState('unresolved');
      return 'pending';
    }

    setState('syncing');

    const promise = (async (): Promise<OrderCountdownSyncOutcome> => {
      try {
        const result = await onExpire();
        const outcome = classifyOrderSyncResult(result);

        if (outcome === 'error') {
          setState('sync_error');
        } else if (outcome === 'resolved') {
          setState('unresolved');
        } else {
          setState('unresolved');
        }

        return outcome;
      } catch {
        setState('sync_error');
        return 'error';
      } finally {
        inFlightPromise = null;
      }
    })();

    inFlightPromise = promise;
    return promise;
  };

  return {
    getState(): OrderCountdownSyncState {
      return state;
    },
    resetForDeadlineChange(): void {
      if (inFlightPromise === null) {
        triggeredDeadline = null;
        setState('counting');
      }
    },
    handleTick(
      deadline: string,
      remainingMs: number,
      onExpire?: () => Promise<unknown> | void
    ): void {
      if (remainingMs > 0) {
        if (triggeredDeadline === deadline || state !== 'counting') {
          triggeredDeadline = null;
          setState('counting');
        }
        return;
      }

      if (triggeredDeadline === deadline || inFlightPromise !== null) {
        return;
      }

      void runSync(deadline, onExpire);
    },
    retry(
      deadline: string,
      onExpire?: () => Promise<unknown> | void
    ): Promise<OrderCountdownSyncOutcome> {
      return runSync(deadline, onExpire);
    },
  };
}

export function canCancelOrder(
  order: OrderCancellationSource,
  nowMs = Date.now()
): boolean {
  if (order.status !== 'pending') {
    return false;
  }

  if (order.can_cancel === false) {
    return false;
  }

  if (
    order.payment_status === 'paid' ||
    order.payment_status === 'refunded' ||
    order.payment_status === 'challenged'
  ) {
    return false;
  }

  if (order.top_up_status !== null && order.top_up_status !== undefined) {
    return false;
  }

  const remainingMs = getOrderRemainingMs(order.expires_at, nowMs);
  if (remainingMs !== null && remainingMs <= 0) {
    return false;
  }

  return true;
}

export function createSubmissionLock() {
  let locked = false;

  return {
    tryAcquire(): boolean {
      if (locked) {
        return false;
      }

      locked = true;
      return true;
    },
    release(): void {
      locked = false;
    },
    isLocked(): boolean {
      return locked;
    },
  };
}
