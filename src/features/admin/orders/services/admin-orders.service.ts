import type { AxiosRequestConfig } from 'axios';
import { normalizeFilterText } from '@/features/catalog/utils/catalog-filters';
import api from '@/lib/axios';
import type {
  AdminOrder,
  AdminOrdersApiResponse,
  AdminOrdersQueryParams,
  ApiResponse,
} from '@/types';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function buildAdminOrdersQueryParams(
  params?: AdminOrdersQueryParams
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

  if (params.payment_status) {
    queryParams.payment_status = params.payment_status;
  }

  if (params.top_up_status) {
    queryParams.top_up_status = params.top_up_status;
  }

  if (typeof params.needs_reconciliation === 'boolean') {
    queryParams.needs_reconciliation = params.needs_reconciliation;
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

export const adminOrdersService = {
  async getOrders(
    params?: AdminOrdersQueryParams,
    config?: AxiosRequestConfig
  ): Promise<AdminOrdersApiResponse> {
    const queryParams = buildAdminOrdersQueryParams(params);
    const response = await api.get<AdminOrdersApiResponse>('/admin/orders', {
      ...config,
      params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
    });

    return response.data;
  },

  async getOrder(id: number, config?: AxiosRequestConfig): Promise<AdminOrder> {
    const response = await api.get<ApiResponse<AdminOrder>>(
      `/admin/orders/${id}`,
      config
    );
    return response.data.data;
  },
};
