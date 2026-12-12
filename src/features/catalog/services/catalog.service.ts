import api, { ApiError } from '@/lib/axios';
import type {
  ApiResponse,
  Game,
  GameDetail,
  PaginatedResponse,
  Product,
  ProductsQueryParams,
} from '@/types';

function buildProductQueryParams(params?: ProductsQueryParams): Record<string, number> {
  if (!params) {
    return {};
  }

  const queryParams: Record<string, number> = {};

  if (typeof params.game_id === 'number' && Number.isInteger(params.game_id) && params.game_id > 0) {
    queryParams.game_id = params.game_id;
  }

  if (typeof params.page === 'number' && Number.isInteger(params.page) && params.page > 0) {
    queryParams.page = params.page;
  }

  if (typeof params.per_page === 'number' && Number.isInteger(params.per_page) && params.per_page > 0) {
    queryParams.per_page = params.per_page;
  }

  return queryParams;
}

export const catalogService = {
  async getGames(): Promise<ApiResponse<Game[]>> {
    const response = await api.get<ApiResponse<Game[]>>('/games');
    return response.data;
  },

  async getGameBySlug(slug: string): Promise<ApiResponse<GameDetail>> {
    const normalizedSlug = slug.trim();
    if (!normalizedSlug) {
      throw new ApiError({
        code: 'VALIDATION_ERROR',
        message: 'Slug game tidak boleh kosong.',
      });
    }

    const response = await api.get<ApiResponse<GameDetail>>(
      `/games/${encodeURIComponent(normalizedSlug)}`
    );
    return response.data;
  },

  async getProducts(params?: ProductsQueryParams): Promise<PaginatedResponse<Product>> {
    const queryParams = buildProductQueryParams(params);
    const response = await api.get<PaginatedResponse<Product>>('/products', {
      params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
    });
    return response.data;
  },
};
