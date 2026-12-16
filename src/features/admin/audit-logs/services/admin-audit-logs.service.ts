import type { AxiosRequestConfig } from 'axios';
import api from '@/lib/axios';
import type {
  AdminAuditLogsApiResponse,
  AdminAuditLogsQueryParams,
} from '@/types';

export function buildAdminAuditLogsQueryParams(
  params?: AdminAuditLogsQueryParams,
): Record<string, string | number> {
  const query: Record<string, string | number> = {};

  const trimmedQ = params?.q?.trim();
  if (trimmedQ) query.q = trimmedQ;

  const trimmedAction = params?.action?.trim();
  if (trimmedAction) query.action = trimmedAction;

  if (
    typeof params?.admin_user_id === 'number' &&
    Number.isInteger(params.admin_user_id) &&
    params.admin_user_id > 0
  ) {
    query.admin_user_id = params.admin_user_id;
  }

  const trimmedTargetType = params?.target_type?.trim();
  if (trimmedTargetType) query.target_type = trimmedTargetType;

  if (params?.from?.trim()) query.from = params.from.trim();
  if (params?.to?.trim()) query.to = params.to.trim();

  if (typeof params?.page === 'number' && params.page > 0) {
    query.page = params.page;
  }

  if (typeof params?.per_page === 'number' && params.per_page > 0) {
    query.per_page = Math.min(params.per_page, 50);
  }

  return query;
}

export const adminAuditLogsService = {
  async getAuditLogs(
    params?: AdminAuditLogsQueryParams,
    config?: AxiosRequestConfig,
  ): Promise<AdminAuditLogsApiResponse> {
    const response = await api.get<AdminAuditLogsApiResponse>(
      '/admin/audit-logs',
      {
        ...config,
        params: buildAdminAuditLogsQueryParams(params),
      },
    );

    return response.data;
  },
};
