import type { AxiosRequestConfig } from 'axios';
import { normalizeFilterText } from '@/features/catalog/utils/catalog-filters';
import api from '@/lib/axios';
import type {
  AdminTopUp,
  AdminTopUpsApiResponse,
  AdminTopUpsQueryParams,
  ApiResponse,
} from '@/types';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function buildAdminTopUpsQueryParams(
  params?: AdminTopUpsQueryParams
): Record<string, string | number | boolean> {
  if (!params) {
    return {};
  }

  const queryParams: Record<string, string | number | boolean> = {};

  const q = normalizeFilterText(params.q);
  if (q !== undefined) {
    queryParams.q = q;
  }

  if (params.status) {
    queryParams.status = params.status;
  }

  const provider = normalizeFilterText(params.provider);
  if (provider !== undefined) {
    queryParams.provider = provider;
  }

  if (typeof params.reconciliation_required === 'boolean') {
    queryParams.reconciliation_required = params.reconciliation_required;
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

export const adminTopUpsService = {
  async getTopUps(
    params?: AdminTopUpsQueryParams,
    config?: AxiosRequestConfig
  ): Promise<AdminTopUpsApiResponse> {
    const queryParams = buildAdminTopUpsQueryParams(params);
    const response = await api.get<AdminTopUpsApiResponse>('/admin/top-ups', {
      ...config,
      params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
    });

    return response.data;
  },

  async getTopUp(
    id: number,
    config?: AxiosRequestConfig
  ): Promise<AdminTopUp> {
    const response = await api.get<ApiResponse<AdminTopUp>>(
      `/admin/top-ups/${id}`,
      config
    );
    return response.data.data;
  },
};
