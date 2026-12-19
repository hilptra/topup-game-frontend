import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { adminService } from '@/features/admin/services/admin.service';
import {
  buildAdminDashboardQueryParams,
  buildPresetRange,
  computePreviousComparisonRange,
  resolveAdminGuardDecision,
} from '@/features/admin/utils/admin-dashboard';
import api from '@/lib/axios';
import { isPublicQueryKey, queryKeys } from '@/lib/query-keys';
import type { AdminDashboardData } from '@/types';

describe('Phase 6A.3 Admin Guard, Query Keys & API Params', () => {
  it('resolveAdminGuardDecision mengarahkan guest ke login, customer ke home, dan mengizinkan admin', () => {
    assert.equal(
      resolveAdminGuardDecision({ isLoading: true, isAuthenticated: false, role: null }),
      'loading'
    );
    assert.equal(
      resolveAdminGuardDecision({ isLoading: false, isAuthenticated: false, role: null }),
      'redirect_login'
    );
    assert.equal(
      resolveAdminGuardDecision({ isLoading: false, isAuthenticated: true, role: 'customer' }),
      'redirect_customer'
    );
    assert.equal(
      resolveAdminGuardDecision({ isLoading: false, isAuthenticated: true, role: 'admin' }),
      'allow'
    );
  });

  it('queryKeys.admin.dashboard bersifat privat sehingga ikut dibersihkan saat logout/ganti akun', () => {
    const key = queryKeys.admin.dashboard({
      from: '2026-12-01',
      to: '2026-12-10',
      group_by: 'day',
    });
    assert.equal(isPublicQueryKey(key), false);
  });

  it('buildPresetRange, computePreviousComparisonRange, dan buildAdminDashboardQueryParams membentuk parameter API yang valid', () => {
    const refDate = new Date(2026, 11, 14);
    const range30 = buildPresetRange('30d', refDate);
    assert.equal(range30.to, '2026-12-14');
    assert.equal(range30.from, '2026-11-15');
    assert.equal(range30.group_by, 'day');

    const comp = computePreviousComparisonRange('2026-12-10', '2026-12-12');
    assert.deepEqual(comp, {
      compare_from: '2026-12-07',
      compare_to: '2026-12-09',
    });

    const params = buildAdminDashboardQueryParams({
      from: '2026-12-01',
      to: '2026-12-10',
      compare_from: '2026-11-21',
      group_by: 'week',
    });
    assert.deepEqual(params, {
      from: '2026-12-01',
      to: '2026-12-10',
      group_by: 'week',
    });
  });

  it('adminService.getDashboard memanggil GET /admin/dashboard dengan parameter terfilter', async () => {
    const originalGet = api.get.bind(api);
    let capturedUrl = '';
    let capturedParams: unknown = null;

    const sampleData: AdminDashboardData = {
      filters: {
        from: '2026-12-01',
        to: '2026-12-02',
        compare_from: null,
        compare_to: null,
        group_by: 'day',
        timezone: 'UTC',
      },
      total_orders: 0,
      orders_by_status: {
        pending: 0,
        paid: 0,
        processing: 0,
        success: 0,
        failed: 0,
        expired: 0,
        cancelled: 0,
      },
      total_revenue: '0.00',
      payments_needing_reconciliation: 0,
      top_ups_needing_reconciliation: 0,
      top_ups_by_status: {
        pending: 0,
        in_flight: 0,
        reconciling: 0,
        success: 0,
        failed: 0,
      },
      summary: {
        total_orders: 0,
        total_revenue: '0.00',
        successful_top_ups: 0,
        payments_needing_reconciliation: 0,
        top_ups_needing_reconciliation: 0,
        comparison: null,
      },
      charts: {
        revenue_over_time: [],
        transaction_trends: [],
        payment_comparison: {
          pending: 0,
          paid: 0,
          challenged: 0,
          failed: 0,
          cancelled: 0,
          expired: 0,
          refunded: 0,
        },
        top_up_trends: {
          pending: 0,
          in_flight: 0,
          reconciling: 0,
          success: 0,
          failed: 0,
        },
        best_selling_games: [],
        best_selling_products: [],
        order_status_distribution: {
          pending: 0,
          paid: 0,
          processing: 0,
          success: 0,
          failed: 0,
          expired: 0,
          cancelled: 0,
        },
      },
      widgets: {
        recent_orders: [],
        payment_status_summary: {
          pending: 0,
          paid: 0,
          challenged: 0,
          failed: 0,
          cancelled: 0,
          expired: 0,
          refunded: 0,
        },
        top_up_status_summary: {
          pending: 0,
          in_flight: 0,
          reconciling: 0,
          success: 0,
          failed: 0,
        },
        attention_items: { payments: [], top_ups: [] },
        best_selling_games: [],
        best_selling_products: [],
        recent_admin_activities: [],
      },
    };

    try {
      (api as unknown as { get: typeof api.get }).get = (async (
        url: string,
        config?: { params?: unknown }
      ) => {
        capturedUrl = url;
        capturedParams = config?.params;
        return { data: { data: sampleData } };
      }) as typeof api.get;

      const result = await adminService.getDashboard({
        from: '2026-12-01',
        to: '2026-12-02',
        group_by: 'day',
      });

      assert.equal(capturedUrl, '/admin/dashboard');
      assert.deepEqual(capturedParams, {
        from: '2026-12-01',
        to: '2026-12-02',
        group_by: 'day',
      });
      assert.equal(result.total_revenue, '0.00');
      assert.equal(result.charts.revenue_over_time.length, 0);
    } finally {
      (api as unknown as { get: typeof api.get }).get = originalGet;
    }
  });
});
