'use client';

import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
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
    queryFn: () => catalogService.getGames(params),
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
    queryFn: async () => {
      const response = await catalogService.getGameBySlug(normalizedSlug, params);
      return {
        ...response.data,
        platforms: Array.isArray(response.data.platforms) ? response.data.platforms : [],
        genres: Array.isArray(response.data.genres) ? response.data.genres : [],
        tags: Array.isArray(response.data.tags) ? response.data.tags : [],
        products: Array.isArray(response.data.products) ? response.data.products : [],
      };
    },
    enabled: normalizedSlug.length > 0,
    placeholderData: (previousData) =>
      previousData?.slug === normalizedSlug ? previousData : undefined,
  });
}

export function useProductsQuery(params?: ProductsQueryParams) {
  return useQuery<PaginatedResponse<Product>>({
    queryKey: queryKeys.public.products(params),
    queryFn: () => catalogService.getProducts(params),
  });
}
