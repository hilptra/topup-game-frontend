import type { QueryClient, QueryKey } from '@tanstack/react-query';
import type { OrdersQueryParams, ProductsQueryParams } from '@/types';

/**
 * Explicit allowlist of public catalog query namespaces that do not contain
 * user-specific data and may remain cached across session changes.
 * Every other query key is treated as private and cleared on account switch/logout.
 */
const PUBLIC_QUERY_NAMESPACES = new Set<string>(['public', 'games', 'products']);

export const queryKeys = {
  public: {
    games: () => ['public', 'games'] as const,
    gameDetail: (slug: string) => ['public', 'games', 'detail', slug] as const,
    products: (params?: ProductsQueryParams) =>
      [
        'public',
        'products',
        {
          game_id: params?.game_id ?? null,
          page: params?.page ?? null,
          per_page: params?.per_page ?? null,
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
