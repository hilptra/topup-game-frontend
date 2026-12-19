import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import { shouldInvalidateOrderOnCancelError } from '@/features/orders/hooks/use-orders';
import { orderService } from '@/features/orders/services/order.service';
import {
  buildOrderTimelineSteps,
  getOrderFailureNotice,
  getOrderStatusMeta,
  getPaymentStatusMeta,
  getTopUpStatusMeta,
} from '@/features/orders/utils/order-display';
import {
  canCancelOrder,
  classifyOrderSyncResult,
  createOrderCountdownSyncController,
  createSubmissionLock,
  formatOrderCountdown,
  getOrderPaymentEligibility,
  getOrderRemainingMs,
  isLocallyExpiredAwaitingSync,
  isOrderCountdownEligible,
  type OrderCountdownSyncState,
} from '@/features/orders/utils/order-expiration';
import { isOrderTerminal } from '@/features/orders/utils/order-polling';
import { getNonPayableOrderCopy } from '@/features/payments/utils/payment-flow';
import api, { ApiError } from '@/lib/axios';
import type { Order } from '@/types';

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 101,
    order_number: 'ORD-20261218-TEST01',
    product_name: '86 Diamonds',
    price: '20000.00',
    game_account_id: '123456789',
    game_server_id: '2001',
    status: 'pending',
    payment_status: null,
    top_up_status: null,
    failure_message: null,
    expires_at: '2026-12-18T15:15:00.000Z',
    cancelled_at: null,
    cancellation_reason: null,
    can_cancel: true,
    created_at: '2026-12-18T15:00:00.000Z',
    ...overrides,
  };
}

describe('Phase 10.8 Countdown & Expiration Calculation', () => {
  it('menghitung sisa waktu dari expires_at server dan memformat MM:SS serta HH:MM:SS secara konsisten saat refresh', () => {
    const deadline = '2026-12-18T15:15:00.000Z';
    const deadlineMs = Date.parse(deadline);

    // 14m 59s remaining -> MM:SS
    const rem1459 = getOrderRemainingMs(deadline, deadlineMs - 899_000);
    assert.equal(rem1459, 899_000);
    assert.equal(formatOrderCountdown(rem1459 ?? 0), '14:59');

    // Simulate reload / tab reopen 5 minutes later -> accurately tracks server deadline
    const rem0959 = getOrderRemainingMs(deadline, deadlineMs - 599_000);
    assert.equal(formatOrderCountdown(rem0959 ?? 0), '09:59');

    // Over 1 hour -> HH:MM:SS
    assert.equal(formatOrderCountdown(3_661_000), '01:01:01');

    // Past deadline -> clamped to 0 and 00:00
    assert.equal(getOrderRemainingMs(deadline, deadlineMs + 5_000), 0);
    assert.equal(formatOrderCountdown(0), '00:00');
    assert.equal(getOrderRemainingMs(null), null);
    assert.equal(getOrderRemainingMs('invalid-date'), null);
  });

  it('menandai kadaluwarsa lokal untuk sinkronisasi server tanpa mengubah status order menjadi cancelled secara sepihak', () => {
    const deadlineMs = Date.parse('2026-12-18T15:15:00.000Z');
    const pendingOrder = makeOrder({
      status: 'pending',
      expires_at: '2026-12-18T15:15:00.000Z',
    });

    assert.equal(isOrderCountdownEligible(pendingOrder), true);
    assert.equal(
      isLocallyExpiredAwaitingSync(pendingOrder, deadlineMs - 1_000),
      false
    );
    assert.equal(
      isLocallyExpiredAwaitingSync(pendingOrder, deadlineMs + 1_000),
      true
    );
    assert.equal(pendingOrder.status, 'pending');

    // Terminal expired & cancelled orders never display active countdown
    assert.equal(
      isOrderCountdownEligible(makeOrder({ status: 'expired' })),
      false
    );
    assert.equal(
      isOrderCountdownEligible(makeOrder({ status: 'cancelled' })),
      false
    );
    assert.equal(
      isOrderCountdownEligible(makeOrder({ expires_at: null })),
      false
    );
  });
});

