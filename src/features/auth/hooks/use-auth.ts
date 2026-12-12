'use client';

import { useCallback, useContext, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthContext, type AuthContextValue } from '@/components/providers/auth-provider';

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }

  return context;
}

export function useLogoutAction(onBeforeRedirect?: () => void) {
  const router = useRouter();
  const { logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isLoggingOutRef = useRef(false);

  const handleLogout = useCallback(async () => {
    if (isLoggingOutRef.current) {
      return;
    }

    isLoggingOutRef.current = true;
    setIsLoggingOut(true);

    try {
      await logout();
      onBeforeRedirect?.();
      router.replace('/login');
    } finally {
      isLoggingOutRef.current = false;
      setIsLoggingOut(false);
    }
  }, [logout, onBeforeRedirect, router]);

  return {
    isLoggingOut,
    handleLogout,
  };
}
