import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  adminOrdersService,
  buildAdminOrdersQueryParams,
} from '@/features/admin/orders/services/admin-orders.service';
import {
  formatCancellationReasonLabel,
  formatOrderDateTime,
  formatOrderPrice,
  getAdminOrderBadges,
  hasAdminOrderLateSettlement,
} from '@/features/admin/orders/utils/admin-orders';
import { isSimulatedTopUp } from '@/features/orders/utils/order-display';
import api from '@/lib/axios';
import { isPublicQueryKey, queryKeys } from '@/lib/query-keys';
import type { AdminOrder, AdminOrderTopUpTransaction, AdminOrdersApiResponse } from '@/types';

describe('Phase 6D.5 Admin Orders Query Keys, Params, Service & Display', () => {
  it('queryKeys.admin.orders dan orderDetail bersifat privat', () => {
    assert.equal(isPublicQueryKey(queryKeys.admin.ordersRoot()), false);
    assert.equal(
      isPublicQueryKey(
        queryKeys.admin.orders({
          q: 'ORD-100',
          status: 'paid',
          payment_status: 'paid',
          top_up_status: 'reconciling',
          needs_reconciliation: true,
          from: '2026-12-01',
          to: '2026-12-15',
          page: 2,
          per_page: 20,
        })
      ),
      false
    );
    assert.equal(isPublicQueryKey(queryKeys.admin.orderDetail(14)), false);
  });

  it('buildAdminOrdersQueryParams memetakan search, status, reconciliation boolean, tanggal, dan pagination', () => {
    const params = buildAdminOrdersQueryParams({
      q: '  ORD-999  ',
      status: 'processing',
      payment_status: 'paid',
      top_up_status: 'reconciling',
      needs_reconciliation: true,
      from: '2026-12-01',
      to: '2026-12-15',
      page: 3,
      per_page: 25,
    });

    assert.deepEqual(params, {
      q: 'ORD-999',
      status: 'processing',
      payment_status: 'paid',
      top_up_status: 'reconciling',
      needs_reconciliation: true,
      from: '2026-12-01',
      to: '2026-12-15',
      page: 3,
      per_page: 25,
    });

    const invalidDate = buildAdminOrdersQueryParams({
      from: '15-12-2026',
      needs_reconciliation: false,
    });
    assert.deepEqual(invalidDate, {
      needs_reconciliation: false,
    });
  });

  it('adminOrdersService memanggil GET /admin/orders dan GET /admin/orders/{id} tanpa field mutasi', async () => {
    const originalGet = api.get;
    const calledUrls: string[] = [];

    const mockOrder: AdminOrder = {
      id: 14,
      order_number: 'ORD-14',
      status: 'success',
      game_account_id: '123456',
      game_server_id: '1001',
      product_name_snapshot: '86 Diamonds',
      price_snapshot: '20000.00',
      customer: { id: 2, name: 'Test Customer', email: 'cust@example.com' },
      product: {
        id: 1,
        name: '86 Diamonds (Current)',
        game: { id: 1, name: 'Mobile Legends', slug: 'mobile-legends' },
      },
      latest_payment: {
        attempt_number: 1,
        payment_method: 'qris',
        midtrans_order_id: 'PAY-14-1',
        midtrans_transaction_id: 'TX-14',
        amount: '20000.00',
        status: 'paid',
        provider_status: 'settlement',
        fraud_status: 'accept',
        paid_at: '2026-12-14T10:00:00Z',
        snap_expires_at: null,
        created_at: '2026-12-14T09:59:00Z',
      },
      payments: [
        {
          attempt_number: 1,
          payment_method: 'qris',
          midtrans_order_id: 'PAY-14-1',
          midtrans_transaction_id: 'TX-14',
          amount: '20000.00',
          status: 'paid',
          provider_status: 'settlement',
          fraud_status: 'accept',
          paid_at: '2026-12-14T10:00:00Z',
          snap_expires_at: null,
          created_at: '2026-12-14T09:59:00Z',
        },
      ],
      top_up_transaction: {
        provider: 'mock',
        provider_reference_id: 'MOCK-14',
        status: 'success',
        attempt_count: 1,
        submitted_at: '2026-12-14T10:01:00Z',
        reconciliation_required: false,
      },
      needs_reconciliation: false,
      created_at: '2026-12-14T09:58:00Z',
      updated_at: '2026-12-14T10:01:00Z',
    };

    (api as unknown as { get: typeof api.get }).get = (async (url: string) => {
      calledUrls.push(url);
      if (url === '/admin/orders') {
        const listPayload: AdminOrdersApiResponse = {
          data: [mockOrder],
          links: { first: null, last: null, prev: null, next: null },
          meta: {
            current_page: 1,
            from: 1,
            last_page: 1,
            links: [],
            path: '/api/admin/orders',
            per_page: 15,
            to: 1,
            total: 1,
            filters: {
              order_statuses: ['pending', 'success'],
              payment_statuses: ['pending', 'paid'],
              top_up_statuses: ['pending', 'success'],
            },
          },
        };
        return { data: listPayload };
      }

      return { data: { data: mockOrder } };
    }) as typeof api.get;

    try {
      const list = await adminOrdersService.getOrders({ page: 1 });
      assert.equal(list.data.length, 1);
      assert.equal(list.data[0].product_name_snapshot, '86 Diamonds');

      const detail = await adminOrdersService.getOrder(14);
      assert.equal(detail.id, 14);
      assert.equal(detail.payments?.length, 1);
      assert.equal('snap_token' in (detail.latest_payment ?? {}), false);
      assert.equal(
        'request_payload' in (detail.top_up_transaction ?? {}),
        false
      );
      assert.deepEqual(calledUrls, ['/admin/orders', '/admin/orders/14']);
    } finally {
      (api as unknown as { get: typeof api.get }).get = originalGet;
    }
  });

  it('getAdminOrderBadges dan formatter menampilkan status, harga snapshot, dan tanggal dengan aman', () => {
    const order: AdminOrder = {
      id: 21,
      order_number: 'ORD-21',
      status: 'processing',
      game_account_id: '778899',
      game_server_id: null,
      product_name_snapshot: 'Weekly Diamond Pass',
      price_snapshot: '28000.00',
      latest_payment: {
        attempt_number: 1,
        payment_method: 'qris',
        midtrans_order_id: 'PAY-21-1',
        midtrans_transaction_id: null,
        amount: '28000.00',
        status: 'paid',
        provider_status: null,
        fraud_status: null,
        paid_at: null,
        snap_expires_at: null,
        created_at: null,
      },
      top_up_transaction: {
        provider: 'mock',
        provider_reference_id: null,
        status: 'reconciling',
        attempt_count: 1,
        submitted_at: null,
        reconciliation_required: true,
      },
      needs_reconciliation: true,
      created_at: '2026-12-14T10:00:00Z',
      updated_at: null,
    };

    const badges = getAdminOrderBadges(order);
    assert.equal(badges.orderMeta.label, 'Top-Up Diproses');
    assert.equal(badges.paymentMeta?.label, 'Lunas');
    assert.equal(badges.topUpMeta?.label, 'Memverifikasi Provider');
    assert.match(formatOrderPrice(order.price_snapshot), /28\.000/);
    assert.notEqual(formatOrderDateTime(order.created_at), '-');
    assert.equal(formatOrderDateTime(null), '-');
  });

  it('isSimulatedTopUp membedakan admin order simulasi, non-simulasi, dan historis tanpa false positive', () => {
    const simTx: AdminOrderTopUpTransaction = {
      provider: 'mock',
      provider_reference_id: 'MOCK-1',
      status: 'success',
      is_simulated: true,
      environment: 'demo',
      attempt_count: 1,
      submitted_at: null,
      reconciliation_required: false,
    };
    const realTx: AdminOrderTopUpTransaction = {
      provider: 'iak',
      provider_reference_id: 'IAK-1',
      status: 'success',
      is_simulated: false,
      environment: null,
      attempt_count: 1,
      submitted_at: null,
      reconciliation_required: false,
    };
    const historicalTx: AdminOrderTopUpTransaction = {
      provider: 'mock',
      provider_reference_id: 'MOCK-OLD',
      status: 'success',
      environment: 'demo',
      attempt_count: 1,
      submitted_at: null,
      reconciliation_required: false,
    };

    assert.equal(isSimulatedTopUp(simTx), true);
    assert.equal(isSimulatedTopUp(realTx), false);
    assert.equal(isSimulatedTopUp(historicalTx), false);
  });

  it('Phase 10.9.2 F-02 mendeteksi late_settlement_requires_review di seluruh payment attempts dan menampilkan warning badge', () => {
    const orderWithEarlierLateAttempt: AdminOrder = {
      id: 99,
      order_number: 'ORD-LATE-MULTI',
      status: 'cancelled',
      game_account_id: '123456',
      game_server_id: null,
      product_name_snapshot: '86 Diamonds',
      price_snapshot: '20000.00',
      latest_payment: {
        attempt_number: 2,
        payment_method: null,
        midtrans_order_id: 'ORD-LATE-MULTI-2',
        midtrans_transaction_id: null,
        amount: '20000.00',
        status: 'failed',
        provider_status: 'gateway_error',
        fraud_status: null,
        paid_at: null,
        snap_expires_at: null,
        created_at: '2026-12-18T10:05:00Z',
      },
      payments: [
        {
          attempt_number: 1,
          payment_method: 'qris',
          midtrans_order_id: 'ORD-LATE-MULTI-1',
          midtrans_transaction_id: 'TX-LATE-1',
          amount: '20000.00',
          status: 'cancelled',
          provider_status: 'late_settlement_requires_review',
          fraud_status: null,
          paid_at: null,
          snap_expires_at: null,
          created_at: '2026-12-18T10:00:00Z',
        },
        {
          attempt_number: 2,
          payment_method: null,
          midtrans_order_id: 'ORD-LATE-MULTI-2',
          midtrans_transaction_id: null,
          amount: '20000.00',
          status: 'failed',
          provider_status: 'gateway_error',
          fraud_status: null,
          paid_at: null,
          snap_expires_at: null,
          created_at: '2026-12-18T10:05:00Z',
        },
      ],
      top_up_transaction: null,
      needs_reconciliation: true,
      expires_at: '2026-12-18T10:15:00Z',
      cancelled_at: '2026-12-18T10:02:00Z',
      cancellation_reason: 'customer_cancelled',
      created_at: '2026-12-18T10:00:00Z',
      updated_at: '2026-12-18T10:06:00Z',
    };

    assert.equal(hasAdminOrderLateSettlement(orderWithEarlierLateAttempt), true);

    const badges = getAdminOrderBadges(orderWithEarlierLateAttempt);
    assert.equal(badges.hasLateSettlement, true);
    assert.equal(badges.paymentMeta?.label, 'Dilaporkan Diterima (Perlu Tinjauan)');
    assert.equal(badges.paymentMeta?.badgeVariant, 'warning');
    assert.equal(badges.topUpMeta?.label, 'Perlu Rekonsiliasi');
    assert.equal(badges.topUpMeta?.badgeVariant, 'warning');

    assert.equal(formatCancellationReasonLabel('customer_cancelled'), 'Dibatalkan Pelanggan');
    assert.equal(
      formatCancellationReasonLabel('payment_expired'),
      'Batas Waktu Pembayaran Berakhir'
    );
    assert.equal(formatCancellationReasonLabel(null), '-');
    assert.equal(formatCancellationReasonLabel('custom_reason'), 'custom_reason');
  });
});