describe('Phase 10.8 Cancel Button Visibility & Submission Guards', () => {
  it('hanya mengizinkan tombol Batalkan Pesanan bila order belum dibayar, belum expired, dan tidak uncertain/started', () => {
    const nowMs = Date.parse('2026-12-18T15:05:00.000Z');

    assert.equal(canCancelOrder(makeOrder(), nowMs), true);
    assert.equal(
      canCancelOrder(makeOrder({ payment_status: 'pending', can_cancel: true }), nowMs),
      true
    );

    // Backend authority or local deadline passed
    assert.equal(canCancelOrder(makeOrder({ can_cancel: false }), nowMs), false);
    assert.equal(
      canCancelOrder(makeOrder({ expires_at: '2026-12-18T15:04:59.000Z' }), nowMs),
      false
    );

    // Paid / Refunded / Challenged / Fulfillment started / Terminal statuses
    assert.equal(canCancelOrder(makeOrder({ status: 'paid', payment_status: 'paid' }), nowMs), false);
    assert.equal(canCancelOrder(makeOrder({ payment_status: 'paid' }), nowMs), false);
    assert.equal(canCancelOrder(makeOrder({ payment_status: 'refunded' }), nowMs), false);
    assert.equal(canCancelOrder(makeOrder({ payment_status: 'challenged' }), nowMs), false);
    assert.equal(canCancelOrder(makeOrder({ top_up_status: 'pending' }), nowMs), false);
    assert.equal(canCancelOrder(makeOrder({ top_up_status: 'in_flight' }), nowMs), false);
    assert.equal(canCancelOrder(makeOrder({ status: 'processing' }), nowMs), false);
    assert.equal(canCancelOrder(makeOrder({ status: 'success' }), nowMs), false);
    assert.equal(canCancelOrder(makeOrder({ status: 'expired' }), nowMs), false);
    assert.equal(canCancelOrder(makeOrder({ status: 'cancelled' }), nowMs), false);
  });

  it('mencegah duplicate submission saat pembatalan sedang berlangsung', () => {
    const lock = createSubmissionLock();
    assert.equal(lock.isLocked(), false);
    assert.equal(lock.tryAcquire(), true);
    assert.equal(lock.isLocked(), true);
    assert.equal(lock.tryAcquire(), false);
    lock.release();
    assert.equal(lock.isLocked(), false);
    assert.equal(lock.tryAcquire(), true);
  });

  it('mengirim POST /orders/{id}/cancel dengan benar serta menangani error dan ID tidak valid', async () => {
    await assert.rejects(
      () => orderService.cancelOrder(0),
      (err: unknown) => err instanceof ApiError && err.code === 'VALIDATION_ERROR'
    );

    const originalAdapter = api.defaults.adapter;
    const originalBaseUrl = api.defaults.baseURL;
    const requests: Array<{ method?: string; url?: string }> = [];

    api.defaults.baseURL = 'http://127.0.0.1:8000/api';
    api.defaults.adapter = (async (config: InternalAxiosRequestConfig) => {
      requests.push({ method: config.method, url: config.url });

      return {
        data: {
          message: 'Pesanan berhasil dibatalkan.',
          data: makeOrder({
            status: 'cancelled',
            payment_status: 'cancelled',
            cancellation_reason: 'customer_cancelled',
            cancelled_at: '2026-12-18T15:05:00.000Z',
            can_cancel: false,
          }),
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    }) as AxiosAdapter;

    try {
      const res = await orderService.cancelOrder(101);
      assert.equal(requests.length, 1);
      assert.equal(requests[0].method, 'post');
      assert.equal(requests[0].url, '/orders/101/cancel');
      assert.equal(res.data.status, 'cancelled');
      assert.equal(res.data.can_cancel, false);

      // Error propagation check (409 conflict when paid/uncertain)
      api.defaults.adapter = (async () => {
        throw new ApiError({
          status: 409,
          code: 'CONFLICT',
          message: 'Pesanan yang pembayarannya sudah lunas tidak dapat dibatalkan.',
        });
      }) as AxiosAdapter;

      await assert.rejects(
        () => orderService.cancelOrder(101),
        (err: unknown) => err instanceof ApiError && err.status === 409
      );
    } finally {
      api.defaults.adapter = originalAdapter;
      api.defaults.baseURL = originalBaseUrl;
    }
  });
});

describe('Phase 10.8 Localized Status & Terminal Polling Behavior', () => {
  it('menampilkan status Dibatalkan dan pesan aman untuk expired maupun cancelled serta menghentikan polling', () => {
    const cancelledOrder = makeOrder({
      status: 'cancelled',
      payment_status: 'cancelled',
      can_cancel: false,
    });
    const expiredOrder = makeOrder({
      status: 'expired',
      payment_status: 'expired',
      can_cancel: false,
    });

    assert.equal(getOrderStatusMeta('cancelled').label, 'Dibatalkan');
    assert.match(getOrderStatusMeta('expired').label, /Dibatalkan/i);

    assert.equal(isOrderTerminal('cancelled'), true);
    assert.equal(isOrderTerminal('expired'), true);

    const cancelNotice = getOrderFailureNotice(cancelledOrder);
    assert.ok(cancelNotice !== null);
    assert.match(cancelNotice.title, /Dibatalkan/i);

    const expireNotice = getOrderFailureNotice(expiredOrder);
    assert.ok(expireNotice !== null);
    assert.match(expireNotice.title, /Batas Waktu Pembayaran Berakhir/i);

    assert.ok(getNonPayableOrderCopy(cancelledOrder) !== null);
    assert.ok(getNonPayableOrderCopy(expiredOrder) !== null);
  });
});

describe('Phase 10.8.2 Late-Settlement Copy, Countdown Eligibility & Sync Safety', () => {
  it('MEDIUM-1 membedakan pesan rekonsiliasi late-settlement antara order cancelled dan expired tanpa menyiratkan top-up sukses', () => {
    const cancelledPaid = makeOrder({
      status: 'cancelled',
      payment_status: 'paid',
      top_up_status: null,
      failure_message: null,
      can_cancel: false,
    });
    const expiredPaid = makeOrder({
      status: 'expired',
      payment_status: 'paid',
      top_up_status: null,
      failure_message: null,
      can_cancel: false,
    });

    const cancelNotice = getOrderFailureNotice(cancelledPaid);
    assert.ok(cancelNotice !== null);
    assert.match(cancelNotice.title, /Setelah Pesanan Dibatalkan/i);
    assert.doesNotMatch(cancelNotice.title, /Kedaluwarsa/i);
    assert.match(cancelNotice.message, /rekonsiliasi/i);
    assert.doesNotMatch(cancelNotice.message, /berhasil dikirim/i);

    const expireNotice = getOrderFailureNotice(expiredPaid);
    assert.ok(expireNotice !== null);
    assert.match(expireNotice.title, /Setelah Pesanan Kedaluwarsa/i);
    assert.match(expireNotice.message, /rekonsiliasi/i);
    assert.doesNotMatch(expireNotice.message, /berhasil dikirim/i);

    assert.match(getPaymentStatusMeta(cancelledPaid).description, /dibatalkan/i);
    assert.match(getTopUpStatusMeta(cancelledPaid).description, /dibatalkan/i);
    assert.match(getPaymentStatusMeta(expiredPaid).description, /batas waktu/i);
    assert.match(getTopUpStatusMeta(expiredPaid).description, /kedaluwarsa/i);

    const cancelTimeline = buildOrderTimelineSteps(cancelledPaid);
    const expireTimeline = buildOrderTimelineSteps(expiredPaid);
    assert.equal(cancelTimeline[1].statusText, 'Diterima (Setelah Dibatalkan)');
    assert.equal(expireTimeline[1].statusText, 'Diterima (Setelah Kedaluwarsa)');
    assert.equal(cancelTimeline[3].state, 'waiting');
    assert.equal(expireTimeline[3].state, 'waiting');
  });

  it('Phase 10.9.2 F-01 memisahkan eligibility countdown dari can_cancel dan mengecualikan status non-pending, challenged, late_settlement, serta top_up_status aktif', () => {
    assert.equal(isOrderCountdownEligible(makeOrder()), true);
    assert.equal(
      isOrderCountdownEligible(makeOrder({ payment_status: 'pending', can_cancel: true })),
      true
    );
    // After Snap token issued, backend sets can_cancel=false while order remains pending & unpaid
    assert.equal(
      isOrderCountdownEligible(makeOrder({ payment_status: 'pending', can_cancel: false })),
      true
    );
    assert.equal(
      isOrderCountdownEligible(makeOrder({ payment_status: null, can_cancel: false })),
      true
    );
    // Still excluded for non-pending, paid/refunded/challenged, late settlement, active top-up, and null expires_at
    assert.equal(isOrderCountdownEligible(makeOrder({ status: 'paid' })), false);
    assert.equal(isOrderCountdownEligible(makeOrder({ status: 'processing' })), false);
    assert.equal(isOrderCountdownEligible(makeOrder({ status: 'success' })), false);
    assert.equal(isOrderCountdownEligible(makeOrder({ status: 'failed' })), false);
    assert.equal(isOrderCountdownEligible(makeOrder({ status: 'expired' })), false);
    assert.equal(isOrderCountdownEligible(makeOrder({ status: 'cancelled' })), false);
    assert.equal(
      isOrderCountdownEligible(makeOrder({ payment_status: 'paid' })),
      false
    );
    assert.equal(
      isOrderCountdownEligible(makeOrder({ payment_status: 'refunded' })),
      false
    );
    assert.equal(
      isOrderCountdownEligible(makeOrder({ payment_status: 'challenged' })),
      false
    );
    assert.equal(
      isOrderCountdownEligible(makeOrder({ late_settlement_detected: true })),
      false
    );
    assert.equal(
      isOrderCountdownEligible(makeOrder({ top_up_status: 'pending' })),
      false
    );
    assert.equal(
      isOrderCountdownEligible(makeOrder({ top_up_status: 'in_flight' })),
      false
    );
    assert.equal(
      isOrderCountdownEligible(makeOrder({ top_up_status: 'reconciling' })),
      false
    );
    assert.equal(
      isOrderCountdownEligible(makeOrder({ top_up_status: 'success' })),
      false
    );
    assert.equal(
      isOrderCountdownEligible(makeOrder({ top_up_status: 'failed' })),
      false
    );
    assert.equal(isOrderCountdownEligible(makeOrder({ expires_at: null })), false);
  });

  it('MEDIUM-2 menghentikan spinner pada sync gagal atau masih pending, mencegah loop, dan mendukung retry manual', async () => {
    const deadline = '2026-12-18T15:15:00.000Z';
    const history: OrderCountdownSyncState[] = [];
    const controller = createOrderCountdownSyncController({
      onStateChange: (next) => history.push(next),
    });

    let calls = 0;

    // 1. Failed sync (rejected promise) -> transitions syncing -> sync_error
    controller.handleTick(deadline, 0, async () => {
      calls++;
      throw new Error('Network unavailable');
    });
    // Duplicate tick for same deadline must NOT trigger aggressive retry loop
    controller.handleTick(deadline, 0, async () => {
      calls++;
      return { data: makeOrder({ status: 'pending' }) };
    });

    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(calls, 1);
    assert.equal(controller.getState(), 'sync_error');

    // 2. Manual retry returning still-pending -> transitions syncing -> unresolved (no infinite spinner)
    const pendingOutcome = await controller.retry(deadline, async () => {
      calls++;
      return { isError: false, data: makeOrder({ status: 'pending' }) };
    });
    assert.equal(calls, 2);
    assert.equal(pendingOutcome, 'pending');
    assert.equal(controller.getState(), 'unresolved');

    // 3. Manual retry returning TanStack error object -> sync_error
    const errorObjOutcome = await controller.retry(deadline, async () => {
      calls++;
      return { isError: true, error: new Error('500') };
    });
    assert.equal(calls, 3);
    assert.equal(errorObjOutcome, 'error');
    assert.equal(controller.getState(), 'sync_error');

    // 4. Manual retry resolving to expired -> outcome resolved, spinner stopped
    const resolvedOutcome = await controller.retry(deadline, async () => {
      calls++;
      return { isError: false, data: makeOrder({ status: 'expired' }) };
    });
    assert.equal(calls, 4);
    assert.equal(resolvedOutcome, 'resolved');
    assert.equal(controller.getState(), 'unresolved');

    // Classifier sanity check
    assert.equal(classifyOrderSyncResult({ isError: true }), 'error');
    assert.equal(classifyOrderSyncResult({ data: { status: 'pending' } }), 'pending');
    assert.equal(classifyOrderSyncResult({ data: { status: 'expired' } }), 'resolved');

    // Confirm transitions never lingered in syncing
    assert.ok(history.includes('syncing'));
    assert.ok(history.includes('sync_error'));
    assert.ok(history.includes('unresolved'));
  });

  it('MEDIUM-2 menjaga kelayakan bayar tetap mengikuti status server saat jam perangkat lebih cepat atau lebih lambat', () => {
    const deadlineMs = Date.parse('2026-12-18T15:15:00.000Z');

    // Client clock 5 minutes AHEAD while server still reports pending
    const pendingOrder = makeOrder({ status: 'pending' });
    const aheadEligibility = getOrderPaymentEligibility(
      pendingOrder,
      deadlineMs + 300_000
    );
    assert.equal(aheadEligibility.canAttemptPayment, true);
    assert.equal(aheadEligibility.clientClockSuspectsExpired, true);
    assert.equal(pendingOrder.status, 'pending');

    // Client clock 5 minutes BEHIND while server already reports expired
    const expiredOrder = makeOrder({ status: 'expired' });
    const behindEligibility = getOrderPaymentEligibility(
      expiredOrder,
      deadlineMs - 300_000
    );
    assert.equal(behindEligibility.canAttemptPayment, false);
    assert.equal(behindEligibility.clientClockSuspectsExpired, false);
    assert.equal(isOrderCountdownEligible(expiredOrder), false);
  });

  it('Phase 10.8.4 menampilkan peringatan akurat saat late_settlement_detected=true pada payment terminal cancelled/expired', () => {
    const cancelledLate = makeOrder({
      status: 'cancelled',
      payment_status: 'cancelled',
      top_up_status: null,
      late_settlement_detected: true,
      failure_message: null,
      can_cancel: false,
    });
    const expiredLate = makeOrder({
      status: 'expired',
      payment_status: 'expired',
      top_up_status: null,
      late_settlement_detected: true,
      failure_message: null,
      can_cancel: false,
    });

    const cancelNotice = getOrderFailureNotice(cancelledLate);
    assert.ok(cancelNotice !== null);
    assert.equal(cancelNotice.variant, 'warning');
    assert.match(cancelNotice.title, /Setelah Pesanan Dibatalkan/i);
    assert.match(cancelNotice.message, /Penyedia pembayaran melaporkan/i);
    assert.match(cancelNotice.message, /peninjauan/i);
    assert.match(cancelNotice.message, /belum dikonfirmasi/i);
    assert.match(cancelNotice.message, /Jangan melakukan pembayaran ulang/i);
    assert.match(cancelNotice.message, /pesanan duplikat/i);
    assert.doesNotMatch(cancelNotice.message, /refund/i);
    assert.doesNotMatch(cancelNotice.message, /berhasil dikirim/i);

    const expireNotice = getOrderFailureNotice(expiredLate);
    assert.ok(expireNotice !== null);
    assert.equal(expireNotice.variant, 'warning');
    assert.match(expireNotice.title, /Setelah Pesanan Kedaluwarsa/i);
    assert.match(expireNotice.message, /Penyedia pembayaran melaporkan/i);
    assert.doesNotMatch(expireNotice.message, /refund/i);

    const cancelPayMeta = getPaymentStatusMeta(cancelledLate);
    assert.equal(cancelPayMeta.label, 'Dilaporkan Diterima (Perlu Tinjauan)');
    assert.equal(cancelPayMeta.badgeVariant, 'warning');

    const expirePayMeta = getPaymentStatusMeta(expiredLate);
    assert.equal(expirePayMeta.label, 'Dilaporkan Diterima (Perlu Tinjauan)');
    assert.equal(expirePayMeta.badgeVariant, 'warning');

    assert.equal(getTopUpStatusMeta(cancelledLate).label, 'Perlu Rekonsiliasi');
    assert.equal(getTopUpStatusMeta(expiredLate).label, 'Perlu Rekonsiliasi');

    const cancelSteps = buildOrderTimelineSteps(cancelledLate);
    assert.equal(cancelSteps[1].state, 'warning');
    assert.equal(cancelSteps[1].statusText, 'Diterima (Setelah Dibatalkan)');
    assert.equal(cancelSteps[2].state, 'warning');
    assert.equal(cancelSteps[3].state, 'waiting');

    assert.ok(getNonPayableOrderCopy(cancelledLate) !== null);
    assert.ok(getNonPayableOrderCopy(expiredLate) !== null);
  });

  it('Phase 10.9.2 F-03 menampilkan peringatan akurat saat late_settlement_detected=true pada order failed', () => {
    const failedLate = makeOrder({
      status: 'failed',
      payment_status: 'failed',
      top_up_status: null,
      late_settlement_detected: true,
      failure_message: null,
      can_cancel: false,
    });

    const notice = getOrderFailureNotice(failedLate);
    assert.ok(notice !== null);
    assert.equal(notice.variant, 'warning');
    assert.match(notice.message, /rekonsiliasi manual/i);
    assert.match(notice.message, /Jangan melakukan pembayaran ulang/i);
    assert.doesNotMatch(notice.message, /berhasil dikirim/i);
    assert.doesNotMatch(notice.message, /refund/i);

    const payMeta = getPaymentStatusMeta(failedLate);
    assert.equal(payMeta.label, 'Dilaporkan Diterima (Perlu Tinjauan)');
    assert.equal(payMeta.badgeVariant, 'warning');

    const topUpMeta = getTopUpStatusMeta(failedLate);
    assert.equal(topUpMeta.label, 'Perlu Rekonsiliasi');
    assert.equal(topUpMeta.badgeVariant, 'warning');
  });

  it('Phase 10.9.2 F-05 hanya menginvalidasi query order saat cancel gagal dengan 409 atau 422', () => {
    assert.equal(
      shouldInvalidateOrderOnCancelError(
        new ApiError({ status: 409, code: 'CONFLICT', message: 'Conflict' })
      ),
      true
    );
    assert.equal(
      shouldInvalidateOrderOnCancelError(
        new ApiError({ status: 422, code: 'VALIDATION_ERROR', message: 'Unprocessable' })
      ),
      true
    );
    assert.equal(
      shouldInvalidateOrderOnCancelError(
        new ApiError({ status: 500, code: 'SERVER_ERROR', message: 'Server error' })
      ),
      false
    );
    assert.equal(
      shouldInvalidateOrderOnCancelError(
        new ApiError({ status: 429, code: 'RATE_LIMITED', message: 'Too many requests' })
      ),
      false
    );
    assert.equal(
      shouldInvalidateOrderOnCancelError(
        new ApiError({ status: 0, code: 'NETWORK_ERROR', message: 'Network error' })
      ),
      false
    );
    assert.equal(
      shouldInvalidateOrderOnCancelError(
        new ApiError({ status: 0, code: 'TIMEOUT', message: 'Timeout' })
      ),
      false
    );
    assert.equal(shouldInvalidateOrderOnCancelError(new Error('Generic error')), false);
    assert.equal(shouldInvalidateOrderOnCancelError(null), false);
  });

  it('Phase 10.9.3 GAP-3 menjaga konsistensi timeline, payment eligibility, dan non-payable copy pada order failed/pending dengan late_settlement_detected', () => {
    for (const status of ['failed', 'pending'] as const) {
      const lateOrder = makeOrder({
        status,
        payment_status: status === 'failed' ? 'failed' : 'expired',
        top_up_status: null,
        late_settlement_detected: true,
        can_cancel: false,
      });

      const steps = buildOrderTimelineSteps(lateOrder);
      assert.equal(steps[1].state, 'warning');
      assert.equal(steps[1].statusText, 'Dilaporkan Diterima (Perlu Tinjauan)');
      assert.doesNotMatch(steps[1].statusText, /Kedaluwarsa/i);
      assert.equal(steps[2].state, 'warning');
      assert.equal(steps[3].state, 'waiting');

      const eligibility = getOrderPaymentEligibility(lateOrder);
      assert.equal(eligibility.canAttemptPayment, false);

      const nonPayable = getNonPayableOrderCopy(lateOrder);
      assert.ok(nonPayable !== null);
      assert.equal(nonPayable.variant, 'warning');
      assert.match(nonPayable.description, /rekonsiliasi manual/i);
      assert.match(nonPayable.description, /Jangan melakukan pembayaran ulang/i);

      assert.equal(isOrderCountdownEligible(lateOrder), false);
    }
  });
});
