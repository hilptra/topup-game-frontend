import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildOrderDetailUrl,
  buildPostOrderPaymentUrl,
} from '@/features/orders/utils/checkout-navigation';
import {
  getOrderFailureNotice,
  getPaymentStatusMeta,
  getTopUpStatusMeta,
  isPaidButFulfillmentFailed,
} from '@/features/orders/utils/order-display';
import {
  ORDER_POLL_INTERVAL_MS,
  ORDER_POLL_MAX_DURATION_MS,
  getNextOrderPollInterval,
  isTransitionalOrder,
} from '@/features/orders/utils/order-polling';
import { getSafeRedirectPath } from '@/lib/form-errors';
import type { Order } from '@/types';

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 14,
    order_number: 'ORD-20261212-HMYNOU',
    product_name: '172 Diamonds',
    price: '38000.00',
    game_account_id: '123456789',
    game_server_id: '2001',
    status: 'pending',
    payment_status: null,
    top_up_status: null,
    failure_message: null,
    created_at: '2026-12-12T10:00:00Z',
    ...overrides,
  };
}

describe('Phase 4.6 Order Display & Status Separation', () => {
  it('memisahkan status payment paid dan top-up failed dengan pesan aman tanpa meminta bayar ulang', () => {
    const order = makeOrder({
      status: 'failed',
      payment_status: 'paid',
      top_up_status: 'failed',
      failure_message:
        'Pembayaran Anda telah diterima, namun pengiriman item top-up gagal diproses oleh provider.',
    });

    const paymentMeta = getPaymentStatusMeta(order);
    const topUpMeta = getTopUpStatusMeta(order);
    const notice = getOrderFailureNotice(order);

    assert.equal(paymentMeta.label, 'Lunas');
    assert.equal(paymentMeta.badgeVariant, 'success');
    assert.equal(topUpMeta.label, 'Top-Up Gagal');
    assert.equal(topUpMeta.badgeVariant, 'error');
    assert.equal(isPaidButFulfillmentFailed(order), true);
    assert.ok(notice !== null);
    assert.equal(notice.variant, 'error');
    assert.match(notice.title, /Pembayaran Diterima/i);
    assert.match(notice.title, /Top-Up Gagal/i);
  });

  it('tidak pernah menganggap payment paid sebagai top-up berhasil saat fulfillment masih pending/processing', () => {
    const order = makeOrder({
      status: 'processing',
      payment_status: 'paid',
      top_up_status: 'in_flight',
    });

    const paymentMeta = getPaymentStatusMeta(order);
    const topUpMeta = getTopUpStatusMeta(order);

    assert.equal(paymentMeta.label, 'Lunas');
    assert.equal(topUpMeta.label, 'Mengirim Item');
    assert.notEqual(topUpMeta.badgeVariant, 'success');
  });
});

describe('Phase 4.6 Smart Order Polling Policy', () => {
  it('mengaktifkan polling 3 detik untuk status transisional dan berhenti pada status terminal', () => {
    const startedAt = 1_000_000;

    for (const status of ['paid', 'processing'] as const) {
      const order = makeOrder({ status, payment_status: 'paid' });
      assert.equal(isTransitionalOrder(order), true);
      assert.equal(
        getNextOrderPollInterval({
          order,
          enabled: true,
          startedAt,
          now: startedAt + 5_000,
        }),
        ORDER_POLL_INTERVAL_MS
      );
    }

    for (const terminalStatus of ['success', 'failed', 'expired'] as const) {
      const order = makeOrder({
        status: terminalStatus,
        payment_status: terminalStatus === 'expired' ? 'expired' : 'paid',
        top_up_status: terminalStatus === 'success' ? 'success' : 'failed',
      });
      assert.equal(isTransitionalOrder(order, { includePendingPayment: true, forcePendingOrderPoll: true }), false);
      assert.equal(
        getNextOrderPollInterval({
          order,
          enabled: true,
          startedAt,
          now: startedAt + 5_000,
          includePendingPayment: true,
          forcePendingOrderPoll: true,
        }),
        false
      );
    }
  });

  it('menghentikan polling secara otomatis setelah melewati batas waktu maksimal 2 menit', () => {
    const startedAt = 1_000_000;
    const processingOrder = makeOrder({
      status: 'processing',
      payment_status: 'paid',
      top_up_status: 'reconciling',
    });

    assert.equal(
      getNextOrderPollInterval({
        order: processingOrder,
        enabled: true,
        startedAt,
        now: startedAt + ORDER_POLL_MAX_DURATION_MS - 1,
      }),
      ORDER_POLL_INTERVAL_MS
    );

    assert.equal(
      getNextOrderPollInterval({
        order: processingOrder,
        enabled: true,
        startedAt,
        now: startedAt + ORDER_POLL_MAX_DURATION_MS,
      }),
      false
    );
  });
});

describe('Phase 4.6 Checkout Redirect & Safe Auth Redirect', () => {
  it('mengarahkan checkout sukses ke /payment/[orderId] sambil mempertahankan slug game secara aman', () => {
    assert.equal(
      buildPostOrderPaymentUrl(14, 'mobile-legends'),
      '/payment/14?game=mobile-legends'
    );
    assert.equal(buildPostOrderPaymentUrl(14), '/payment/14');
    assert.equal(
      buildOrderDetailUrl(14, 'mobile-legends'),
      '/orders/14?game=mobile-legends'
    );
  });

  it('tetap menjaga safe redirect untuk alur autentikasi checkout dan payment', () => {
    assert.equal(
      getSafeRedirectPath('/payment/14?game=mobile-legends', '/orders'),
      '/payment/14?game=mobile-legends'
    );
    assert.equal(
      getSafeRedirectPath('/checkout?game=mobile-legends&product=5', '/'),
      '/checkout?game=mobile-legends&product=5'
    );
    assert.equal(getSafeRedirectPath('https://evil.com/phish', '/orders'), '/orders');
    assert.equal(getSafeRedirectPath('//evil.com', '/orders'), '/orders');
    assert.equal(getSafeRedirectPath('/login', '/orders'), '/orders');
  });
});
