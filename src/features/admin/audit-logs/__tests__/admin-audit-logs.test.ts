import assert from 'node:assert/strict';
import test from 'node:test';
import api from '@/lib/axios';
import { isPublicQueryKey, queryKeys } from '@/lib/query-keys';
import {
  adminAuditLogsService,
  buildAdminAuditLogsQueryParams,
} from '@/features/admin/audit-logs/services/admin-audit-logs.service';
import {
  formatAuditDateTime,
  formatAuditTarget,
  formatMetadataValue,
  getAuditActionMeta,
  hasDisplayableMetadata,
} from '@/features/admin/audit-logs/utils/admin-audit-logs';

test('admin audit logs query keys are non-public and structured', () => {
  const listKey = queryKeys.admin.auditLogs({
    q: 'product',
    action: 'product.updated',
    admin_user_id: 2,
    target_type: 'product',
    page: 1,
  });

  assert.equal(isPublicQueryKey(queryKeys.admin.auditLogsRoot()), false);
  assert.equal(isPublicQueryKey(queryKeys.admin.auditLogsListRoot()), false);
  assert.equal(isPublicQueryKey(listKey), false);
});

test('buildAdminAuditLogsQueryParams normalizes filters and caps per_page at 50', () => {
  const params = buildAdminAuditLogsQueryParams({
    q: '  game.created  ',
    action: 'game.created',
    admin_user_id: 5,
    target_type: 'game',
    from: '2026-12-01',
    to: '2026-12-15',
    page: 2,
    per_page: 200,
  });

  assert.deepEqual(params, {
    q: 'game.created',
    action: 'game.created',
    admin_user_id: 5,
    target_type: 'game',
    from: '2026-12-01',
    to: '2026-12-15',
    page: 2,
    per_page: 50,
  });

  assert.deepEqual(buildAdminAuditLogsQueryParams({ q: '   ' }), {});
});

test('adminAuditLogsService fetches paginated audit logs and propagates errors', async () => {
  const originalGet = api.get;
  const calls: Array<{ url: string; params?: Record<string, unknown> }> = [];

  (api as unknown as { get: typeof api.get }).get = (async (
    url: string,
    config?: { params?: Record<string, unknown> },
  ) => {
    calls.push({ url, params: config?.params });

    if (config?.params?.action === 'trigger.error') {
      throw new Error('Request failed');
    }

    return {
      data: {
        data: [
          {
            id: 12,
            action: 'product.updated',
            description: 'Memperbarui produk Diamond 100.',
            target_type: 'product',
            target_id: 44,
            admin_user: {
              id: 1,
              name: 'Admin Utama',
              email: 'admin@example.com',
            },
            ip_address: '127.0.0.1',
            metadata: {
              changed_fields: ['price'],
              before: { price: '10000.00' },
              after: { price: '12000.00' },
            },
            created_at: '2026-12-15T10:00:00Z',
          },
        ],
        meta: {
          current_page: 1,
          from: 1,
          last_page: 1,
          per_page: 15,
          to: 1,
          total: 1,
          filters: {
            actions: ['product.updated'],
            target_types: ['product'],
            admins: [
              { id: 1, name: 'Admin Utama', email: 'admin@example.com' },
            ],
          },
        },
      },
    };
  }) as typeof api.get;

  try {
    const response = await adminAuditLogsService.getAuditLogs({
      action: 'product.updated',
      page: 1,
    });

    assert.equal(response.data.length, 1);
    assert.equal(response.data[0].action, 'product.updated');
    assert.deepEqual(response.meta.filters.actions, ['product.updated']);
    assert.equal(calls[0].url, '/admin/audit-logs');
    assert.deepEqual(calls[0].params, { action: 'product.updated', page: 1 });

    await assert.rejects(
      () => adminAuditLogsService.getAuditLogs({ action: 'trigger.error' }),
      /Request failed/,
    );
  } finally {
    (api as unknown as { get: typeof api.get }).get = originalGet;
  }
});

test('action badge, target, date, and metadata formatters handle nested and null values safely', () => {
  assert.deepEqual(getAuditActionMeta('game.created'), {
    label: 'game.created',
    badgeVariant: 'success',
  });
  assert.deepEqual(getAuditActionMeta('product.deleted'), {
    label: 'product.deleted',
    badgeVariant: 'error',
  });
  assert.deepEqual(getAuditActionMeta('game.status_updated'), {
    label: 'game.status_updated',
    badgeVariant: 'warning',
  });
  assert.deepEqual(getAuditActionMeta('product.updated'), {
    label: 'product.updated',
    badgeVariant: 'primary',
  });
  assert.deepEqual(getAuditActionMeta('custom.event'), {
    label: 'custom.event',
    badgeVariant: 'neutral',
  });

  assert.equal(formatAuditTarget('product', 44), 'product #44');
  assert.equal(formatAuditTarget('game', null), 'game');
  assert.equal(formatAuditTarget(null, 9), '#9');
  assert.equal(formatAuditTarget(null, null), '-');

  assert.equal(hasDisplayableMetadata(null), false);
  assert.equal(hasDisplayableMetadata({}), false);
  assert.equal(hasDisplayableMetadata({ changed_fields: ['name'] }), true);

  assert.equal(formatMetadataValue(null), 'null');
  assert.equal(formatMetadataValue(true), 'true');
  assert.equal(formatMetadataValue(42), '42');
  assert.equal(formatMetadataValue('ok'), 'ok');
  const nestedFormatted = formatMetadataValue({ nested: { active: true } });
  assert.equal(nestedFormatted.includes('[object Object]'), false);
  assert.equal(nestedFormatted.includes('"active": true'), true);

  assert.equal(formatAuditDateTime(null), '-');
});
