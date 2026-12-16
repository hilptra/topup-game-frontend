import type { AxiosRequestConfig } from 'axios';
import { normalizeFilterText } from '@/features/catalog/utils/catalog-filters';
import api from '@/lib/axios';
import type {
  AdminPayment,
  AdminPaymentsApiResponse,
  AdminPaymentsQueryParams,
  ApiResponse,
} from '@/types';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function buildAdminPaymentsQueryParams(
  params?: AdminPaymentsQueryParams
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

  const paymentMethod = normalizeFilterText(params.payment_method);
  if (paymentMethod !== undefined) {
    queryParams.payment_method = paymentMethod;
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

export const adminPaymentsService = {
  async getPayments(
    params?: AdminPaymentsQueryParams,
    config?: AxiosRequestConfig
  ): Promise<AdminPaymentsApiResponse> {
    const queryParams = buildAdminPaymentsQueryParams(params);
    const response = await api.get<AdminPaymentsApiResponse>(
      '/admin/payments',
      {
        ...config,
        params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
      }
    );

    return response.data;
  },

  async getPayment(
    id: number,
    config?: AxiosRequestConfig
  ): Promise<AdminPayment> {
    const response = await api.get<ApiResponse<AdminPayment>>(
      `/admin/payments/${id}`,
      config
    );
    return response.data.data;
  },
};
