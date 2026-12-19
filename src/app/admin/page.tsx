'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { DashboardFilters } from '@/features/admin/components/dashboard-filters';
import { DashboardKpiCards } from '@/features/admin/components/dashboard-kpi-cards';
import { DashboardWidgets } from '@/features/admin/components/dashboard-widgets';

const DashboardCharts = dynamic(
  () =>
    import('@/features/admin/components/dashboard-charts').then(
      (mod) => mod.DashboardCharts
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Skeleton className="h-80 w-full rounded-2xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    ),
  }
);
import { useAdminDashboardQuery } from '@/features/admin/hooks/use-admin-dashboard';
import { buildPresetRange } from '@/features/admin/utils/admin-dashboard';
import { getApiErrorMessage, isApiError } from '@/lib/axios';
import type { AdminDashboardQueryParams } from '@/types';

export default function AdminDashboardPage() {
  const [filters, setFilters] = useState<AdminDashboardQueryParams>(() => {
    const initial = buildPresetRange('30d');
    return {
      from: initial.from,
      to: initial.to,
      group_by: initial.group_by,
    };
  });

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    dataUpdatedAt,
    refetch,
  } = useAdminDashboardQuery(filters);

  const lastUpdatedText =
    dataUpdatedAt > 0
      ? new Intl.DateTimeFormat('id-ID', {
          dateStyle: 'medium',
          timeStyle: 'medium',
        }).format(new Date(dataUpdatedAt))
      : '-';

  const isForbidden = isApiError(error) && error.status === 403;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Analytics"
        title="Dashboard Operasional"
        description="Pantau pendapatan PAID, tren order, status pembayaran, top-up, dan item yang memerlukan rekonsiliasi secara real-time dari server."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-right text-xs text-muted-foreground">
              <p>
                Periode:{' '}
                <span className="font-semibold text-foreground">
                  {data?.filters.from ?? filters.from} s/d {data?.filters.to ?? filters.to}
                </span>
              </p>
              <p>Terakhir diperbarui: {lastUpdatedText}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="default"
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
              <span>{isFetching ? 'Memuat...' : 'Refresh'}</span>
            </Button>
          </div>
        }
      />

      <DashboardFilters
        value={filters}
        isFetching={isFetching}
        onChange={setFilters}
      />

      {isError ? (
        <StatePanel
          tone="error"
          role="alert"
          icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
          title={
            isForbidden
              ? 'Akses Admin Ditolak'
              : 'Gagal Memuat Data Dashboard'
          }
          description={
            isForbidden
              ? 'Akun Anda tidak memiliki izin administrator untuk mengakses data dashboard ini.'
              : getApiErrorMessage(
                  error,
                  'Terjadi kendala saat mengambil statistik dashboard dari server.'
                )
          }
          action={
            !isForbidden && (
              <Button
                type="button"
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
                <span>Coba Lagi</span>
              </Button>
            )
          }
        />
      ) : (
        <>
          <DashboardKpiCards
            summary={data?.summary}
            isLoading={isLoading}
          />

          <DashboardCharts
            charts={data?.charts}
            isLoading={isLoading}
          />

          <DashboardWidgets
            widgets={data?.widgets}
            isLoading={isLoading}
          />
        </>
      )}
    </div>
  );
}
