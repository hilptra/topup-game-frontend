import assert from 'node:assert/strict';
import test from 'node:test';
import api from '@/lib/axios';
import { isPublicQueryKey, queryKeys } from '@/lib/query-keys';
import {
  adminUsersService,
  buildAdminUsersQueryParams,
} from '@/features/admin/users/services/admin-users.service';
import {
  formatDecimalIdr,
  formatUserDateTime,
  getUserRoleMeta,
  getUserVerificationMeta,
  safeCount,
} from '@/features/admin/users/utils/admin-users';

test('admin users query keys are non-public and structured', () => {
  const listKey = queryKeys.admin.users({ role: 'customer', verified: true, page: 1 });
  const detailKey = queryKeys.admin.userDetail(42);

  assert.equal(isPublicQueryKey(queryKeys.admin.usersRoot()), false);
  assert.equal(isPublicQueryKey(queryKeys.admin.usersListRoot()), false);
  assert.equal(isPublicQueryKey(listKey), false);
  assert.equal(isPublicQueryKey(detailKey), false);
  assert.deepEqual(detailKey, ['admin', 'users', 'detail', 42]);
});

test('buildAdminUsersQueryParams includes validated filters and boolean verified flag', () => {
  const params = buildAdminUsersQueryParams({
    q: '  alice@example.com  ',
    role: 'customer',
    verified: false,
    from: '2026-12-01',
    to: '2026-12-15',
    page: 2,
    per_page: 25,
  });

  assert.deepEqual(params, {
    q: 'alice@example.com',
    role: 'customer',
    verified: false,
    from: '2026-12-01',
    to: '2026-12-15',
    page: 2,
    per_page: 25,
  });

  assert.deepEqual(buildAdminUsersQueryParams({ q: '   ' }), {});
});

test('adminUsersService fetches paginated users and user detail without mutating fields', async () => {
  const originalGet = api.get;
  const calls: Array<{ url: string; params?: Record<string, unknown> }> = [];

  (api as unknown as { get: typeof api.get }).get = (async (
    url: string,
    config?: { params?: Record<string, unknown> },
  ) => {
    calls.push({ url, params: config?.params });

    if (url === '/admin/users') {
      return {
        data: {
          data: [
            {
              id: 7,
              name: 'Hilmy',
              email: 'hilmy@example.com',
              role: 'customer',
              is_verified: true,
              email_verified_at: '2026-12-10T09:00:00Z',
              orders_count: 3,
              paid_orders_count: 2,
              completed_orders_count: 2,
              total_spending: '150000.00',
              created_at: '2026-12-01T08:00:00Z',
              updated_at: '2026-12-10T09:00:00Z',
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
              roles: ['customer', 'admin'],
            },
          },
        },
      };
    }

    return {
      data: {
        data: {
          id: 7,
          name: 'Hilmy',
          email: 'hilmy@example.com',
          role: 'customer',
          is_verified: false,
          email_verified_at: null,
          orders_count: 0,
          paid_orders_count: 0,
          completed_orders_count: 0,
          total_spending: '0.00',
          created_at: '2026-12-01T08:00:00Z',
          updated_at: '2026-12-01T08:00:00Z',
        },
      },
    };
  }) as typeof api.get;

  try {
    const listResponse = await adminUsersService.getUsers({
      q: 'hilmy',
      role: 'customer',
      verified: true,
      page: 1,
    });

    assert.equal(listResponse.data.length, 1);
    assert.equal(listResponse.data[0].total_spending, '150000.00');
    assert.deepEqual(listResponse.meta.filters.roles, ['customer', 'admin']);
    assert.equal(calls[0].url, '/admin/users');
    assert.deepEqual(calls[0].params, {
      q: 'hilmy',
      role: 'customer',
      verified: true,
      page: 1,
    });

    const detail = await adminUsersService.getUser(7);
    assert.equal(detail.id, 7);
    assert.equal(detail.is_verified, false);
    assert.equal(detail.email_verified_at, null);
    assert.equal(calls[1].url, '/admin/users/7');
  } finally {
    (api as unknown as { get: typeof api.get }).get = originalGet;
  }
});

test('formatDecimalIdr formats decimal strings without floating-point rounding errors', () => {
  assert.equal(formatDecimalIdr('0.00'), 'Rp 0');
  assert.equal(formatDecimalIdr('150000.00'), 'Rp 150.000');
  assert.equal(formatDecimalIdr('9999999999999999.00'), 'Rp 9.999.999.999.999.999');
  assert.equal(formatDecimalIdr('12500.50'), 'Rp 12.500,50');
  assert.equal(formatDecimalIdr(null), 'Rp 0');
  assert.equal(formatDecimalIdr(undefined), 'Rp 0');
  assert.equal(formatDecimalIdr(''), 'Rp 0');
  assert.equal(formatDecimalIdr('invalid'), 'invalid');
});

test('role, verification, date, and count helpers handle null and edge cases cleanly', () => {
  assert.deepEqual(getUserRoleMeta('admin'), {
    label: 'Admin',
    badgeVariant: 'primary',
  });
  assert.deepEqual(getUserRoleMeta('customer'), {
    label: 'Customer',
    badgeVariant: 'neutral',
  });

  assert.deepEqual(getUserVerificationMeta(true), {
    label: 'Terverifikasi',
    badgeVariant: 'success',
  });
  assert.deepEqual(getUserVerificationMeta(false), {
    label: 'Belum Verifikasi',
    badgeVariant: 'warning',
  });

  assert.equal(formatUserDateTime(null), '-');
  assert.equal(formatUserDateTime(undefined), '-');
  assert.equal(safeCount(undefined), 0);
  assert.equal(safeCount(null), 0);
  assert.equal(safeCount(12), 12);
});
