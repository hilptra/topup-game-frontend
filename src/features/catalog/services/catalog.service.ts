import type { AxiosRequestConfig } from 'axios';
import {
  isProductType,
  normalizeFilterText,
} from '@/features/catalog/utils/catalog-filters';
import api, { ApiError } from '@/lib/axios';
import type {
  ApiResponse,
  GameDetail,
  GameDetailQueryParams,
  GamesApiResponse,
  GamesQueryParams,
  PaginatedResponse,
  Product,
  ProductsQueryParams,
} from '@/types';

function assignIfPresent(
  target: Record<string, string | number>,
  key: string,
  value: string | undefined
): void {
  if (value !== undefined) {
    target[key] = value;
  }
}

function assignPositiveIntIfPresent(
  target: Record<string, string | number>,
  key: string,
  value: number | undefined
): void {
  if (typeof value === 'number' && Number.isInteger(value) && value > 0) {
    target[key] = value;
  }
}

export function buildGamesQueryParams(
  params?: GamesQueryParams
): Record<string, string | number> {
  if (!params) {
    return {};
  }

  const queryParams: Record<string, string | number> = {};

  assignIfPresent(queryParams, 'q', normalizeFilterText(params.q));
  assignIfPresent(queryParams, 'platform', normalizeFilterText(params.platform));
  assignIfPresent(queryParams, 'genre', normalizeFilterText(params.genre));
  assignIfPresent(queryParams, 'tag', normalizeFilterText(params.tag));
  assignPositiveIntIfPresent(queryParams, 'page', params.page);
  assignPositiveIntIfPresent(queryParams, 'per_page', params.per_page);

  return queryParams;
}

export function buildGameDetailQueryParams(
  params?: GameDetailQueryParams
): Record<string, string> {
  if (!params) {
    return {};
  }

  const queryParams: Record<string, string> = {};
  const q = normalizeFilterText(params.q);

  if (q !== undefined) {
    queryParams.q = q;
  }

  if (isProductType(params.product_type)) {
    queryParams.product_type = params.product_type;
  }

  if (params.sort === 'price_asc' || params.sort === 'price_desc') {
    queryParams.sort = params.sort;
  }

  return queryParams;
}

export function buildProductQueryParams(
  params?: ProductsQueryParams
): Record<string, string | number> {
  if (!params) {
    return {};
  }

  const queryParams: Record<string, string | number> = {};

  assignPositiveIntIfPresent(queryParams, 'game_id', params.game_id);
  assignIfPresent(queryParams, 'q', normalizeFilterText(params.q));

  if (isProductType(params.product_type)) {
    queryParams.product_type = params.product_type;
  }

  if (params.sort === 'price_asc' || params.sort === 'price_desc') {
    queryParams.sort = params.sort;
  }

  assignPositiveIntIfPresent(queryParams, 'page', params.page);
  assignPositiveIntIfPresent(queryParams, 'per_page', params.per_page);

  return queryParams;
}

export const catalogService = {
  async getGames(
    params?: GamesQueryParams,
    config?: AxiosRequestConfig
  ): Promise<GamesApiResponse> {
    const queryParams = buildGamesQueryParams(params);
    const response = await api.get<GamesApiResponse>('/games', {
      ...config,
      params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
    });
    return response.data;
  },

  async getGameBySlug(
    slug: string,
    params?: GameDetailQueryParams,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<GameDetail>> {
    const normalizedSlug = slug.trim();
    if (!normalizedSlug) {
      throw new ApiError({
        code: 'VALIDATION_ERROR',
        message: 'Slug game tidak boleh kosong.',
      });
    }

    const queryParams = buildGameDetailQueryParams(params);
    const response = await api.get<ApiResponse<GameDetail>>(
      `/games/${encodeURIComponent(normalizedSlug)}`,
      {
        ...config,
        params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
      }
    );
    return response.data;
  },

  async getProducts(
    params?: ProductsQueryParams,
    config?: AxiosRequestConfig
  ): Promise<PaginatedResponse<Product>> {
    const queryParams = buildProductQueryParams(params);
    const response = await api.get<PaginatedResponse<Product>>('/products', {
      ...config,
      params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
    });
    return response.data;
  },
};
