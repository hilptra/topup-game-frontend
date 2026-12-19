'use client';

import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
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
    queryFn: ({ signal }) => adminUsersService.getUsers(params, { signal }),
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

export function useAdminUserDetailQuery(
  userId: number | null,
  enabled = true
) {
  const isAdminReady = useAdminReady();
  const hasValidId = typeof userId === 'number' && userId > 0;

  return useQuery<AdminUser>({
    queryKey: queryKeys.admin.userDetail(hasValidId ? userId : 0),
    queryFn: ({ signal }) => adminUsersService.getUser(userId as number, { signal }),
    enabled: isAdminReady && hasValidId && enabled,
    staleTime: 60_000,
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

export function usePrefetchAdminUserDetail() {
  const queryClient = useQueryClient();
  const isAdminReady = useAdminReady();

  return (userId: number) => {
    if (!isAdminReady || userId <= 0) return;

    void queryClient.prefetchQuery({
      queryKey: queryKeys.admin.userDetail(userId),
      queryFn: ({ signal }) => adminUsersService.getUser(userId, { signal }),
      staleTime: 60_000,
    });
  };
}
