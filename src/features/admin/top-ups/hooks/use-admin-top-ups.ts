'use client';

import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAdminReady } from '@/features/admin/games/hooks/use-admin-games';
import { adminTopUpsService } from '@/features/admin/top-ups/services/admin-top-ups.service';
import { isApiError } from '@/lib/axios';
import { queryKeys } from '@/lib/query-keys';
import type {
  AdminTopUp,
  AdminTopUpsApiResponse,
  AdminTopUpsQueryParams,
} from '@/types';

export function useAdminTopUpsQuery(params?: AdminTopUpsQueryParams) {
  const isAdminReady = useAdminReady();

  return useQuery<AdminTopUpsApiResponse>({
    queryKey: queryKeys.admin.topUps(params),
    queryFn: ({ signal }) => adminTopUpsService.getTopUps(params, { signal }),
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

export function useAdminTopUpDetailQuery(
  topUpId: number | null,
  enabled = true
) {
  const isAdminReady = useAdminReady();
  const hasValidId = typeof topUpId === 'number' && topUpId > 0;

  return useQuery<AdminTopUp>({
    queryKey: queryKeys.admin.topUpDetail(hasValidId ? topUpId : 0),
    queryFn: ({ signal }) =>
      adminTopUpsService.getTopUp(topUpId as number, { signal }),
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

export function usePrefetchAdminTopUpDetail() {
  const queryClient = useQueryClient();
  const isAdminReady = useAdminReady();

  return (topUpId: number) => {
    if (!isAdminReady || topUpId <= 0) return;

    void queryClient.prefetchQuery({
      queryKey: queryKeys.admin.topUpDetail(topUpId),
      queryFn: ({ signal }) => adminTopUpsService.getTopUp(topUpId, { signal }),
      staleTime: 30_000,
    });
  };
}
