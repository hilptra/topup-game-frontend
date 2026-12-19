import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  adminPaymentsService,
  buildAdminPaymentsQueryParams,
} from '@/features/admin/payments/services/admin-payments.service';
import {
  formatPaymentAmount,
  formatPaymentDateTime,
  formatPaymentMethodLabel,
  getAdminPaymentBadge,
  getReconciliationReasonMeta,
} from '@/features/admin/payments/utils/admin-payments';
import api from '@/lib/axios';
import { isPublicQueryKey, queryKeys } from '@/lib/query-keys';
import type { AdminPayment, AdminPaymentsApiResponse } from '@/types';

describe('Phase 7.3 Admin Payments Query Keys, Params, Service & Display', () => {
  it('queryKeys.admin.payments dan paymentDetail bersifat privat', () => {
    assert.equal(isPublicQueryKey(queryKeys.admin.paymentsRoot()), false);
    assert.equal(
      isPublicQueryKey(
        queryKeys.admin.payments({
          q: 'MID-123',
          status: 'challenged',
          payment_method: 'qris',
          needs_reconciliation: true,
          from: '2026-12-01',
          to: '2026-12-15',
          page: 2,
          per_page: 20,
        })
      ),
      false
    );
    assert.equal(isPublicQueryKey(queryKeys.admin.paymentDetail(9)), false);
  });

  it('buildAdminPaymentsQueryParams memetakan search, filter, tanggal, dan pagination', () => {
    const params = buildAdminPaymentsQueryParams({
      q: '  TX-ALPHA  ',
      status: 'paid',
      payment_method: 'bank_transfer',
      needs_reconciliation: true,
      from: '2026-12-01',
      to: '2026-12-15',
      page: 2,
      per_page: 25,
    });

    assert.deepEqual(params, {
      q: 'TX-ALPHA',
      status: 'paid',
      payment_method: 'bank_transfer',
      needs_reconciliation: true,
      from: '2026-12-01',
      to: '2026-12-15',
      page: 2,
      per_page: 25,
    });

    assert.deepEqual(
      buildAdminPaymentsQueryParams({
        from: 'invalid',
        needs_reconciliation: false,
      }),
      { needs_reconciliation: false }
    );
  });

  it('adminPaymentsService memanggil GET /admin/payments dan GET /admin/payments/{id} tanpa field sensitif', async () => {
    const originalGet = api.get;
    const calledUrls: string[] = [];

    const mockPayment: AdminPayment = {
      id: 42,
      order_id: 21,
      attempt_number: 2,
      payment_method: 'bank_transfer',
      midtrans_order_id: 'MID-42-2',
      midtrans_transaction_id: 'TX-42-2',
      amount: '58000.00',
      status: 'paid',
      provider_status: 'settlement',
      fraud_status: 'accept',
      has_snap_token: true,
      paid_at: '2026-12-15T10:00:00Z',
      snap_requested_at: '2026-12-15T09:58:00Z',
      snap_expires_at: '2026-12-15T10:58:00Z',
      needs_reconciliation: true,
      reconciliation_reason: 'late_settlement',
      order: {
        id: 21,
        order_number: 'ORD-21',
        status: 'expired',
        product_name_snapshot: '257 Diamonds',
        price_snapshot: '58000.00',
        game_account_id: '123456',
        game_server_id: null,
        customer: { id: 3, name: 'Buyer', email: 'buyer@example.com' },
        product: null,
      },
      order_attempts: [
        {
          id: 41,
          attempt_number: 1,
          payment_method: null,
          midtrans_order_id: 'MID-42-1',
          midtrans_transaction_id: null,
          amount: '58000.00',
          status: 'expired',
          provider_status: 'expire',
          fraud_status: null,
          paid_at: null,
          snap_expires_at: null,
          created_at: null,
        },
        {
          id: 42,
          attempt_number: 2,
          payment_method: 'bank_transfer',
          midtrans_order_id: 'MID-42-2',
          midtrans_transaction_id: 'TX-42-2',
          amount: '58000.00',
          status: 'paid',
          provider_status: 'settlement',
          fraud_status: 'accept',
          paid_at: '2026-12-15T10:00:00Z',
          snap_expires_at: '2026-12-15T10:58:00Z',
          created_at: '2026-12-15T09:58:00Z',
        },
      ],
      created_at: '2026-12-15T09:58:00Z',
      updated_at: '2026-12-15T10:00:00Z',
    };

    (api as unknown as { get: typeof api.get }).get = (async (url: string) => {
      calledUrls.push(url);
      if (url === '/admin/payments') {
        const listPayload: AdminPaymentsApiResponse = {
          data: [mockPayment],
          links: { first: null, last: null, prev: null, next: null },
          meta: {
            current_page: 1,
            from: 1,
            last_page: 1,
            links: [],
            path: '/api/admin/payments',
            per_page: 15,
            to: 1,
            total: 1,
            filters: {
              statuses: ['pending', 'paid', 'challenged'],
              payment_methods: ['bank_transfer', 'qris'],
            },
          },
        };
        return { data: listPayload };
      }

      return { data: { data: mockPayment } };
    }) as typeof api.get;

    try {
      const list = await adminPaymentsService.getPayments({ page: 1 });
      assert.equal(list.data.length, 1);
      assert.equal(list.data[0].has_snap_token, true);
      assert.equal('snap_token' in list.data[0], false);

      const detail = await adminPaymentsService.getPayment(42);
      assert.equal(detail.id, 42);
      assert.equal(detail.order_attempts?.length, 2);
      assert.equal('snap_token' in detail, false);
      assert.deepEqual(calledUrls, ['/admin/payments', '/admin/payments/42']);
    } finally {
      (api as unknown as { get: typeof api.get }).get = originalGet;
    }
  });

  it('badge, reconciliation reason, nullable fields, dan formatter nominal bekerja akurat', () => {
    const payment: AdminPayment = {
      id: 50,
      order_id: 30,
      attempt_number: 1,
      payment_method: null,
      midtrans_order_id: 'MID-50-1',
      midtrans_transaction_id: null,
      amount: '15000.50',
      status: 'challenged',
      provider_status: null,
      fraud_status: 'challenge',
      has_snap_token: false,
      paid_at: null,
      snap_requested_at: null,
      snap_expires_at: null,
      needs_reconciliation: true,
      reconciliation_reason: 'challenged',
      order: null,
      created_at: null,
      updated_at: null,
    };

    const badge = getAdminPaymentBadge(payment);
    assert.equal(badge.statusLabel, 'Menunggu Verifikasi');
    assert.equal(badge.reconciliationMeta?.label, 'Challenged (FDS)');
    assert.equal(getReconciliationReasonMeta(null).label, 'Perlu Rekonsiliasi');
    assert.equal(formatPaymentMethodLabel(null), '-');
    assert.equal(formatPaymentMethodLabel('bank_transfer'), 'Bank Transfer');
    assert.match(formatPaymentAmount(payment.amount), /15\.000,5/);
    assert.equal(formatPaymentDateTime(null), '-');
  });

  it('Phase 10.9.2 F-02 mengenali late_settlement_requires_review pada payment terminal cancelled, expired, dan failed', () => {
    for (const [paymentStatus, orderStatus] of [
      ['cancelled', 'cancelled'],
      ['expired', 'expired'],
      ['failed', 'failed'],
    ] as const) {
      const payment: AdminPayment = {
        id: 60,
        order_id: 40,
        attempt_number: 1,
        payment_method: 'qris',
        midtrans_order_id: `MID-60-${paymentStatus}`,
        midtrans_transaction_id: `TX-60-${paymentStatus}`,
        amount: '25000.00',
        status: paymentStatus,
        provider_status: 'late_settlement_requires_review',
        fraud_status: null,
        has_snap_token: false,
        paid_at: null,
        snap_requested_at: null,
        snap_expires_at: null,
        needs_reconciliation: true,
        reconciliation_reason: 'late_settlement',
        order: {
          id: 40,
          order_number: `ORD-40-${paymentStatus}`,
          status: orderStatus,
          product_name_snapshot: '86 Diamonds',
          price_snapshot: '25000.00',
          game_account_id: '123456',
          game_server_id: null,
          customer: null,
          product: null,
        },
        created_at: null,
        updated_at: null,
      };

      const badge = getAdminPaymentBadge(payment);
      assert.equal(badge.statusMeta.badgeVariant, 'warning');
      assert.equal(badge.statusLabel, 'Dilaporkan Diterima (Perlu Tinjauan)');
      assert.equal(badge.reconciliationMeta?.label, 'Late Settlement');
    }

    const lateMeta = getReconciliationReasonMeta('late_settlement');
    assert.match(lateMeta.description, /PAID/i);
    assert.match(lateMeta.description, /CANCELLED\/EXPIRED\/FAILED/i);
    assert.match(lateMeta.description, /late_settlement_requires_review/i);
  });
});
