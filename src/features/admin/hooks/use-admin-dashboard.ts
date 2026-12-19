'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { adminService } from '@/features/admin/services/admin.service';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { isApiError } from '@/lib/axios';
import { queryKeys } from '@/lib/query-keys';
import type { AdminDashboardData, AdminDashboardQueryParams } from '@/types';

export function useAdminDashboardQuery(params?: AdminDashboardQueryParams) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const isAdminReady =
    !isLoading && isAuthenticated && user?.role === 'admin';

  return useQuery<AdminDashboardData>({
    queryKey: queryKeys.admin.dashboard(params),
    queryFn: ({ signal }) => adminService.getDashboard(params, { signal }),
    enabled: isAdminReady,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    placeholderData: keepPreviousData,
    retry: (failureCount, error) => {
      if (
        isApiError(error) &&
        (error.status === 401 || error.status === 403 || error.status === 422)
      ) {
        return false;
      }

      return failureCount < 1;
    },
  });
}
