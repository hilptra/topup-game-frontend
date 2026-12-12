'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  orderService,
  type CreateOrderPayload,
  type ValidateGameAccountPayload,
} from '@/features/orders/services/order.service';
import { queryKeys } from '@/lib/query-keys';
import type { Order, OrdersQueryParams, PaginatedResponse } from '@/types';

export function useValidateAccountMutation(gameId: number) {
  return useMutation({
    mutationFn: (payload: ValidateGameAccountPayload) =>
      orderService.validateAccount(gameId, payload),
    retry: false,
  });
}

export function useCreateOrderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => orderService.createOrder(payload),
    retry: false,
    onSuccess: (response) => {
      queryClient.setQueryData(
        queryKeys.private.orderDetail(response.data.id),
        response.data
      );
      void queryClient.invalidateQueries({
        queryKey: ['orders', 'list'],
      });
    },
  });
}

export function useOrdersQuery(params?: OrdersQueryParams) {
  return useQuery<PaginatedResponse<Order>>({
    queryKey: queryKeys.private.ordersList(params),
    queryFn: () => orderService.getOrders(params),
  });
}

export function useOrderDetailQuery(orderId: number | null) {
  const isValidOrderId =
    orderId !== null && Number.isInteger(orderId) && orderId > 0;

  return useQuery({
    queryKey: isValidOrderId
      ? queryKeys.private.orderDetail(orderId)
      : (['orders', 'detail', 'invalid'] as const),
    queryFn: () => orderService.getOrderById(orderId as number),
    enabled: isValidOrderId,
  });
}
