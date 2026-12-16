'use client';

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { adminGamesService } from '@/features/admin/games/services/admin-games.service';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { isApiError } from '@/lib/axios';
import { queryKeys } from '@/lib/query-keys';
import type {
  AdminGame,
  AdminGamesApiResponse,
  AdminGamesQueryParams,
  CreateAdminGamePayload,
  UpdateAdminGamePayload,
} from '@/types';

export function useAdminReady(): boolean {
  const { user, isAuthenticated, isLoading } = useAuth();
  return !isLoading && isAuthenticated && user?.role === 'admin';
}

export async function invalidateAdminGameCaches(
  queryClient: QueryClient,
  gameId?: number
): Promise<void> {
  const tasks: Promise<void>[] = [
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.gamesRoot() }),
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] }),
    queryClient.invalidateQueries({ queryKey: ['public', 'games'] }),
    queryClient.invalidateQueries({ queryKey: ['public', 'products'] }),
  ];

  if (typeof gameId === 'number' && gameId > 0) {
    tasks.push(
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.gameDetail(gameId),
      })
    );
  }

  await Promise.all(tasks);
}

export function useAdminGamesQuery(params?: AdminGamesQueryParams) {
  const isAdminReady = useAdminReady();

  return useQuery<AdminGamesApiResponse>({
    queryKey: queryKeys.admin.games(params),
    queryFn: ({ signal }) => adminGamesService.getGames(params, { signal }),
    enabled: isAdminReady,
    staleTime: 60_000,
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

export function useAdminGameDetailQuery(
  gameId: number | null,
  enabled = true
) {
  const isAdminReady = useAdminReady();
  const hasValidId = typeof gameId === 'number' && gameId > 0;

  return useQuery<AdminGame>({
    queryKey: queryKeys.admin.gameDetail(hasValidId ? gameId : 0),
    queryFn: ({ signal }) => adminGamesService.getGame(gameId as number, { signal }),
    enabled: isAdminReady && hasValidId && enabled,
    staleTime: 60_000,
    retry: (failureCount, error) => {
      if (
        isApiError(error) &&
        (error.status === 401 || error.status === 403 || error.status === 404)
      ) {
        return false;
      }

      return failureCount < 1;
    },
  });
}

export function useCreateAdminGameMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAdminGamePayload) =>
      adminGamesService.createGame(payload),
    onSuccess: async (result) => {
      await invalidateAdminGameCaches(queryClient, result.data.id);
    },
  });
}

export function useUpdateAdminGameMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateAdminGamePayload;
    }) => adminGamesService.updateGame(id, payload),
    onSuccess: async (result) => {
      queryClient.setQueryData(
        queryKeys.admin.gameDetail(result.data.id),
        result.data
      );
      await invalidateAdminGameCaches(queryClient, result.data.id);
    },
  });
}

export function useUpdateAdminGameStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      adminGamesService.updateGameStatus(id, isActive),
    onSuccess: async (result) => {
      queryClient.setQueryData(
        queryKeys.admin.gameDetail(result.data.id),
        result.data
      );
      await invalidateAdminGameCaches(queryClient, result.data.id);
    },
  });
}

export function useDeleteAdminGameMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => adminGamesService.deleteGame(id),
    onSuccess: async (_result, id) => {
      queryClient.removeQueries({
        queryKey: queryKeys.admin.gameDetail(id),
      });
      await invalidateAdminGameCaches(queryClient);
    },
  });
}
