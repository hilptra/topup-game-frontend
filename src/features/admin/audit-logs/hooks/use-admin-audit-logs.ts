'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { adminAuditLogsService } from '@/features/admin/audit-logs/services/admin-audit-logs.service';
import { useAdminReady } from '@/features/admin/games/hooks/use-admin-games';
import { isApiError } from '@/lib/axios';
import { queryKeys } from '@/lib/query-keys';
import type {
  AdminAuditLogsApiResponse,
  AdminAuditLogsQueryParams,
} from '@/types';

export function useAdminAuditLogsQuery(params?: AdminAuditLogsQueryParams) {
  const isAdminReady = useAdminReady();

  return useQuery<AdminAuditLogsApiResponse>({
    queryKey: queryKeys.admin.auditLogs(params),
    queryFn: ({ signal }) => adminAuditLogsService.getAuditLogs(params, { signal }),
    enabled: isAdminReady,
    staleTime: 60_000,
    placeholderData: keepPreviousData,
    retry: (failureCount, error) => {
      if (
        isApiError(error) &&
        (error.status === 401 ||
          error.status === 403 ||
          error.status === 404 ||
          error.status === 422)
      ) {
        return false;
      }

      return failureCount < 1;
    },
  });
}
