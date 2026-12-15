'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAdminReady } from '@/features/admin/games/hooks/use-admin-games';
import { adminOrdersService } from '@/features/admin/orders/services/admin-orders.service';
import { isApiError } from '@/lib/axios';
import { queryKeys } from '@/lib/query-keys';
import type {
  AdminOrder,
  AdminOrdersApiResponse,
  AdminOrdersQueryParams,
} from '@/types';

export function useAdminOrdersQuery(params?: AdminOrdersQueryParams) {
  const isAdminReady = useAdminReady();

  return useQuery<AdminOrdersApiResponse>({
    queryKey: queryKeys.admin.orders(params),
    queryFn: () => adminOrdersService.getOrders(params),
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

export function useAdminOrderDetailQuery(
  orderId: number | null,
  enabled = true
) {
  const isAdminReady = useAdminReady();
  const hasValidId = typeof orderId === 'number' && orderId > 0;

  return useQuery<AdminOrder>({
    queryKey: queryKeys.admin.orderDetail(hasValidId ? orderId : 0),
    queryFn: () => adminOrdersService.getOrder(orderId as number),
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
