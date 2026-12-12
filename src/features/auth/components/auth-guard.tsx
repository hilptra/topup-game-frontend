'use client';

import { useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getSafeRedirectPath } from '@/lib/form-errors';

function AuthLoadingScreen() {
  return (
    <div className="min-h-screen bg-[#090D16] text-slate-300 flex flex-col items-center justify-center gap-3">
      <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
      <p className="text-sm">Memeriksa sesi akun...</p>
    </div>
  );
}

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const safeNext = getSafeRedirectPath(pathname, '/');
      const target =
        safeNext !== '/'
          ? `/login?redirect=${encodeURIComponent(safeNext)}`
          : '/login';
      router.replace(target);
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  if (isLoading || !isAuthenticated) {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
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
