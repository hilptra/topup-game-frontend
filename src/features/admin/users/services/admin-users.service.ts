import type { AxiosRequestConfig } from 'axios';
import { normalizeFilterText } from '@/features/catalog/utils/catalog-filters';
import api from '@/lib/axios';
import type {
  AdminUser,
  AdminUsersApiResponse,
  AdminUsersQueryParams,
  ApiResponse,
} from '@/types';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function buildAdminUsersQueryParams(
  params?: AdminUsersQueryParams
): Record<string, string | number | boolean> {
  if (!params) {
    return {};
  }

  const queryParams: Record<string, string | number | boolean> = {};

  const q = normalizeFilterText(params.q);
  if (q !== undefined) {
    queryParams.q = q;
  }

  if (params.role === 'customer' || params.role === 'admin') {
    queryParams.role = params.role;
  }

  if (typeof params.verified === 'boolean') {
    queryParams.verified = params.verified;
  }

  const from = normalizeFilterText(params.from);
  if (from !== undefined && DATE_REGEX.test(from)) {
    queryParams.from = from;
  }

  const to = normalizeFilterText(params.to);
  if (to !== undefined && DATE_REGEX.test(to)) {
    queryParams.to = to;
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

export const adminUsersService = {
  async getUsers(
    params?: AdminUsersQueryParams,
    config?: AxiosRequestConfig
  ): Promise<AdminUsersApiResponse> {
    const queryParams = buildAdminUsersQueryParams(params);
    const response = await api.get<AdminUsersApiResponse>('/admin/users', {
      ...config,
      params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
    });

    return response.data;
  },

  async getUser(id: number, config?: AxiosRequestConfig): Promise<AdminUser> {
    const response = await api.get<ApiResponse<AdminUser>>(
      `/admin/users/${id}`,
      config
    );
    return response.data.data;
  },
};
