'use client';

import { useMemo, useState } from 'react';
import { AlertCircle, CreditCard, RefreshCw, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import type { ReconciliationFilter } from '@/features/admin/orders/components/admin-orders-filters';
import { AdminPaymentDetailModal } from '@/features/admin/payments/components/admin-payment-detail-modal';
import { AdminPaymentsFilters } from '@/features/admin/payments/components/admin-payments-filters';
import { AdminPaymentsTable } from '@/features/admin/payments/components/admin-payments-table';
import { useAdminPaymentsQuery } from '@/features/admin/payments/hooks/use-admin-payments';
import { useDebouncedValue } from '@/features/catalog/hooks/use-catalog';
import { getApiErrorMessage } from '@/lib/axios';
import type { AdminPaymentsQueryParams, PaymentStatus } from '@/types';

const PER_PAGE = 15;

export default function AdminPaymentsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('');
  const [reconciliationFilter, setReconciliationFilter] =
    useState<ReconciliationFilter>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);

  const [selectedPaymentId, setSelectedPaymentId] = useState<number | null>(
    null
  );

  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const effectiveSearch =
    searchInput.trim() === '' ? '' : debouncedSearch.trim();

  const queryParams = useMemo<AdminPaymentsQueryParams>(
    () => ({
      q: effectiveSearch || undefined,
      status: (statusFilter || undefined) as PaymentStatus | undefined,
      payment_method: paymentMethodFilter || undefined,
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
      statusFilter,
      paymentMethodFilter,
      reconciliationFilter,
      fromDate,
      toDate,
      page,
    ]
  );

  const paymentsQuery = useAdminPaymentsQuery(queryParams);

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      statusFilter ||
      paymentMethodFilter ||
      reconciliationFilter !== 'all' ||
      fromDate ||
      toDate
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setStatusFilter('');
    setPaymentMethodFilter('');
    setReconciliationFilter('all');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const payments = paymentsQuery.data?.data ?? [];
  const meta = paymentsQuery.data?.meta;
  const filtersMeta = meta?.filters;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Payment Monitoring"
        title="Manajemen Pembayaran"
        description="Pantau transaksi pembayaran Midtrans Sandbox, percobaan pembayaran, status gateway/FDS, dan item yang memerlukan rekonsiliasi."
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void paymentsQuery.refetch();
            }}
            disabled={paymentsQuery.isFetching}
            aria-busy={paymentsQuery.isFetching}
          >
            <RefreshCw
              className={`h-4 w-4 ${paymentsQuery.isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>
        }
      />

      <AdminPaymentsFilters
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
        paymentMethod={paymentMethodFilter}
        onPaymentMethodChange={(value) => {
          setPaymentMethodFilter(value);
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
        disabled={paymentsQuery.isLoading}
      />

      {paymentsQuery.isLoading ? (
        <div className="space-y-3 rounded-2xl border border-border bg-surface/90 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : paymentsQuery.isError ? (
        <StatePanel
          tone="error"
          role="alert"
          icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
          title="Gagal Memuat Daftar Pembayaran"
          description={getApiErrorMessage(
            paymentsQuery.error,
            'Terjadi kesalahan saat mengambil data pembayaran.'
          )}
          action={
            <Button
              type="button"
              onClick={() => {
                void paymentsQuery.refetch();
              }}
            >
              Coba Lagi
            </Button>
          }
        />
      ) : payments.length === 0 ? (
        hasActiveFilters ? (
          <StatePanel
            icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
            title="Tidak Ada Pembayaran yang Cocok"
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
            icon={<CreditCard className="h-6 w-6" aria-hidden="true" />}
            title="Belum Ada Pembayaran"
            description="Transaksi pembayaran yang masuk akan tampil di halaman ini secara otomatis."
          />
        )
      ) : (
        <AdminPaymentsTable
          payments={payments}
          meta={meta}
          onSelectPayment={(payment) => setSelectedPaymentId(payment.id)}
          onPageChange={(nextPage) => setPage(nextPage)}
        />
      )}

      <AdminPaymentDetailModal
        open={selectedPaymentId !== null}
        paymentId={selectedPaymentId}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setSelectedPaymentId(null);
          }
        }}
      />
    </div>
  );
}
