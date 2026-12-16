'use client';

import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAdminReady } from '@/features/admin/games/hooks/use-admin-games';
import { adminPaymentsService } from '@/features/admin/payments/services/admin-payments.service';
import { isApiError } from '@/lib/axios';
import { queryKeys } from '@/lib/query-keys';
import type {
  AdminPayment,
  AdminPaymentsApiResponse,
  AdminPaymentsQueryParams,
} from '@/types';

export function useAdminPaymentsQuery(params?: AdminPaymentsQueryParams) {
  const isAdminReady = useAdminReady();

  return useQuery<AdminPaymentsApiResponse>({
    queryKey: queryKeys.admin.payments(params),
    queryFn: ({ signal }) => adminPaymentsService.getPayments(params, { signal }),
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

export function useAdminPaymentDetailQuery(
  paymentId: number | null,
  enabled = true
) {
  const isAdminReady = useAdminReady();
  const hasValidId = typeof paymentId === 'number' && paymentId > 0;

  return useQuery<AdminPayment>({
    queryKey: queryKeys.admin.paymentDetail(hasValidId ? paymentId : 0),
    queryFn: ({ signal }) =>
      adminPaymentsService.getPayment(paymentId as number, { signal }),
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

export function usePrefetchAdminPaymentDetail() {
  const queryClient = useQueryClient();
  const isAdminReady = useAdminReady();

  return (paymentId: number) => {
    if (!isAdminReady || paymentId <= 0) return;

    void queryClient.prefetchQuery({
      queryKey: queryKeys.admin.paymentDetail(paymentId),
      queryFn: ({ signal }) =>
        adminPaymentsService.getPayment(paymentId, { signal }),
      staleTime: 30_000,
    });
  };
}
