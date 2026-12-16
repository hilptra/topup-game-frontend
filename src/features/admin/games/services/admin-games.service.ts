import type { AxiosRequestConfig } from 'axios';
import { normalizeFilterText } from '@/features/catalog/utils/catalog-filters';
import api from '@/lib/axios';
import type {
  AdminGame,
  AdminGamesApiResponse,
  AdminGamesQueryParams,
  ApiResponse,
  CreateAdminGamePayload,
  UpdateAdminGamePayload,
} from '@/types';

export function buildAdminGamesQueryParams(
  params?: AdminGamesQueryParams
): Record<string, string | number | boolean> {
  if (!params) {
    return {};
  }

  const queryParams: Record<string, string | number | boolean> = {};

  const q = normalizeFilterText(params.q);
  if (q !== undefined) {
    queryParams.q = q;
  }

  if (typeof params.is_active === 'boolean') {
    queryParams.is_active = params.is_active;
  }

  const platform = normalizeFilterText(params.platform);
  if (platform !== undefined) {
    queryParams.platform = platform;
  }

  const genre = normalizeFilterText(params.genre);
  if (genre !== undefined) {
    queryParams.genre = genre;
  }

  const tag = normalizeFilterText(params.tag);
  if (tag !== undefined) {
    queryParams.tag = tag;
  }

  if (
    typeof params.page === 'number' &&
    Number.isInteger(params.page) &&
    params.page > 0
  ) {
    queryParams.page = params.page;
  }

  if (
    typeof params.per_page === 'number' &&
    Number.isInteger(params.per_page) &&
    params.per_page > 0
  ) {
    queryParams.per_page = params.per_page;
  }

  return queryParams;
}

export const adminGamesService = {
  async getGames(
    params?: AdminGamesQueryParams,
    config?: AxiosRequestConfig
  ): Promise<AdminGamesApiResponse> {
    const queryParams = buildAdminGamesQueryParams(params);
    const response = await api.get<AdminGamesApiResponse>('/admin/games', {
      ...config,
      params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
    });

    return response.data;
  },

  async getGame(id: number, config?: AxiosRequestConfig): Promise<AdminGame> {
    const response = await api.get<ApiResponse<AdminGame>>(
      `/admin/games/${id}`,
      config
    );
    return response.data.data;
  },

  async createGame(
    payload: CreateAdminGamePayload
  ): Promise<{ data: AdminGame; message?: string }> {
    const response = await api.post<ApiResponse<AdminGame>>(
      '/admin/games',
      payload
    );

    return {
      data: response.data.data,
      message: response.data.message,
    };
  },

  async updateGame(
    id: number,
    payload: UpdateAdminGamePayload
  ): Promise<{ data: AdminGame; message?: string }> {
    const response = await api.patch<ApiResponse<AdminGame>>(
      `/admin/games/${id}`,
      payload
    );

    return {
      data: response.data.data,
      message: response.data.message,
    };
  },

  async updateGameStatus(
    id: number,
    isActive: boolean
  ): Promise<{ data: AdminGame; message?: string }> {
    const response = await api.patch<ApiResponse<AdminGame>>(
      `/admin/games/${id}/status`,
      { is_active: isActive }
    );

    return {
      data: response.data.data,
      message: response.data.message,
    };
  },

  async deleteGame(id: number): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/admin/games/${id}`);
    return response.data;
  },
};
