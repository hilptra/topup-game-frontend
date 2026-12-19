'use client';

import { useMemo, useState } from 'react';
import { RefreshCw, ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { AdminAuditLogDetailModal } from '@/features/admin/audit-logs/components/admin-audit-log-detail-modal';
import { AdminAuditLogsFilters } from '@/features/admin/audit-logs/components/admin-audit-logs-filters';
import { AdminAuditLogsTable } from '@/features/admin/audit-logs/components/admin-audit-logs-table';
import { useAdminAuditLogsQuery } from '@/features/admin/audit-logs/hooks/use-admin-audit-logs';
import { useDebouncedValue } from '@/features/catalog/hooks/use-catalog';
import { getApiErrorMessage } from '@/lib/axios';
import type { AdminAuditLog, AdminAuditLogsQueryParams } from '@/types';

const DEFAULT_PER_PAGE = 15;

export default function AdminAuditLogsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [action, setAction] = useState('');
  const [adminUserId, setAdminUserId] = useState('');
  const [targetType, setTargetType] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AdminAuditLog | null>(null);

  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const trimmedSearch = debouncedSearch.trim();
  const isDateRangeInvalid = Boolean(fromDate && toDate && fromDate > toDate);

  const queryParams = useMemo<AdminAuditLogsQueryParams>(() => {
    const params: AdminAuditLogsQueryParams = {
      page,
      per_page: DEFAULT_PER_PAGE,
    };

    if (trimmedSearch) params.q = trimmedSearch;
    if (action) params.action = action;

    const parsedAdminId = Number.parseInt(adminUserId, 10);
    if (Number.isInteger(parsedAdminId) && parsedAdminId > 0) {
      params.admin_user_id = parsedAdminId;
    }

    if (targetType) params.target_type = targetType;

    if (!isDateRangeInvalid) {
      if (fromDate) params.from = fromDate;
      if (toDate) params.to = toDate;
    }

    return params;
  }, [
    action,
    adminUserId,
    fromDate,
    isDateRangeInvalid,
    page,
    targetType,
    toDate,
    trimmedSearch,
  ]);

  const auditLogsQuery = useAdminAuditLogsQuery(queryParams);
  const logs = auditLogsQuery.data?.data ?? [];
  const meta = auditLogsQuery.data?.meta;

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      action ||
      adminUserId ||
      targetType ||
      fromDate ||
      toDate,
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setAction('');
    setAdminUserId('');
    setTargetType('');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Pantau riwayat aktivitas admin beserta perubahan metadata yang telah disanitasi secara read-only."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void auditLogsQuery.refetch()}
            disabled={auditLogsQuery.isFetching}
          >
            <RefreshCw
              className={`h-4 w-4 ${auditLogsQuery.isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Muat Ulang
          </Button>
        }
      />

      <AdminAuditLogsFilters
        search={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value);
          setPage(1);
        }}
        action={action}
        onActionChange={(value) => {
          setAction(value);
          setPage(1);
        }}
        adminUserId={adminUserId}
        onAdminUserIdChange={(value) => {
          setAdminUserId(value);
          setPage(1);
        }}
        targetType={targetType}
        onTargetTypeChange={(value) => {
          setTargetType(value);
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
        filtersMeta={meta?.filters}
        hasActiveFilters={hasActiveFilters}
        onReset={handleResetFilters}
        disabled={auditLogsQuery.isLoading}
      />

      {isDateRangeInvalid ? (
        <StatePanel
          tone="warning"
          role="status"
          icon={<ScrollText className="h-6 w-6" aria-hidden="true" />}
          title="Rentang tanggal tidak valid"
          description="Tanggal mulai tidak boleh melebihi tanggal akhir. Silakan sesuaikan filter tanggal."
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResetFilters}
            >
              Reset Filter
            </Button>
          }
        />
      ) : auditLogsQuery.isLoading ? (
        <div
          className="space-y-3 rounded-2xl border border-border bg-surface/90 p-5"
          aria-label="Memuat daftar audit log"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : auditLogsQuery.isError ? (
        <StatePanel
          tone="error"
          role="alert"
          icon={<ScrollText className="h-6 w-6" aria-hidden="true" />}
          title="Gagal memuat audit log"
          description={getApiErrorMessage(
            auditLogsQuery.error,
            'Terjadi gangguan saat mengambil data audit log.',
          )}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void auditLogsQuery.refetch()}
            >
              Coba Lagi
            </Button>
          }
        />
      ) : logs.length === 0 ? (
        <StatePanel
          icon={<ScrollText className="h-6 w-6" aria-hidden="true" />}
          title={
            hasActiveFilters
              ? 'Tidak ada audit log yang cocok'
              : 'Belum ada aktivitas audit log'
          }
          description={
            hasActiveFilters
              ? 'Tidak ditemukan catatan aktivitas yang sesuai dengan filter saat ini.'
              : 'Belum ada aktivitas administratif yang tercatat di sistem.'
          }
          action={
            hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
              >
                Reset Filter
              </Button>
            ) : undefined
          }
        />
      ) : (
        <AdminAuditLogsTable
          logs={logs}
          meta={meta}
          onSelectLog={(log) => setSelectedLog(log)}
          onPageChange={setPage}
        />
      )}

      <AdminAuditLogDetailModal
        log={selectedLog}
        open={selectedLog !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedLog(null);
          }
        }}
      />
    </div>
  );
}
