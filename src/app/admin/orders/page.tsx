'use client';

import { useMemo, useState } from 'react';
import { AlertCircle, Receipt, RefreshCw, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { AdminOrderDetailModal } from '@/features/admin/orders/components/admin-order-detail-modal';
import {
  AdminOrdersFilters,
  type ReconciliationFilter,
} from '@/features/admin/orders/components/admin-orders-filters';
import { AdminOrdersTable } from '@/features/admin/orders/components/admin-orders-table';
import { useAdminOrdersQuery } from '@/features/admin/orders/hooks/use-admin-orders';
import { useDebouncedValue } from '@/features/catalog/hooks/use-catalog';
import { getApiErrorMessage } from '@/lib/axios';
import type {
  AdminOrdersQueryParams,
  OrderStatus,
  PaymentStatus,
  TopUpStatus,
} from '@/types';

const PER_PAGE = 15;

export default function AdminOrdersPage() {
  const [searchInput, setSearchInput] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [topUpStatusFilter, setTopUpStatusFilter] = useState('');
  const [reconciliationFilter, setReconciliationFilter] =
    useState<ReconciliationFilter>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);

  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const effectiveSearch =
    searchInput.trim() === '' ? '' : debouncedSearch.trim();

  const queryParams = useMemo<AdminOrdersQueryParams>(
    () => ({
      q: effectiveSearch || undefined,
      status: (orderStatusFilter || undefined) as OrderStatus | undefined,
      payment_status: (paymentStatusFilter || undefined) as
        | PaymentStatus
        | undefined,
      top_up_status: (topUpStatusFilter || undefined) as
        | TopUpStatus
        | undefined,
      needs_reconciliation:
        reconciliationFilter === 'all'
          ? undefined
          : reconciliationFilter === 'yes',
      from: fromDate || undefined,
      to: toDate || undefined,
      page,
      per_page: PER_PAGE,
    }),
    [
      effectiveSearch,
      orderStatusFilter,
      paymentStatusFilter,
      topUpStatusFilter,
      reconciliationFilter,
      fromDate,
      toDate,
      page,
    ]
  );

  const ordersQuery = useAdminOrdersQuery(queryParams);

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      orderStatusFilter ||
      paymentStatusFilter ||
      topUpStatusFilter ||
      reconciliationFilter !== 'all' ||
      fromDate ||
      toDate
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setOrderStatusFilter('');
    setPaymentStatusFilter('');
    setTopUpStatusFilter('');
    setReconciliationFilter('all');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const orders = ordersQuery.data?.data ?? [];
  const meta = ordersQuery.data?.meta;
  const filtersMeta = meta?.filters;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Transaction Monitoring"
        title="Manajemen Order"
        description="Pantau pesanan pelanggan, snapshot harga historis, riwayat percobaan pembayaran, status top-up, dan item yang memerlukan rekonsiliasi."
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void ordersQuery.refetch();
            }}
            disabled={ordersQuery.isFetching}
            aria-busy={ordersQuery.isFetching}
          >
            <RefreshCw
              className={`h-4 w-4 ${ordersQuery.isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>
        }
      />

      <AdminOrdersFilters
        search={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value);
          setPage(1);
        }}
        orderStatus={orderStatusFilter}
        onOrderStatusChange={(value) => {
          setOrderStatusFilter(value);
          setPage(1);
        }}
        paymentStatus={paymentStatusFilter}
        onPaymentStatusChange={(value) => {
          setPaymentStatusFilter(value);
          setPage(1);
        }}
        topUpStatus={topUpStatusFilter}
        onTopUpStatusChange={(value) => {
          setTopUpStatusFilter(value);
          setPage(1);
        }}
        reconciliation={reconciliationFilter}
        onReconciliationChange={(value) => {
          setReconciliationFilter(value);
          setPage(1);
        }}
        fromDate={fromDate}
        onFromDateChange={(value) => {
          setFromDate(value);
          setPage(1);
        }}
        toDate={toDate}
        onToDateChange={(value) => {
          setToDate(value);
          setPage(1);
        }}
        filtersMeta={filtersMeta}
        hasActiveFilters={hasActiveFilters}
        onReset={handleResetFilters}
        disabled={ordersQuery.isLoading}
      />

      {ordersQuery.isLoading ? (
        <div className="space-y-3 rounded-2xl border border-border bg-surface/90 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : ordersQuery.isError ? (
        <StatePanel
          tone="error"
          role="alert"
          icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
          title="Gagal Memuat Daftar Order"
          description={getApiErrorMessage(
            ordersQuery.error,
            'Terjadi kesalahan saat mengambil data pesanan.'
          )}
          action={
            <Button
              type="button"
              onClick={() => {
                void ordersQuery.refetch();
              }}
            >
              Coba Lagi
            </Button>
          }
        />
      ) : orders.length === 0 ? (
        hasActiveFilters ? (
          <StatePanel
            icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
            title="Tidak Ada Order yang Cocok"
            description="Coba ubah kata kunci pencarian atau reset filter yang sedang aktif."
            action={
              <Button
                type="button"
                variant="outline"
                onClick={handleResetFilters}
              >
                Reset Filter
              </Button>
            }
          />
        ) : (
          <StatePanel
            icon={<Receipt className="h-6 w-6" aria-hidden="true" />}
            title="Belum Ada Pesanan"
            description="Pesanan pelanggan yang masuk akan tampil di halaman ini secara otomatis."
          />
        )
      ) : (
        <AdminOrdersTable
          orders={orders}
          meta={meta}
          onSelectOrder={(order) => setSelectedOrderId(order.id)}
          onPageChange={(nextPage) => setPage(nextPage)}
        />
      )}

      <AdminOrderDetailModal
        open={selectedOrderId !== null}
        orderId={selectedOrderId}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setSelectedOrderId(null);
          }
        }}
      />
    </div>
  );
}
