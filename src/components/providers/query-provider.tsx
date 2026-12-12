'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { isApiError } from '@/lib/axios';

const PUBLIC_CATALOG_STALE_TIME_MS = 60_000;
const MAX_RETRY_ATTEMPTS = 2;

function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRY_ATTEMPTS) {
    return false;
  }

  if (isApiError(error)) {
    if (error.code === 'CONFIGURATION_ERROR') {
      return false;
    }

    if (error.status !== undefined && error.status >= 400 && error.status < 500) {
      return false;
    }
  }

  return true;
}

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: PUBLIC_CATALOG_STALE_TIME_MS,
            gcTime: 5 * 60_000,
            refetchOnWindowFocus: false,
            retry: shouldRetryQuery,
            retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10_000),
          },
          mutations: {
            retry: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
