'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Receipt,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { Navbar } from '@/components/layout/navbar';
import { RequireAuth } from '@/features/auth/components/auth-guard';
import { formatRupiah } from '@/features/catalog/utils/format-currency';
import { useOrdersQuery } from '@/features/orders/hooks/use-orders';
import {
  formatOrderTimestamp,
  getOrderStatusMeta,
} from '@/features/orders/utils/order-display';
import { getApiErrorMessage } from '@/lib/axios';

const ORDERS_PER_PAGE = 15;

function OrdersListSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="h-5 w-44 rounded bg-slate-200" />
            <div className="h-6 w-32 rounded-full bg-slate-200" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="h-4 w-32 rounded bg-slate-100" />
            <div className="h-4 w-28 rounded bg-slate-100" />
            <div className="h-4 w-24 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

function OrdersPageContent() {
  const [page, setPage] = useState(1);
  const {
    data: paginatedOrders,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useOrdersQuery({ page, per_page: ORDERS_PER_PAGE });

  const orders = paginatedOrders?.data ?? [];
  const meta = paginatedOrders?.meta;
  const currentPage = meta?.current_page ?? page;
  const lastPage = meta?.last_page ?? 1;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded text-xs font-medium text-[#0B1736] transition-colors hover:text-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Katalog Game</span>
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0B1736] sm:text-3xl">
            Daftar Pesanan Saya
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Periksa status pesanan Anda yang tercatat di server.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          disabled={isFetching}
          aria-busy={isFetching}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1736] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isFetching ? 'Memuat...' : 'Muat Ulang'}</span>
        </button>
      </div>

      {isLoading ? (
        <OrdersListSkeleton />
      ) : isError ? (
        <div
          role="alert"
          className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-[#0B1736]">
            Daftar Pesanan Belum Dapat Dimuat
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {getApiErrorMessage(
              error,
              'Terjadi kendala saat mengambil daftar pesanan Anda dari server.'
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              void refetch();
            }}
            disabled={isFetching}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isFetching ? 'Memuat...' : 'Coba Lagi'}</span>
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-[#0B1736]">
            Belum Ada Pesanan
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Anda belum memiliki riwayat pesanan top-up. Pilih game favorit Anda untuk membuat pesanan pertama.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          >
            <span>Lihat Katalog Game</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <ul className="space-y-4">
            {orders.map((order) => {
              const statusMeta = getOrderStatusMeta(order.status);
              const createdAtLabel = formatOrderTimestamp(order.created_at);

              return (
                <li key={order.id}>
                  <Link
                    href={`/orders/${encodeURIComponent(String(order.id))}`}
                    className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-orange-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                  >
                    <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2.5">
                        <Receipt
                          className="h-4 w-4 shrink-0 text-orange-600"
                          aria-hidden="true"
                        />
                        <span className="font-mono text-sm font-bold text-[#0B1736]">
                          {order.order_number}
                        </span>
                      </div>

                      <span
                        className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
                      >
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {statusMeta.label} ({order.status})
                        </span>
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4 sm:items-end">
                      <div>
                        <p className="text-xs font-medium text-slate-500">Produk</p>
                        <p className="mt-0.5 text-sm font-bold text-[#0B1736]">
                          {order.product_name}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          Akun Tujuan
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-slate-800 break-all">
                          {order.game_account_id}
                          {order.game_server_id ? ` (${order.game_server_id})` : ''}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          Waktu Dibuat
                        </p>
                        <p className="mt-0.5 text-sm text-slate-700">
                          {createdAtLabel ?? '-'}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 sm:justify-end">
                        <div className="sm:text-right">
                          <p className="text-xs font-medium text-slate-500">
                            Nominal
                          </p>
                          <p className="mt-0.5 text-base font-extrabold text-orange-600">
                            {formatRupiah(order.price)}
                          </p>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          {meta && meta.last_page > 1 && (
            <nav
              aria-label="Navigasi halaman pesanan"
              className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 sm:flex-row"
            >
              <p className="text-xs text-slate-600">
                Halaman <span className="font-semibold">{currentPage}</span> dari{' '}
                <span className="font-semibold">{lastPage}</span> ({meta.total}{' '}
                pesanan)
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage <= 1 || isFetching}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1736] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPage((prev) => Math.min(lastPage, prev + 1))}
                  disabled={currentPage >= lastPage || isFetching}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1736] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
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
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <Navbar />
        <OrdersPageContent />
      </div>
    </RequireAuth>
  );
}
