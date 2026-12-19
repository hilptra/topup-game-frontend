'use client';

import { useMemo, useState } from 'react';
import { Activity, AlertCircle, RefreshCw, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import type { ReconciliationFilter } from '@/features/admin/orders/components/admin-orders-filters';
import { AdminTopUpDetailModal } from '@/features/admin/top-ups/components/admin-top-up-detail-modal';
import { AdminTopUpsFilters } from '@/features/admin/top-ups/components/admin-top-ups-filters';
import { AdminTopUpsTable } from '@/features/admin/top-ups/components/admin-top-ups-table';
import { useAdminTopUpsQuery } from '@/features/admin/top-ups/hooks/use-admin-top-ups';
import { useDebouncedValue } from '@/features/catalog/hooks/use-catalog';
import { getApiErrorMessage } from '@/lib/axios';
import type { AdminTopUpsQueryParams, TopUpStatus } from '@/types';

const PER_PAGE = 15;

export default function AdminTopUpsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [providerFilter, setProviderFilter] = useState('');
  const [reconciliationFilter, setReconciliationFilter] =
    useState<ReconciliationFilter>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);

  const [selectedTopUpId, setSelectedTopUpId] = useState<number | null>(null);

  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const effectiveSearch =
    searchInput.trim() === '' ? '' : debouncedSearch.trim();

  const queryParams = useMemo<AdminTopUpsQueryParams>(
    () => ({
      q: effectiveSearch || undefined,
      status: (statusFilter || undefined) as TopUpStatus | undefined,
      provider: providerFilter || undefined,
      reconciliation_required:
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
      statusFilter,
      providerFilter,
      reconciliationFilter,
      fromDate,
      toDate,
      page,
    ]
  );

  const topUpsQuery = useAdminTopUpsQuery(queryParams);

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      statusFilter ||
      providerFilter ||
      reconciliationFilter !== 'all' ||
      fromDate ||
      toDate
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setStatusFilter('');
    setProviderFilter('');
    setReconciliationFilter('all');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const topUps = topUpsQuery.data?.data ?? [];
  const meta = topUpsQuery.data?.meta;
  const filtersMeta = meta?.filters;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fulfillment Monitoring"
        title="Top-Up Transactions"
        description="Pantau proses pengiriman item top-up ke provider, jumlah percobaan, referensi eksternal, dan transaksi yang memerlukan rekonsiliasi."
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void topUpsQuery.refetch();
            }}
            disabled={topUpsQuery.isFetching}
            aria-busy={topUpsQuery.isFetching}
          >
            <RefreshCw
              className={`h-4 w-4 ${topUpsQuery.isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>
        }
      />

      <AdminTopUpsFilters
        search={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value);
          setPage(1);
        }}
        status={statusFilter}
        onStatusChange={(value) => {
          setStatusFilter(value);
          setPage(1);
        }}
        provider={providerFilter}
        onProviderChange={(value) => {
          setProviderFilter(value);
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
        disabled={topUpsQuery.isLoading}
      />

      {topUpsQuery.isLoading ? (
        <div className="space-y-3 rounded-2xl border border-border bg-surface/90 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : topUpsQuery.isError ? (
        <StatePanel
          tone="error"
          role="alert"
          icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
          title="Gagal Memuat Transaksi Top-Up"
          description={getApiErrorMessage(
            topUpsQuery.error,
            'Terjadi kesalahan saat mengambil data transaksi top-up.'
          )}
          action={
            <Button
              type="button"
              onClick={() => {
                void topUpsQuery.refetch();
              }}
            >
              Coba Lagi
            </Button>
          }
        />
      ) : topUps.length === 0 ? (
        hasActiveFilters ? (
          <StatePanel
            icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
            title="Tidak Ada Transaksi yang Cocok"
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
            icon={<Activity className="h-6 w-6" aria-hidden="true" />}
            title="Belum Ada Transaksi Top-Up"
            description="Transaksi pengiriman item top-up akan tampil di halaman ini secara otomatis."
          />
        )
      ) : (
        <AdminTopUpsTable
          topUps={topUps}
          meta={meta}
          onSelectTopUp={(tx) => setSelectedTopUpId(tx.id)}
          onPageChange={(nextPage) => setPage(nextPage)}
        />
      )}

      <AdminTopUpDetailModal
        open={selectedTopUpId !== null}
        topUpId={selectedTopUpId}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setSelectedTopUpId(null);
          }
        }}
      />
    </div>
  );
}
