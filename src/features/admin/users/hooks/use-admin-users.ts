'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAdminReady } from '@/features/admin/games/hooks/use-admin-games';
import { adminUsersService } from '@/features/admin/users/services/admin-users.service';
import { isApiError } from '@/lib/axios';
import { queryKeys } from '@/lib/query-keys';
import type {
  AdminUser,
  AdminUsersApiResponse,
  AdminUsersQueryParams,
} from '@/types';

export function useAdminUsersQuery(params?: AdminUsersQueryParams) {
  const isAdminReady = useAdminReady();

  return useQuery<AdminUsersApiResponse>({
    queryKey: queryKeys.admin.users(params),
    queryFn: () => adminUsersService.getUsers(params),
    enabled: isAdminReady,
    staleTime: 30_000,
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

export function useAdminUserDetailQuery(
  userId: number | null,
  enabled = true
) {
  const isAdminReady = useAdminReady();
  const hasValidId = typeof userId === 'number' && userId > 0;

  return useQuery<AdminUser>({
    queryKey: queryKeys.admin.userDetail(hasValidId ? userId : 0),
    queryFn: () => adminUsersService.getUser(userId as number),
    enabled: isAdminReady && hasValidId && enabled,
    staleTime: 30_000,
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
