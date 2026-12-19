import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  adminTopUpsService,
  buildAdminTopUpsQueryParams,
} from '@/features/admin/top-ups/services/admin-top-ups.service';
import {
  formatProviderLabel,
  formatTopUpDateTime,
  formatTopUpPrice,
  getAdminTopUpBadge,
  getTopUpReconciliationMeta,
} from '@/features/admin/top-ups/utils/admin-top-ups';
import { isSimulatedTopUp } from '@/features/orders/utils/order-display';
import api from '@/lib/axios';
import { isPublicQueryKey, queryKeys } from '@/lib/query-keys';
import type { AdminTopUp, AdminTopUpsApiResponse } from '@/types';

describe('Phase 7.5 Admin Top-Ups Query Keys, Params, Service & Display', () => {
  it('queryKeys.admin.topUps dan topUpDetail bersifat privat', () => {
    assert.equal(isPublicQueryKey(queryKeys.admin.topUpsRoot()), false);
    assert.equal(
      isPublicQueryKey(
        queryKeys.admin.topUps({
          q: 'REF-100',
          status: 'reconciling',
          provider: 'mock',
          reconciliation_required: true,
          from: '2026-12-01',
          to: '2026-12-15',
          page: 2,
          per_page: 20,
        })
      ),
      false
    );
    assert.equal(isPublicQueryKey(queryKeys.admin.topUpDetail(11)), false);
  });

  it('buildAdminTopUpsQueryParams memetakan search, filter, boolean reconciliation_required, tanggal, dan pagination', () => {
    const params = buildAdminTopUpsQueryParams({
      q: '  MOCK-REF  ',
      status: 'in_flight',
      provider: 'digiflazz',
      reconciliation_required: true,
      from: '2026-12-01',
      to: '2026-12-15',
      page: 2,
      per_page: 25,
    });

    assert.deepEqual(params, {
      q: 'MOCK-REF',
      status: 'in_flight',
      provider: 'digiflazz',
      reconciliation_required: true,
      from: '2026-12-01',
      to: '2026-12-15',
      page: 2,
      per_page: 25,
    });

    assert.deepEqual(
      buildAdminTopUpsQueryParams({
        from: 'invalid',
        reconciliation_required: false,
      }),
      { reconciliation_required: false }
    );
  });

  it('adminTopUpsService memanggil GET /admin/top-ups dan GET /admin/top-ups/{id} tanpa field sensitif', async () => {
    const originalGet = api.get;
    const calledUrls: string[] = [];

    const mockTx: AdminTopUp = {
      id: 77,
      order_id: 35,
      provider: 'mock',
      provider_reference_id: 'MOCK-77',
      status: 'success',
      attempt_count: 1,
      submitted_at: '2026-12-15T10:00:00Z',
      reconciliation_required: false,
      needs_reconciliation: false,
      reconciliation_reason: null,
      order: {
        id: 35,
        order_number: 'ORD-35',
        status: 'success',
        product_name_snapshot: '86 Diamonds',
        price_snapshot: '20000.00',
        game_account_id: '123456',
        game_server_id: '1001',
        customer: { id: 4, name: 'Player', email: 'player@example.com' },
        product: {
          id: 1,
          name: '86 Diamonds',
          game: { id: 1, name: 'Mobile Legends', slug: 'mobile-legends' },
        },
        latest_payment: {
          id: 99,
          status: 'paid',
          payment_method: 'qris',
          midtrans_order_id: 'MID-35-1',
          paid_at: '2026-12-15T09:59:00Z',
        },
      },
      created_at: '2026-12-15T09:59:30Z',
      updated_at: '2026-12-15T10:00:00Z',
    };

    (api as unknown as { get: typeof api.get }).get = (async (url: string) => {
      calledUrls.push(url);
      if (url === '/admin/top-ups') {
        const listPayload: AdminTopUpsApiResponse = {
          data: [mockTx],
          links: { first: null, last: null, prev: null, next: null },
          meta: {
            current_page: 1,
            from: 1,
            last_page: 1,
            links: [],
            path: '/api/admin/top-ups',
            per_page: 15,
            to: 1,
            total: 1,
            filters: {
              statuses: ['pending', 'in_flight', 'reconciling', 'success', 'failed'],
              providers: ['mock'],
            },
          },
        };
        return { data: listPayload };
      }

      return { data: { data: mockTx } };
    }) as typeof api.get;

    try {
      const list = await adminTopUpsService.getTopUps({ page: 1 });
      assert.equal(list.data.length, 1);
      assert.equal('request_payload' in list.data[0], false);
      assert.equal('response_payload' in list.data[0], false);
      assert.equal('idempotency_key' in list.data[0], false);

      const detail = await adminTopUpsService.getTopUp(77);
      assert.equal(detail.id, 77);
      assert.equal(detail.order?.latest_payment?.status, 'paid');
      assert.equal('snap_token' in (detail.order?.latest_payment ?? {}), false);
      assert.deepEqual(calledUrls, ['/admin/top-ups', '/admin/top-ups/77']);
    } finally {
      (api as unknown as { get: typeof api.get }).get = originalGet;
    }
  });

  it('status badge, reconciliation badge, nullable fields, dan formatter bekerja aman', () => {
    const tx: AdminTopUp = {
      id: 88,
      order_id: 40,
      provider: 'mock_provider',
      provider_reference_id: null,
      status: 'reconciling',
      attempt_count: 2,
      submitted_at: null,
      reconciliation_required: true,
      needs_reconciliation: true,
      reconciliation_reason: 'reconciliation_required',
      order: null,
      created_at: null,
      updated_at: null,
    };

    const badge = getAdminTopUpBadge(tx);
    assert.equal(badge.statusLabel, 'Memverifikasi Provider');
    assert.equal(badge.reconciliationMeta?.label, 'Wajib Rekonsiliasi');
    assert.equal(getTopUpReconciliationMeta('reconciling').label, 'Sedang Rekonsiliasi');
    assert.equal(getTopUpReconciliationMeta(null).label, 'Perlu Rekonsiliasi');
    assert.equal(formatProviderLabel('mock_provider'), 'Mock Provider');
    assert.equal(formatProviderLabel(null), '-');
    assert.equal(formatTopUpDateTime(null), '-');
    assert.match(formatTopUpPrice('28000.00'), /28\.000/);
  });

  it('isSimulatedTopUp membedakan AdminTopUp simulasi, non-simulasi, dan historis secara ketat', () => {
    const baseTx: AdminTopUp = {
      id: 90,
      order_id: 50,
      provider: 'mock',
      provider_reference_id: 'MOCK-90',
      status: 'success',
      attempt_count: 1,
      submitted_at: null,
      reconciliation_required: false,
      needs_reconciliation: false,
      reconciliation_reason: null,
      order: null,
      created_at: null,
      updated_at: null,
    };

    const simTx: AdminTopUp = { ...baseTx, is_simulated: true, environment: 'demo' };
    const realTx: AdminTopUp = { ...baseTx, is_simulated: false, environment: null };
    const demoEnvOnlyTx: AdminTopUp = { ...baseTx, environment: 'demo' };

    assert.equal(isSimulatedTopUp(simTx), true);
    assert.equal(isSimulatedTopUp(realTx), false);
    assert.equal(isSimulatedTopUp(demoEnvOnlyTx), false);
    assert.equal(isSimulatedTopUp(baseTx), false);
  });
});
