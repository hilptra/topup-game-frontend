'use client';

import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectField, type SelectOption } from '@/components/ui/select';
import type { ReconciliationFilter } from '@/features/admin/orders/components/admin-orders-filters';
import { getTopUpStatusLabel } from '@/features/admin/orders/utils/admin-orders';
import { formatProviderLabel } from '@/features/admin/top-ups/utils/admin-top-ups';
import type { AdminTopUpFiltersMeta, TopUpStatus } from '@/types';

const DEFAULT_TOP_UP_STATUSES: TopUpStatus[] = [
  'pending',
  'in_flight',
  'reconciling',
  'success',
  'failed',
];

const RECONCILIATION_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'Semua Rekonsiliasi' },
  { value: 'yes', label: 'Wajib Rekonsiliasi' },
  { value: 'no', label: 'Tidak Wajib' },
];

interface AdminTopUpsFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  provider: string;
  onProviderChange: (value: string) => void;
  reconciliation: ReconciliationFilter;
  onReconciliationChange: (value: ReconciliationFilter) => void;
  fromDate: string;
  onFromDateChange: (value: string) => void;
  toDate: string;
  onToDateChange: (value: string) => void;
  filtersMeta?: AdminTopUpFiltersMeta;
  hasActiveFilters: boolean;
  onReset: () => void;
  disabled?: boolean;
}

export function AdminTopUpsFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  provider,
  onProviderChange,
  reconciliation,
  onReconciliationChange,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  filtersMeta,
  hasActiveFilters,
  onReset,
  disabled = false,
}: AdminTopUpsFiltersProps) {
  const statusOptions: SelectOption[] = [
    { value: '', label: 'Semua Status' },
    ...(filtersMeta?.statuses ?? DEFAULT_TOP_UP_STATUSES).map((item) => ({
      value: item,
      label: getTopUpStatusLabel(item),
    })),
  ];

  const providerOptions: SelectOption[] = [
    { value: '', label: 'Semua Provider' },
    ...(filtersMeta?.providers ?? []).map((item) => ({
      value: item,
      label: formatProviderLabel(item),
    })),
  ];

  return (
    <div className="rounded-2xl border border-border bg-surface/90 p-3.5 shadow-sm sm:p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-4">
          <label
            htmlFor="admin-topups-search"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Cari Referensi / Order / Akun / Pelanggan
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="admin-topups-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Ref provider, no. order, akun game..."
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

        <div className="lg:col-span-3">
          <span
            id="admin-topups-status-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Status Top-Up
          </span>
          <SelectField
            id="admin-topups-status"
            labelId="admin-topups-status-label"
            value={status}
            onValueChange={onStatusChange}
            options={statusOptions}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-topups-provider-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Provider
          </span>
          <SelectField
            id="admin-topups-provider"
            labelId="admin-topups-provider-label"
            value={provider}
            onValueChange={onProviderChange}
            options={providerOptions}
            disabled={disabled}
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <span
            id="admin-topups-recon-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Rekonsiliasi
          </span>
          <SelectField
            id="admin-topups-recon"
            labelId="admin-topups-recon-label"
            value={reconciliation}
            onValueChange={(value) => {
              if (value === 'all' || value === 'yes' || value === 'no') {
                onReconciliationChange(value);
              }
            }}
            options={RECONCILIATION_OPTIONS}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-3">
          <label
            htmlFor="admin-topups-from"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Dari Tanggal
          </label>
          <Input
            id="admin-topups-from"
            type="date"
            value={fromDate}
            onChange={(event) => onFromDateChange(event.target.value)}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-3">
          <label
            htmlFor="admin-topups-to"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Sampai Tanggal
          </label>
          <Input
            id="admin-topups-to"
            type="date"
            value={toDate}
            min={fromDate || undefined}
            onChange={(event) => onToDateChange(event.target.value)}
            disabled={disabled}
          />
        </div>

        {hasActiveFilters && (
          <div className="flex items-end sm:col-span-2 lg:col-span-6 lg:justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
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
    </div>
  );
}
