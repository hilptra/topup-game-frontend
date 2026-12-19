'use client';

import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectField, type SelectOption } from '@/components/ui/select';
import {
  getOrderStatusLabel,
  getPaymentStatusLabel,
  getTopUpStatusLabel,
} from '@/features/admin/orders/utils/admin-orders';
import type {
  AdminOrderFiltersMeta,
  OrderStatus,
  PaymentStatus,
  TopUpStatus,
} from '@/types';

export type ReconciliationFilter = 'all' | 'yes' | 'no';

const DEFAULT_ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'paid',
  'processing',
  'success',
  'failed',
  'expired',
  'cancelled',
];

const DEFAULT_PAYMENT_STATUSES: PaymentStatus[] = [
  'pending',
  'paid',
  'challenged',
  'failed',
  'cancelled',
  'expired',
  'refunded',
];

const DEFAULT_TOP_UP_STATUSES: TopUpStatus[] = [
  'pending',
  'in_flight',
  'reconciling',
  'success',
  'failed',
];

const RECONCILIATION_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'Semua Rekonsiliasi' },
  { value: 'yes', label: 'Perlu Rekonsiliasi' },
  { value: 'no', label: 'Normal (Tidak Perlu)' },
];

interface AdminOrdersFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  orderStatus: string;
  onOrderStatusChange: (value: string) => void;
  paymentStatus: string;
  onPaymentStatusChange: (value: string) => void;
  topUpStatus: string;
  onTopUpStatusChange: (value: string) => void;
  reconciliation: ReconciliationFilter;
  onReconciliationChange: (value: ReconciliationFilter) => void;
  fromDate: string;
  onFromDateChange: (value: string) => void;
  toDate: string;
  onToDateChange: (value: string) => void;
  filtersMeta?: AdminOrderFiltersMeta;
  hasActiveFilters: boolean;
  onReset: () => void;
  disabled?: boolean;
}

export function AdminOrdersFilters({
  search,
  onSearchChange,
  orderStatus,
  onOrderStatusChange,
  paymentStatus,
  onPaymentStatusChange,
  topUpStatus,
  onTopUpStatusChange,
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
}: AdminOrdersFiltersProps) {
  const orderStatusOptions: SelectOption[] = [
    { value: '', label: 'Semua Status Order' },
    ...(filtersMeta?.order_statuses ?? DEFAULT_ORDER_STATUSES).map((s) => ({
      value: s,
      label: getOrderStatusLabel(s),
    })),
  ];

  const paymentStatusOptions: SelectOption[] = [
    { value: '', label: 'Semua Status Payment' },
    ...(filtersMeta?.payment_statuses ?? DEFAULT_PAYMENT_STATUSES).map((s) => ({
      value: s,
      label: getPaymentStatusLabel(s),
    })),
  ];

  const topUpStatusOptions: SelectOption[] = [
    { value: '', label: 'Semua Status Top-Up' },
    ...(filtersMeta?.top_up_statuses ?? DEFAULT_TOP_UP_STATUSES).map((s) => ({
      value: s,
      label: getTopUpStatusLabel(s),
    })),
  ];

  return (
    <div className="rounded-2xl border border-border bg-surface/90 p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-4">
          <label
            htmlFor="admin-orders-search"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Cari Order / Pelanggan / Akun Game
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="admin-orders-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="No. order, ID, akun game, atau email..."
              disabled={disabled}
              className="pl-10 pr-9"
            />
            {search.trim().length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus kata kunci pencarian"
                className="absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-white/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-orders-status-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Status Order
          </span>
          <SelectField
            id="admin-orders-status"
            labelId="admin-orders-status-label"
            value={orderStatus}
            onValueChange={onOrderStatusChange}
            options={orderStatusOptions}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-orders-payment-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Status Payment
          </span>
          <SelectField
            id="admin-orders-payment"
            labelId="admin-orders-payment-label"
            value={paymentStatus}
            onValueChange={onPaymentStatusChange}
            options={paymentStatusOptions}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-orders-topup-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Status Top-Up
          </span>
          <SelectField
            id="admin-orders-topup"
            labelId="admin-orders-topup-label"
            value={topUpStatus}
            onValueChange={onTopUpStatusChange}
            options={topUpStatusOptions}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-orders-recon-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Rekonsiliasi
          </span>
          <SelectField
            id="admin-orders-recon"
            labelId="admin-orders-recon-label"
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
            htmlFor="admin-orders-from"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Dari Tanggal
          </label>
          <Input
            id="admin-orders-from"
            type="date"
            value={fromDate}
            onChange={(event) => onFromDateChange(event.target.value)}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-3">
          <label
            htmlFor="admin-orders-to"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Sampai Tanggal
          </label>
          <Input
            id="admin-orders-to"
            type="date"
            value={toDate}
            min={fromDate || undefined}
            onChange={(event) => onToDateChange(event.target.value)}
            disabled={disabled}
          />
        </div>

        {hasActiveFilters && (
          <div className="flex items-end lg:col-span-6 lg:justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReset}
              disabled={disabled}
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
