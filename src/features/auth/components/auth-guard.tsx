'use client';

import { Suspense, useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import {
  resolveAdminGuardDecision,
  type AdminGuardDecision,
} from '@/features/admin/utils/admin-dashboard';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getSafeRedirectPath } from '@/lib/form-errors';

export { resolveAdminGuardDecision, type AdminGuardDecision };

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-muted-foreground">
      <Loader2 className="h-6 w-6 animate-spin text-indigo-400" aria-hidden="true" />
      <p className="text-sm font-medium">Memeriksa sesi akun...</p>
    </div>
  );
}

function RequireAuthInner({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const fullPath = queryString ? `${pathname}?${queryString}` : pathname;
      const safeNext = getSafeRedirectPath(fullPath, '/');
      const target =
        safeNext !== '/'
          ? `/login?redirect=${encodeURIComponent(safeNext)}`
          : '/login';
      router.replace(target);
    }
  }, [isAuthenticated, isLoading, pathname, queryString, router]);

  if (isLoading || !isAuthenticated) {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}

export function RequireAuth({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AuthLoadingScreen />}>
      <RequireAuthInner>{children}</RequireAuthInner>
    </Suspense>
  );
}

function RequireAdminInner({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const decision = resolveAdminGuardDecision({
    isLoading,
    isAuthenticated,
    role: user?.role,
  });

  useEffect(() => {
    if (decision === 'redirect_login') {
      const fullPath = queryString ? `${pathname}?${queryString}` : pathname;
      const safeNext = getSafeRedirectPath(fullPath, '/admin');
      router.replace(`/login?redirect=${encodeURIComponent(safeNext)}`);
      return;
    }

    if (decision === 'redirect_customer') {
      router.replace('/');
    }
  }, [decision, pathname, queryString, router]);

  if (decision !== 'allow') {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AuthLoadingScreen />}>
      <RequireAdminInner>{children}</RequireAdminInner>
    </Suspense>
  );
}

export function RedirectIfAuthenticated({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = getSafeRedirectPath(searchParams.get('redirect'), '/');

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(redirectTarget);
    }
  }, [isAuthenticated, isLoading, redirectTarget, router]);

  if (isLoading || isAuthenticated) {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}
