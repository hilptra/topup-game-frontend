'use client';

import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectField, type SelectOption } from '@/components/ui/select';
import type { AdminUserFiltersMeta } from '@/types';

export type UserVerificationFilter = 'all' | 'verified' | 'unverified';

const ROLE_LABELS: Record<string, string> = {
  customer: 'Customer',
  admin: 'Admin',
};

const VERIFICATION_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'Semua Verifikasi' },
  { value: 'verified', label: 'Terverifikasi' },
  { value: 'unverified', label: 'Belum Verifikasi' },
];

interface AdminUsersFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  role: string;
  onRoleChange: (value: string) => void;
  verification: UserVerificationFilter;
  onVerificationChange: (value: UserVerificationFilter) => void;
  fromDate: string;
  onFromDateChange: (value: string) => void;
  toDate: string;
  onToDateChange: (value: string) => void;
  filtersMeta?: AdminUserFiltersMeta;
  hasActiveFilters: boolean;
  onReset: () => void;
  disabled?: boolean;
}

export function AdminUsersFilters({
  search,
  onSearchChange,
  role,
  onRoleChange,
  verification,
  onVerificationChange,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  filtersMeta,
  hasActiveFilters,
  onReset,
  disabled = false,
}: AdminUsersFiltersProps) {
  const roles = filtersMeta?.roles ?? ['customer', 'admin'];
  const roleOptions: SelectOption[] = [
    { value: '', label: 'Semua Role' },
    ...roles.map((item) => ({
      value: item,
      label: ROLE_LABELS[item] ?? item,
    })),
  ];

  return (
    <div className="rounded-2xl border border-border bg-surface/90 p-3.5 shadow-sm sm:p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-4">
          <label
            htmlFor="admin-users-search"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Cari ID, Nama, atau Email
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="admin-users-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="User ID, nama, atau email..."
              disabled={disabled}
              className="w-full pl-10 pr-9"
            />
            {search.trim().length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus kata kunci pencarian"
                className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-white/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-users-role-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Role
          </span>
          <SelectField
            id="admin-users-role"
            labelId="admin-users-role-label"
            value={role}
            onValueChange={onRoleChange}
            options={roleOptions}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-users-verification-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Verifikasi Email
          </span>
          <SelectField
            id="admin-users-verification"
            labelId="admin-users-verification-label"
            value={verification}
            onValueChange={(value) => {
              if (
                value === 'all' ||
                value === 'verified' ||
                value === 'unverified'
              ) {
                onVerificationChange(value);
              }
            }}
            options={VERIFICATION_OPTIONS}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="admin-users-from"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Dari Tanggal
          </label>
          <Input
            id="admin-users-from"
            type="date"
            value={fromDate}
            onChange={(event) => onFromDateChange(event.target.value)}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="admin-users-to"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Sampai Tanggal
          </label>
          <Input
            id="admin-users-to"
            type="date"
            value={toDate}
            min={fromDate || undefined}
            onChange={(event) => onToDateChange(event.target.value)}
            disabled={disabled}
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-3 flex justify-end border-t border-border/60 pt-3">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onReset}
            disabled={disabled}
            className="w-full sm:w-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filter</span>
          </Button>
        </div>
      )}
    </div>
  );
}
