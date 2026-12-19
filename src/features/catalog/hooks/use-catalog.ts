'use client';

import { useCallback, useEffect, useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogService } from '@/features/catalog/services/catalog.service';
import { queryKeys } from '@/lib/query-keys';
import type {
  GameDetail,
  GameDetailQueryParams,
  GamesApiResponse,
  GamesQueryParams,
  PaginatedResponse,
  Product,
  ProductsQueryParams,
} from '@/types';

export const PUBLIC_CATALOG_STALE_TIME_MS = 5 * 60_000;
export const PUBLIC_CATALOG_GC_TIME_MS = 15 * 60_000;

export function normalizeGameDetailResponse(data: GameDetail): GameDetail {
  return {
    ...data,
    platforms: Array.isArray(data.platforms) ? data.platforms : [],
    genres: Array.isArray(data.genres) ? data.genres : [],
    tags: Array.isArray(data.tags) ? data.tags : [],
    products: Array.isArray(data.products) ? data.products : [],
  };
}

export async function fetchGameDetail(
  slug: string,
  params?: GameDetailQueryParams,
  signal?: AbortSignal
): Promise<GameDetail> {
  const response = await catalogService.getGameBySlug(slug.trim(), params, {
    signal,
  });

  return normalizeGameDetailResponse(response.data);
}

export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [value, delayMs]);

  return debouncedValue;
}

export function useGamesQuery(params?: GamesQueryParams) {
  return useQuery<GamesApiResponse>({
    queryKey: queryKeys.public.games(params),
    queryFn: ({ signal }) => catalogService.getGames(params, { signal }),
    staleTime: PUBLIC_CATALOG_STALE_TIME_MS,
    gcTime: PUBLIC_CATALOG_GC_TIME_MS,
    placeholderData: keepPreviousData,
  });
}

export function useGameDetailQuery(
  slug: string,
  params?: GameDetailQueryParams
) {
  const normalizedSlug = slug.trim();

  return useQuery<GameDetail>({
    queryKey: queryKeys.public.gameDetail(normalizedSlug, params),
    queryFn: ({ signal }) => fetchGameDetail(normalizedSlug, params, signal),
    enabled: normalizedSlug.length > 0,
    staleTime: PUBLIC_CATALOG_STALE_TIME_MS,
    gcTime: PUBLIC_CATALOG_GC_TIME_MS,
    placeholderData: (previousData) =>
      previousData?.slug === normalizedSlug ? previousData : undefined,
  });
}

export function usePrefetchGameDetail() {
  const queryClient = useQueryClient();

  return useCallback(
    (slug: string) => {
      const normalizedSlug = slug.trim();
      if (!normalizedSlug) {
        return;
      }

      void queryClient
        .prefetchQuery({
          queryKey: queryKeys.public.gameDetail(normalizedSlug),
          queryFn: ({ signal }) => fetchGameDetail(normalizedSlug, undefined, signal),
          staleTime: PUBLIC_CATALOG_STALE_TIME_MS,
          gcTime: PUBLIC_CATALOG_GC_TIME_MS,
        })
        .catch(() => {
          // Prefetch is best-effort; navigation and detail page retry handle failures.
        });
    },
    [queryClient]
  );
}

export function useProductsQuery(params?: ProductsQueryParams) {
  return useQuery<PaginatedResponse<Product>>({
    queryKey: queryKeys.public.products(params),
    queryFn: ({ signal }) => catalogService.getProducts(params, { signal }),
    staleTime: PUBLIC_CATALOG_STALE_TIME_MS,
    gcTime: PUBLIC_CATALOG_GC_TIME_MS,
    placeholderData: keepPreviousData,
  });
}
