'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  orderService,
  type CreateOrderPayload,
  type ValidateGameAccountPayload,
} from '@/features/orders/services/order.service';
import {
  ORDER_POLL_MAX_DURATION_MS,
  getNextOrderPollInterval,
  isTransitionalOrder,
} from '@/features/orders/utils/order-polling';
import { isApiError } from '@/lib/axios';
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
        queryKey: queryKeys.private.ordersListRoot(),
      });
    },
  });
}

export function shouldInvalidateOrderOnCancelError(err: unknown): boolean {
  if (!isApiError(err)) {
    return false;
  }

  return (
    err.status === 409 ||
    err.status === 422 ||
    err.code === 'CONFLICT' ||
    err.code === 'VALIDATION_ERROR'
  );
}

export function useCancelOrderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId: number) => orderService.cancelOrder(orderId),
    retry: false,
    onSuccess: (response) => {
      queryClient.setQueryData(
        queryKeys.private.orderDetail(response.data.id),
        response.data
      );
      void queryClient.invalidateQueries({
        queryKey: queryKeys.private.orderDetail(response.data.id),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.private.ordersListRoot(),
      });
    },
    onError: (err, orderId) => {
      if (!shouldInvalidateOrderOnCancelError(err)) {
        return;
      }

      void queryClient.invalidateQueries({
        queryKey: queryKeys.private.orderDetail(orderId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.private.ordersListRoot(),
      });
    },
  });
}

export function useOrdersQuery(params?: OrdersQueryParams) {
  return useQuery<PaginatedResponse<Order>>({
    queryKey: queryKeys.private.ordersList(params),
    queryFn: ({ signal }) => orderService.getOrders(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

export interface UseOrderDetailWithPollingOptions {
  includePendingPayment?: boolean;
}

export function useOrderDetailWithPolling(
  orderId: number | null,
  options?: UseOrderDetailWithPollingOptions
) {
  const includePendingPayment = Boolean(options?.includePendingPayment);
  const [pollState, setPollState] = useState<{
    orderId: number | null;
    forcePendingPoll: boolean;
    windowId: number;
    timedOutWindowId: number | null;
  }>({
    orderId,
    forcePendingPoll: false,
    windowId: 0,
    timedOutWindowId: null,
  });

  if (pollState.orderId !== orderId) {
    setPollState({
      orderId,
      forcePendingPoll: false,
      windowId: 0,
      timedOutWindowId: null,
    });
  }

  // Only accessed in useEffect, event callbacks, and TanStack Query's
  // refetchInterval callback (never during render).
  const pollingMetaRef = useRef<{
    orderId: number | null;
    windowId: number;
    startedAt: number | null;
  }>({
    orderId: null,
    windowId: -1,
    startedAt: null,
  });

  const isValidOrderId =
    orderId !== null && Number.isInteger(orderId) && orderId > 0;

  const query = useQuery<Order>({
    queryKey: isValidOrderId
      ? queryKeys.private.orderDetail(orderId)
      : queryKeys.private.invalidOrderDetail(),
    queryFn: ({ signal }) =>
      orderService.getOrderById(orderId as number, { signal }),
    enabled: isValidOrderId,
    refetchInterval: (q) => {
      const candidateOrder = q.state.data;
      if (
        !isValidOrderId ||
        !candidateOrder ||
        !isTransitionalOrder(candidateOrder, {
          includePendingPayment,
          forcePendingOrderPoll: pollState.forcePendingPoll,
        })
      ) {
        return false;
      }

      const meta = pollingMetaRef.current;
      const now = Date.now();
      if (
        meta.orderId !== orderId ||
        meta.windowId !== pollState.windowId ||
        meta.startedAt === null
      ) {
        pollingMetaRef.current = {
          orderId,
          windowId: pollState.windowId,
          startedAt: now,
        };
      }

      return getNextOrderPollInterval({
        order: candidateOrder,
        enabled: isValidOrderId,
        startedAt: pollingMetaRef.current.startedAt,
        now,
        includePendingPayment,
        forcePendingOrderPoll: pollState.forcePendingPoll,
      });
    },
    refetchIntervalInBackground: false,
  });

  const isPollingCandidate =
    isValidOrderId &&
    query.data !== undefined &&
    isTransitionalOrder(query.data, {
      includePendingPayment,
      forcePendingOrderPoll: pollState.forcePendingPoll,
    });

  const isPollingTimedOut =
    isPollingCandidate && pollState.timedOutWindowId === pollState.windowId;

  const isPollingActive = isPollingCandidate && !isPollingTimedOut;

  useEffect(() => {
    if (!isPollingCandidate) {
      return;
    }

    const now = Date.now();
    const meta = pollingMetaRef.current;
    if (
      meta.orderId !== orderId ||
      meta.windowId !== pollState.windowId ||
      meta.startedAt === null
    ) {
      pollingMetaRef.current = {
        orderId,
        windowId: pollState.windowId,
        startedAt: now,
      };
    }

    const startedAt = pollingMetaRef.current.startedAt ?? now;
    const remainingMs = ORDER_POLL_MAX_DURATION_MS - (now - startedAt);
    const activeWindowId = pollState.windowId;

    const timeoutId = window.setTimeout(
      () => {
        setPollState((prev) =>
          prev.orderId === orderId && prev.windowId === activeWindowId
            ? { ...prev, timedOutWindowId: activeWindowId }
            : prev
        );
      },
      Math.max(0, remainingMs)
    );

    return () => window.clearTimeout(timeoutId);
  }, [isPollingCandidate, orderId, pollState.windowId]);

  const restartPolling = useCallback(
    (forcePendingPoll = false) => {
      const nextWindowId =
        Math.max(pollState.windowId, pollingMetaRef.current.windowId) + 1;
      pollingMetaRef.current = {
        orderId,
        windowId: nextWindowId,
        startedAt: Date.now(),
      };
      setPollState((prev) => ({
        orderId,
        forcePendingPoll: forcePendingPoll || prev.forcePendingPoll,
        windowId: nextWindowId,
        timedOutWindowId: null,
      }));
    },
    [orderId, pollState.windowId]
  );

  const manualRefresh = useCallback(
    (forcePendingPoll = false) => {
      restartPolling(forcePendingPoll);
      return query.refetch();
    },
    [query, restartPolling]
  );

  return {
    ...query,
    isPollingActive,
    isPollingTimedOut,
    restartPolling,
    manualRefresh,
  };
}
