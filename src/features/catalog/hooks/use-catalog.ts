'use client';

import { useQuery } from '@tanstack/react-query';
import { catalogService } from '@/features/catalog/services/catalog.service';
import { queryKeys } from '@/lib/query-keys';
import type { Game, GameDetail, PaginatedResponse, Product, ProductsQueryParams } from '@/types';

export function useGamesQuery() {
  return useQuery<Game[]>({
    queryKey: queryKeys.public.games(),
    queryFn: async () => {
      const response = await catalogService.getGames();
      return response.data;
    },
  });
}

export function useGameDetailQuery(slug: string) {
  const normalizedSlug = slug.trim();

  return useQuery<GameDetail>({
    queryKey: queryKeys.public.gameDetail(normalizedSlug),
    queryFn: async () => {
      const response = await catalogService.getGameBySlug(normalizedSlug);
      return {
        ...response.data,
        products: Array.isArray(response.data.products) ? response.data.products : [],
      };
    },
    enabled: normalizedSlug.length > 0,
  });
}

export function useProductsQuery(params?: ProductsQueryParams) {
  return useQuery<PaginatedResponse<Product>>({
    queryKey: queryKeys.public.products(params),
    queryFn: () => catalogService.getProducts(params),
  });
}
