'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { RequireAuth } from '@/features/auth/components/auth-guard';
import { OrderCard } from '@/features/orders/components/order-card';
import { useOrdersQuery } from '@/features/orders/hooks/use-orders';
import { getApiErrorMessage } from '@/lib/axios';

const ORDERS_PER_PAGE = 15;

function OrdersListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat daftar pesanan" className="space-y-4">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="rounded-2xl border border-border bg-surface p-5"
        >
          <div className="flex items-center justify-between gap-4 border-b border-border/80 pb-4">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-6 w-36 rounded-full" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function OrdersPageContent() {
  const [page, setPage] = useState(1);
  const [actionFeedback, setActionFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);
  const {
    data: paginatedOrders,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
    isPlaceholderData,
  } = useOrdersQuery({ page, per_page: ORDERS_PER_PAGE });

  const orders = paginatedOrders?.data ?? [];
  const meta = paginatedOrders?.meta;
  const currentPage = meta?.current_page ?? page;
  const lastPage = meta?.last_page ?? 1;
  const isTransitioningPage = isFetching && isPlaceholderData;

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-2 sm:mb-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 rounded py-2 text-xs font-medium text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Katalog Game</span>
        </Link>
      </div>

      <PageHeader
        eyebrow="Riwayat Transaksi"
        title="Daftar Pesanan Saya"
        description="Periksa status pesanan Anda yang tercatat di server."
        className="mb-6"
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void refetch();
            }}
            disabled={isFetching}
            aria-busy={isFetching}
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isFetching ? 'Memuat...' : 'Muat Ulang'}</span>
          </Button>
        }
      />

      {actionFeedback && (
        <div className="mb-4">
          <Alert
            variant={actionFeedback.variant === 'success' ? 'success' : 'error'}
            title={
              actionFeedback.variant === 'success'
                ? 'Pesanan Dibatalkan'
                : 'Pembatalan Gagal'
            }
          >
            {actionFeedback.message}
          </Alert>
        </div>
      )}

      {isLoading ? (
        <OrdersListSkeleton />
      ) : isError ? (
        <StatePanel
          tone="error"
          role="alert"
          icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
          title="Daftar Pesanan Belum Dapat Dimuat"
          description={getApiErrorMessage(
            error,
            'Terjadi kendala saat mengambil daftar pesanan Anda dari server.'
          )}
          action={
            <Button
              type="button"
              onClick={() => {
                void refetch();
              }}
              disabled={isFetching}
            >
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isFetching ? 'Memuat...' : 'Coba Lagi'}</span>
            </Button>
          }
        />
      ) : orders.length === 0 ? (
        <StatePanel
          icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
          title="Belum Ada Pesanan"
          description="Anda belum memiliki riwayat pesanan top-up. Pilih game favorit Anda untuk membuat pesanan pertama."
          action={
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-5 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <span>Lihat Katalog Game</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {isTransitioningPage && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-2 text-xs text-cyan-200"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0 animate-spin text-cyan-400" aria-hidden="true" />
              <span>Memuat halaman pesanan {page}...</span>
            </div>
          )}

          <ul
            aria-busy={isTransitioningPage}
            className={`space-y-4 transition-opacity ${isTransitioningPage ? 'pointer-events-none opacity-60' : ''}`}
          >
            {orders.map((order) => (
              <li key={order.id}>
                <OrderCard
                  order={order}
                  onOrderExpired={() => refetch()}
                  onOrderCancelled={(_updated, message) => {
                    setActionFeedback({ variant: 'success', message });
                  }}
                  onCancelError={(message) => {
                    setActionFeedback({ variant: 'error', message });
                  }}
                />
              </li>
            ))}
          </ul>

          {meta && meta.last_page > 1 && (
            <nav
              aria-label="Navigasi halaman pesanan"
              className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-5 py-3.5 sm:flex-row"
            >
              <p className="text-xs text-muted-foreground">
                Halaman <span className="font-semibold text-foreground">{currentPage}</span>{' '}
                dari <span className="font-semibold text-foreground">{lastPage}</span> (
                {meta.total} pesanan)
              </p>

              <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:items-center sm:gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage <= 1 || isFetching}
                  className="min-h-11"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((prev) => Math.min(lastPage, prev + 1))}
                  disabled={currentPage >= lastPage || isFetching}
                  className="min-h-11"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </nav>
          )}
        </div>
      )}
    </main>
  );
}

export default function OrdersPage() {
  return (
    <RequireAuth>
      <OrdersPageContent />
    </RequireAuth>
  );
}
