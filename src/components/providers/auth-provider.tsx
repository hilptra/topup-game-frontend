'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import {
  authService,
  type LoginPayload,
  type RegisterPayload,
} from '@/features/auth/services/auth.service';
import { profileService } from '@/features/auth/services/profile.service';
import {
  cancelPrivateQueries,
  queryKeys,
  removePrivateQueries,
} from '@/lib/query-keys';
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  subscribeProfileSync,
  subscribeToken,
} from '@/lib/token-storage';
import type { User } from '@/types';

export const AUTH_ME_QUERY_KEY = queryKeys.private.me();

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

const emptySubscribe = () => () => {};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const authEpochRef = useRef(0);
  const hasInitializedTokenRef = useRef(false);
  const lastHandledTokenRef = useRef<string | null>(null);

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const token = useSyncExternalStore(
    subscribeToken,
    getStoredToken,
    () => null
  );

  const hasToken = isHydrated && Boolean(token);

  const meQuery = useQuery({
    queryKey: AUTH_ME_QUERY_KEY,
    queryFn: profileService.getMe,
    enabled: hasToken,
    staleTime: 60_000,
    refetchOnMount: false,
  });

  // Synchronize cross-tab token changes (storage events) or external 401 token cleanup
  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    if (!hasInitializedTokenRef.current) {
      hasInitializedTokenRef.current = true;
      lastHandledTokenRef.current = token;
      return;
    }

    if (lastHandledTokenRef.current === token) {
      return;
    }

    lastHandledTokenRef.current = token;
    ++authEpochRef.current;

    void (async () => {
      await cancelPrivateQueries(queryClient);
      removePrivateQueries(queryClient);

      if (token) {
        await queryClient.invalidateQueries({ queryKey: AUTH_ME_QUERY_KEY });
      }
    })();
  }, [isHydrated, token, queryClient]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    return subscribeProfileSync(() => {
      if (getStoredToken()) {
        void queryClient.invalidateQueries({ queryKey: AUTH_ME_QUERY_KEY });
      }
    });
  }, [isHydrated, queryClient]);

  const login = useCallback(
    async (payload: LoginPayload): Promise<User> => {
      const epoch = ++authEpochRef.current;
      await cancelPrivateQueries(queryClient);

      const response = await authService.login(payload);

      if (epoch === authEpochRef.current) {
        lastHandledTokenRef.current = response.data.token;
        removePrivateQueries(queryClient);
        setStoredToken(response.data.token);
        queryClient.setQueryData(AUTH_ME_QUERY_KEY, response.data.user);
      }

      return response.data.user;
    },
    [queryClient]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<User> => {
      const epoch = ++authEpochRef.current;
      await cancelPrivateQueries(queryClient);

      const response = await authService.register(payload);

      if (epoch === authEpochRef.current) {
        lastHandledTokenRef.current = response.data.token;
        removePrivateQueries(queryClient);
        setStoredToken(response.data.token);
        queryClient.setQueryData(AUTH_ME_QUERY_KEY, response.data.user);
      }

      return response.data.user;
    },
    [queryClient]
  );

  const logout = useCallback(async (): Promise<void> => {
    ++authEpochRef.current;
    await cancelPrivateQueries(queryClient);

    try {
      if (getStoredToken()) {
        await authService.logout();
      }
    } catch {
      // Tetap bersihkan sesi lokal walau request logout backend gagal
    } finally {
      lastHandledTokenRef.current = null;
      clearStoredToken();
      removePrivateQueries(queryClient);
    }
  }, [queryClient]);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    if (!getStoredToken()) {
      return null;
    }

    const epoch = authEpochRef.current;
    const freshUser = await queryClient.fetchQuery({
      queryKey: AUTH_ME_QUERY_KEY,
      queryFn: profileService.getMe,
      staleTime: 0,
    });

    if (epoch !== authEpochRef.current) {
      return null;
    }

    return freshUser;
  }, [queryClient]);

  const user = hasToken ? (meQuery.data ?? null) : null;
  const isLoading = !isHydrated || (hasToken && meQuery.isPending);
  const isAuthenticated = Boolean(user);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isAuthenticated, isLoading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
