'use client';

import { useMemo, useState } from 'react';
import { RefreshCw, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import { AdminUserDetailModal } from '@/features/admin/users/components/admin-user-detail-modal';
import {
  AdminUsersFilters,
  type UserVerificationFilter,
} from '@/features/admin/users/components/admin-users-filters';
import { AdminUsersTable } from '@/features/admin/users/components/admin-users-table';
import { useAdminUsersQuery } from '@/features/admin/users/hooks/use-admin-users';
import { useDebouncedValue } from '@/features/catalog/hooks/use-catalog';
import { getApiErrorMessage } from '@/lib/axios';
import type { AdminUsersQueryParams, UserRole } from '@/types';

const DEFAULT_PER_PAGE = 15;

export default function AdminUsersPage() {
  const [searchInput, setSearchInput] = useState('');
  const [role, setRole] = useState<UserRole | ''>('');
  const [verification, setVerification] = useState<UserVerificationFilter>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const trimmedSearch = debouncedSearch.trim();
  const isDateRangeInvalid = Boolean(fromDate && toDate && fromDate > toDate);

  const queryParams = useMemo<AdminUsersQueryParams>(() => {
    const params: AdminUsersQueryParams = {
      page,
      per_page: DEFAULT_PER_PAGE,
    };

    if (trimmedSearch) params.q = trimmedSearch;
    if (role) params.role = role;
    if (verification === 'verified') params.verified = true;
    if (verification === 'unverified') params.verified = false;
    if (!isDateRangeInvalid) {
      if (fromDate) params.from = fromDate;
      if (toDate) params.to = toDate;
    }

    return params;
  }, [
    fromDate,
    isDateRangeInvalid,
    page,
    role,
    toDate,
    trimmedSearch,
    verification,
  ]);

  const usersQuery = useAdminUsersQuery(queryParams);
  const users = usersQuery.data?.data ?? [];
  const meta = usersQuery.data?.meta;

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      role ||
      verification !== 'all' ||
      fromDate ||
      toDate,
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setRole('');
    setVerification('all');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Pantau akun pelanggan dan admin, status verifikasi email, serta ringkasan aktivitas order secara read-only."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void usersQuery.refetch()}
            disabled={usersQuery.isFetching}
          >
            <RefreshCw
              className={`h-4 w-4 ${usersQuery.isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Muat Ulang
          </Button>
        }
      />

      <AdminUsersFilters
        search={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value);
          setPage(1);
        }}
        role={role}
        onRoleChange={(value) => {
          setRole(value as UserRole | '');
          setPage(1);
        }}
        verification={verification}
        onVerificationChange={(value) => {
          setVerification(value);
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
        disabled={usersQuery.isLoading}
      />

      {isDateRangeInvalid ? (
        <StatePanel
          tone="warning"
          role="status"
          icon={<Users className="h-6 w-6" aria-hidden="true" />}
          title="Rentang tanggal tidak valid"
          description="Tanggal mulai tidak boleh melebihi tanggal akhir. Silakan sesuaikan filter tanggal."
          action={
            <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
              Reset Filter
            </Button>
          }
        />
      ) : usersQuery.isLoading ? (
        <div
          className="space-y-3 rounded-2xl border border-border bg-surface/90 p-5"
          aria-label="Memuat daftar pengguna"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : usersQuery.isError ? (
        <StatePanel
          tone="error"
          role="alert"
          icon={<Users className="h-6 w-6" aria-hidden="true" />}
          title="Gagal memuat daftar pengguna"
          description={getApiErrorMessage(
            usersQuery.error,
            'Terjadi gangguan saat mengambil data pengguna.',
          )}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void usersQuery.refetch()}
            >
              Coba Lagi
            </Button>
          }
        />
      ) : users.length === 0 ? (
        <StatePanel
          icon={<Users className="h-6 w-6" aria-hidden="true" />}
          title={
            hasActiveFilters
              ? 'Tidak ada pengguna yang cocok'
              : 'Belum ada pengguna'
          }
          description={
            hasActiveFilters
              ? 'Tidak ditemukan akun yang sesuai dengan filter pencarian saat ini.'
              : 'Belum ada akun pengguna yang tercatat di sistem.'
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
        <AdminUsersTable
          users={users}
          meta={meta}
          onSelectUser={(user) => setSelectedUserId(user.id)}
          onPageChange={setPage}
        />
      )}

      <AdminUserDetailModal
        open={selectedUserId !== null}
        userId={selectedUserId}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedUserId(null);
          }
        }}
      />
    </div>
  );
}
