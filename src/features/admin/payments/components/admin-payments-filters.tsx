'use client';

import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectField, type SelectOption } from '@/components/ui/select';
import { getPaymentStatusLabel } from '@/features/admin/orders/utils/admin-orders';
import type { ReconciliationFilter } from '@/features/admin/orders/components/admin-orders-filters';
import { formatPaymentMethodLabel } from '@/features/admin/payments/utils/admin-payments';
import type { AdminPaymentFiltersMeta, PaymentStatus } from '@/types';

const DEFAULT_PAYMENT_STATUSES: PaymentStatus[] = [
  'pending',
  'paid',
  'challenged',
  'failed',
  'cancelled',
  'expired',
  'refunded',
];

const RECONCILIATION_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'Semua Rekonsiliasi' },
  { value: 'yes', label: 'Perlu Rekonsiliasi' },
  { value: 'no', label: 'Normal (Tidak Perlu)' },
];

interface AdminPaymentsFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  paymentMethod: string;
  onPaymentMethodChange: (value: string) => void;
  reconciliation: ReconciliationFilter;
  onReconciliationChange: (value: ReconciliationFilter) => void;
  fromDate: string;
  onFromDateChange: (value: string) => void;
  toDate: string;
  onToDateChange: (value: string) => void;
  filtersMeta?: AdminPaymentFiltersMeta;
  hasActiveFilters: boolean;
  onReset: () => void;
  disabled?: boolean;
}

export function AdminPaymentsFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  paymentMethod,
  onPaymentMethodChange,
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
}: AdminPaymentsFiltersProps) {
  const statusOptions: SelectOption[] = [
    { value: '', label: 'Semua Status' },
    ...(filtersMeta?.statuses ?? DEFAULT_PAYMENT_STATUSES).map((item) => ({
      value: item,
      label: getPaymentStatusLabel(item),
    })),
  ];

  const methodOptions: SelectOption[] = [
    { value: '', label: 'Semua Metode' },
    ...(filtersMeta?.payment_methods ?? []).map((method) => ({
      value: method,
      label: formatPaymentMethodLabel(method),
    })),
  ];

  return (
    <div className="rounded-2xl border border-border bg-surface/90 p-3.5 shadow-sm sm:p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-4">
          <label
            htmlFor="admin-payments-search"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Cari Transaksi / Order / Pelanggan
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="admin-payments-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Midtrans ID, Order ID, atau email..."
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
            id="admin-payments-status-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Status Payment
          </span>
          <SelectField
            id="admin-payments-status"
            labelId="admin-payments-status-label"
            value={status}
            onValueChange={onStatusChange}
            options={statusOptions}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-payments-method-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Metode
          </span>
          <SelectField
            id="admin-payments-method"
            labelId="admin-payments-method-label"
            value={paymentMethod}
            onValueChange={onPaymentMethodChange}
            options={methodOptions}
            disabled={disabled}
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <span
            id="admin-payments-recon-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Rekonsiliasi
          </span>
          <SelectField
            id="admin-payments-recon"
            labelId="admin-payments-recon-label"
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
            htmlFor="admin-payments-from"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Dari Tanggal
          </label>
          <Input
            id="admin-payments-from"
            type="date"
            value={fromDate}
            onChange={(event) => onFromDateChange(event.target.value)}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-3">
          <label
            htmlFor="admin-payments-to"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Sampai Tanggal
          </label>
          <Input
            id="admin-payments-to"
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
