import type { QueryClient, QueryKey } from '@tanstack/react-query';
import {
  isProductType,
  normalizeFilterText,
} from '@/features/catalog/utils/catalog-filters';
import type {
  AdminAuditLogsQueryParams,
  AdminDashboardQueryParams,
  AdminGamesQueryParams,
  AdminOrdersQueryParams,
  AdminPaymentsQueryParams,
  AdminProductsQueryParams,
  AdminTopUpsQueryParams,
  AdminUsersQueryParams,
  GameDetailQueryParams,
  GamesQueryParams,
  OrdersQueryParams,
  ProductsQueryParams,
} from '@/types';

/**
 * Explicit allowlist of public catalog query namespaces that do not contain
 * user-specific data and may remain cached across session changes.
 * Every other query key is treated as private and cleared on account switch/logout.
 */
const PUBLIC_QUERY_NAMESPACES = new Set<string>(['public', 'games', 'products']);

function normalizePositiveInt(value?: number): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : null;
}

function normalizeSort(sort?: GameDetailQueryParams['sort']): 'price_asc' | 'price_desc' | null {
  return sort === 'price_asc' || sort === 'price_desc' ? sort : null;
}

export const queryKeys = {
  public: {
    gamesRoot: () => ['public', 'games', 'list'] as const,
    games: (params?: GamesQueryParams) =>
      [
        'public',
        'games',
        'list',
        {
          q: normalizeFilterText(params?.q) ?? null,
          platform: normalizeFilterText(params?.platform) ?? null,
          genre: normalizeFilterText(params?.genre) ?? null,
          tag: normalizeFilterText(params?.tag) ?? null,
          page: normalizePositiveInt(params?.page),
          per_page: normalizePositiveInt(params?.per_page),
        },
      ] as const,
    gameDetailRoot: (slug: string) => ['public', 'games', 'detail', slug] as const,
    gameDetail: (slug: string, params?: GameDetailQueryParams) =>
      [
        'public',
        'games',
        'detail',
        slug,
        {
          q: normalizeFilterText(params?.q) ?? null,
          product_type: isProductType(params?.product_type) ? params.product_type : null,
          sort: normalizeSort(params?.sort),
        },
      ] as const,
    products: (params?: ProductsQueryParams) =>
      [
        'public',
        'products',
        {
          game_id: normalizePositiveInt(params?.game_id),
          q: normalizeFilterText(params?.q) ?? null,
          product_type: isProductType(params?.product_type) ? params.product_type : null,
          sort: normalizeSort(params?.sort),
          page: normalizePositiveInt(params?.page),
          per_page: normalizePositiveInt(params?.per_page),
        },
      ] as const,
  },
  private: {
    me: () => ['auth', 'me'] as const,
    orders: () => ['orders'] as const,
    ordersListRoot: () => ['orders', 'list'] as const,
    ordersList: (params?: OrdersQueryParams) =>
      [
        'orders',
        'list',
        {
          page: params?.page ?? 1,
          per_page: params?.per_page ?? 15,
        },
      ] as const,
    orderDetail: (orderId: number) => ['orders', 'detail', orderId] as const,
    invalidOrderDetail: () => ['orders', 'detail', 'invalid'] as const,
  },
  admin: {
    root: () => ['admin'] as const,
    dashboard: (params?: AdminDashboardQueryParams) =>
      [
        'admin',
        'dashboard',
        {
          from: params?.from ?? null,
          to: params?.to ?? null,
          compare_from: params?.compare_from ?? null,
          compare_to: params?.compare_to ?? null,
          group_by: params?.group_by ?? null,
        },
      ] as const,
    gamesRoot: () => ['admin', 'games'] as const,
    gamesListRoot: () => ['admin', 'games', 'list'] as const,
    games: (params?: AdminGamesQueryParams) =>
      [
        'admin',
        'games',
        'list',
        {
          q: normalizeFilterText(params?.q) ?? null,
          is_active:
            typeof params?.is_active === 'boolean' ? params.is_active : null,
          platform: normalizeFilterText(params?.platform) ?? null,
          genre: normalizeFilterText(params?.genre) ?? null,
          tag: normalizeFilterText(params?.tag) ?? null,
          page: normalizePositiveInt(params?.page) ?? 1,
          per_page: normalizePositiveInt(params?.per_page) ?? 15,
        },
      ] as const,
    gameDetail: (id: number) => ['admin', 'games', 'detail', id] as const,
    productsRoot: () => ['admin', 'products'] as const,
    productsListRoot: () => ['admin', 'products', 'list'] as const,
    products: (params?: AdminProductsQueryParams) =>
      [
        'admin',
        'products',
        'list',
        {
          q: normalizeFilterText(params?.q) ?? null,
          game_id: normalizePositiveInt(params?.game_id),
          product_type: isProductType(params?.product_type)
            ? params.product_type
            : null,
          is_active:
            typeof params?.is_active === 'boolean' ? params.is_active : null,
          sort: normalizeSort(params?.sort),
          page: normalizePositiveInt(params?.page) ?? 1,
          per_page: normalizePositiveInt(params?.per_page) ?? 15,
        },
      ] as const,
    productDetail: (id: number) => ['admin', 'products', 'detail', id] as const,
    ordersRoot: () => ['admin', 'orders'] as const,
    ordersListRoot: () => ['admin', 'orders', 'list'] as const,
    orders: (params?: AdminOrdersQueryParams) =>
      [
        'admin',
        'orders',
        'list',
        {
          q: normalizeFilterText(params?.q) ?? null,
          status: params?.status ?? null,
          payment_status: params?.payment_status ?? null,
          top_up_status: params?.top_up_status ?? null,
          needs_reconciliation:
            typeof params?.needs_reconciliation === 'boolean'
              ? params.needs_reconciliation
              : null,
          from: normalizeFilterText(params?.from) ?? null,
          to: normalizeFilterText(params?.to) ?? null,
          page: normalizePositiveInt(params?.page) ?? 1,
          per_page: normalizePositiveInt(params?.per_page) ?? 15,
        },
      ] as const,
    orderDetail: (id: number) => ['admin', 'orders', 'detail', id] as const,
    paymentsRoot: () => ['admin', 'payments'] as const,
    paymentsListRoot: () => ['admin', 'payments', 'list'] as const,
    payments: (params?: AdminPaymentsQueryParams) =>
      [
        'admin',
        'payments',
        'list',
        {
          q: normalizeFilterText(params?.q) ?? null,
          status: params?.status ?? null,
          payment_method: normalizeFilterText(params?.payment_method) ?? null,
          needs_reconciliation:
            typeof params?.needs_reconciliation === 'boolean'
              ? params.needs_reconciliation
              : null,
          from: normalizeFilterText(params?.from) ?? null,
          to: normalizeFilterText(params?.to) ?? null,
          page: normalizePositiveInt(params?.page) ?? 1,
          per_page: normalizePositiveInt(params?.per_page) ?? 15,
        },
      ] as const,
    paymentDetail: (id: number) => ['admin', 'payments', 'detail', id] as const,
    topUpsRoot: () => ['admin', 'top-ups'] as const,
    topUpsListRoot: () => ['admin', 'top-ups', 'list'] as const,
    topUps: (params?: AdminTopUpsQueryParams) =>
      [
        'admin',
        'top-ups',
        'list',
        {
          q: normalizeFilterText(params?.q) ?? null,
          status: params?.status ?? null,
          provider: normalizeFilterText(params?.provider) ?? null,
          reconciliation_required:
            typeof params?.reconciliation_required === 'boolean'
              ? params.reconciliation_required
              : null,
          from: normalizeFilterText(params?.from) ?? null,
          to: normalizeFilterText(params?.to) ?? null,
          page: normalizePositiveInt(params?.page) ?? 1,
          per_page: normalizePositiveInt(params?.per_page) ?? 15,
        },
      ] as const,
    topUpDetail: (id: number) => ['admin', 'top-ups', 'detail', id] as const,
    usersRoot: () => ['admin', 'users'] as const,
    usersListRoot: () => ['admin', 'users', 'list'] as const,
    users: (params?: AdminUsersQueryParams) =>
      [
        'admin',
        'users',
        'list',
        {
          q: normalizeFilterText(params?.q) ?? null,
          role: params?.role ?? null,
          verified:
            typeof params?.verified === 'boolean' ? params.verified : null,
          from: normalizeFilterText(params?.from) ?? null,
          to: normalizeFilterText(params?.to) ?? null,
          page: normalizePositiveInt(params?.page) ?? 1,
          per_page: normalizePositiveInt(params?.per_page) ?? 15,
        },
      ] as const,
    userDetail: (id: number) => ['admin', 'users', 'detail', id] as const,
    auditLogsRoot: () => ['admin', 'audit-logs'] as const,
    auditLogsListRoot: () => ['admin', 'audit-logs', 'list'] as const,
    auditLogs: (params?: AdminAuditLogsQueryParams) =>
      [
        'admin',
        'audit-logs',
        'list',
        {
          q: normalizeFilterText(params?.q) ?? null,
          action: normalizeFilterText(params?.action) ?? null,
          admin_user_id: normalizePositiveInt(params?.admin_user_id),
          target_type: normalizeFilterText(params?.target_type) ?? null,
          from: normalizeFilterText(params?.from) ?? null,
          to: normalizeFilterText(params?.to) ?? null,
          page: normalizePositiveInt(params?.page) ?? 1,
          per_page: normalizePositiveInt(params?.per_page) ?? 15,
        },
      ] as const,
  },
} as const;

export function isPublicQueryKey(queryKey: QueryKey): boolean {
  const root = queryKey[0];
  return typeof root === 'string' && PUBLIC_QUERY_NAMESPACES.has(root);
}

export async function cancelPrivateQueries(queryClient: QueryClient): Promise<void> {
  await queryClient.cancelQueries({
    predicate: (query) => !isPublicQueryKey(query.queryKey),
  });
}

export function removePrivateQueries(queryClient: QueryClient): void {
  queryClient.removeQueries({
    predicate: (query) => !isPublicQueryKey(query.queryKey),
  });
}
