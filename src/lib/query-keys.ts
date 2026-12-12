import type { QueryClient, QueryKey } from '@tanstack/react-query';

/**
 * Explicit allowlist of public catalog query namespaces that do not contain
 * user-specific data and may remain cached across session changes.
 * Every other query key is treated as private and cleared on account switch/logout.
 */
const PUBLIC_QUERY_NAMESPACES = new Set<string>(['public', 'games', 'products']);

export const queryKeys = {
  public: {
    games: () => ['public', 'games'] as const,
    gameDetail: (slug: string) => ['public', 'games', slug] as const,
    products: (gameId?: number) =>
      gameId !== undefined
        ? (['public', 'products', gameId] as const)
        : (['public', 'products'] as const),
  },
  private: {
    me: () => ['auth', 'me'] as const,
    orders: () => ['orders'] as const,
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
