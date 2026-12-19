'use client';

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { useAdminReady } from '@/features/admin/games/hooks/use-admin-games';
import { adminProductsService } from '@/features/admin/products/services/admin-products.service';
import { isApiError } from '@/lib/axios';
import { queryKeys } from '@/lib/query-keys';
import type {
  AdminProduct,
  AdminProductsApiResponse,
  AdminProductsQueryParams,
  CreateAdminProductPayload,
  UpdateAdminProductPayload,
} from '@/types';

export async function invalidateAdminProductCaches(
  queryClient: QueryClient,
  productId?: number
): Promise<void> {
  const tasks: Promise<void>[] = [
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.productsRoot() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.gamesRoot() }),
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] }),
    queryClient.invalidateQueries({ queryKey: ['public', 'games'] }),
    queryClient.invalidateQueries({ queryKey: ['public', 'products'] }),
  ];

  if (typeof productId === 'number' && productId > 0) {
    tasks.push(
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.productDetail(productId),
      })
    );
  }

  await Promise.all(tasks);
}

export function useAdminProductsQuery(params?: AdminProductsQueryParams) {
  const isAdminReady = useAdminReady();

  return useQuery<AdminProductsApiResponse>({
    queryKey: queryKeys.admin.products(params),
    queryFn: ({ signal }) => adminProductsService.getProducts(params, { signal }),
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

export function useAdminProductDetailQuery(
  productId: number | null,
  enabled = true
) {
  const isAdminReady = useAdminReady();
  const hasValidId = typeof productId === 'number' && productId > 0;

  return useQuery<AdminProduct>({
    queryKey: queryKeys.admin.productDetail(hasValidId ? productId : 0),
    queryFn: ({ signal }) =>
      adminProductsService.getProduct(productId as number, { signal }),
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

export function useCreateAdminProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAdminProductPayload) =>
      adminProductsService.createProduct(payload),
    onSuccess: async (result) => {
      await invalidateAdminProductCaches(queryClient, result.data.id);
    },
  });
}

export function useUpdateAdminProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateAdminProductPayload;
    }) => adminProductsService.updateProduct(id, payload),
    onSuccess: async (result) => {
      queryClient.setQueryData(
        queryKeys.admin.productDetail(result.data.id),
        result.data
      );
      await invalidateAdminProductCaches(queryClient, result.data.id);
    },
  });
}

export function useUpdateAdminProductStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      adminProductsService.updateProductStatus(id, isActive),
    onSuccess: async (result) => {
      queryClient.setQueryData(
        queryKeys.admin.productDetail(result.data.id),
        result.data
      );
      await invalidateAdminProductCaches(queryClient, result.data.id);
    },
  });
}

export function useDeleteAdminProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => adminProductsService.deleteProduct(id),
    onSuccess: async (_result, id) => {
      queryClient.removeQueries({
        queryKey: queryKeys.admin.productDetail(id),
      });
      await invalidateAdminProductCaches(queryClient);
    },
  });
}
