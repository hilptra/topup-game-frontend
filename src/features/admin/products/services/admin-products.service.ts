import type { AxiosRequestConfig } from 'axios';
import {
  isProductSortOption,
  isProductType,
  normalizeFilterText,
} from '@/features/catalog/utils/catalog-filters';
import api from '@/lib/axios';
import type {
  AdminProduct,
  AdminProductsApiResponse,
  AdminProductsQueryParams,
  ApiResponse,
  CreateAdminProductPayload,
  UpdateAdminProductPayload,
} from '@/types';

export function buildAdminProductsQueryParams(
  params?: AdminProductsQueryParams
): Record<string, string | number | boolean> {
  if (!params) {
    return {};
  }

  const queryParams: Record<string, string | number | boolean> = {};

  const q = normalizeFilterText(params.q);
  if (q !== undefined) {
    queryParams.q = q;
  }

  if (
    typeof params.game_id === 'number' &&
    Number.isInteger(params.game_id) &&
    params.game_id > 0
  ) {
    queryParams.game_id = params.game_id;
  }

  if (isProductType(params.product_type)) {
    queryParams.product_type = params.product_type;
  }

  if (typeof params.is_active === 'boolean') {
    queryParams.is_active = params.is_active;
  }

  if (
    isProductSortOption(params.sort) &&
    params.sort !== 'default'
  ) {
    queryParams.sort = params.sort;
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

export const adminProductsService = {
  async getProducts(
    params?: AdminProductsQueryParams,
    config?: AxiosRequestConfig
  ): Promise<AdminProductsApiResponse> {
    const queryParams = buildAdminProductsQueryParams(params);
    const response = await api.get<AdminProductsApiResponse>('/admin/products', {
      ...config,
      params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
    });

    return response.data;
  },

  async getProduct(
    id: number,
    config?: AxiosRequestConfig
  ): Promise<AdminProduct> {
    const response = await api.get<ApiResponse<AdminProduct>>(
      `/admin/products/${id}`,
      config
    );
    return response.data.data;
  },

  async createProduct(
    payload: CreateAdminProductPayload
  ): Promise<{ data: AdminProduct; message?: string }> {
    const response = await api.post<ApiResponse<AdminProduct>>(
      '/admin/products',
      payload
    );

    return {
      data: response.data.data,
      message: response.data.message,
    };
  },

  async updateProduct(
    id: number,
    payload: UpdateAdminProductPayload
  ): Promise<{ data: AdminProduct; message?: string }> {
    const response = await api.patch<ApiResponse<AdminProduct>>(
      `/admin/products/${id}`,
      payload
    );

    return {
      data: response.data.data,
      message: response.data.message,
    };
  },

  async updateProductStatus(
    id: number,
    isActive: boolean
  ): Promise<{ data: AdminProduct; message?: string }> {
    const response = await api.patch<ApiResponse<AdminProduct>>(
      `/admin/products/${id}/status`,
      { is_active: isActive }
    );

    return {
      data: response.data.data,
      message: response.data.message,
    };
  },

  async deleteProduct(id: number): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(
      `/admin/products/${id}`
    );
    return response.data;
  },
};
