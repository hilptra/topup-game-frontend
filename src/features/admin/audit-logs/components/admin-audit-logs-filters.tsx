'use client';

import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectField, type SelectOption } from '@/components/ui/select';
import type { AdminAuditLogFiltersMeta } from '@/types';

interface AdminAuditLogsFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  action: string;
  onActionChange: (value: string) => void;
  adminUserId: string;
  onAdminUserIdChange: (value: string) => void;
  targetType: string;
  onTargetTypeChange: (value: string) => void;
  fromDate: string;
  onFromDateChange: (value: string) => void;
  toDate: string;
  onToDateChange: (value: string) => void;
  filtersMeta?: AdminAuditLogFiltersMeta;
  hasActiveFilters: boolean;
  onReset: () => void;
  disabled?: boolean;
}

export function AdminAuditLogsFilters({
  search,
  onSearchChange,
  action,
  onActionChange,
  adminUserId,
  onAdminUserIdChange,
  targetType,
  onTargetTypeChange,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  filtersMeta,
  hasActiveFilters,
  onReset,
  disabled = false,
}: AdminAuditLogsFiltersProps) {
  const actionOptions: SelectOption[] = [
    { value: '', label: 'Semua Action' },
    ...(filtersMeta?.actions ?? []).map((item) => ({
      value: item,
      label: item,
    })),
  ];

  const adminOptions: SelectOption[] = [
    { value: '', label: 'Semua Admin' },
    ...(filtersMeta?.admins ?? []).map((admin) => ({
      value: String(admin.id),
      label: `${admin.name} (${admin.email})`,
    })),
  ];

  const targetTypeOptions: SelectOption[] = [
    { value: '', label: 'Semua Target' },
    ...(filtersMeta?.target_types ?? []).map((item) => ({
      value: item,
      label: item,
    })),
  ];

  return (
    <section
      aria-label="Filter dan pencarian audit log"
      className="rounded-2xl border border-border bg-surface/90 p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-12">
        <div className="sm:col-span-2 xl:col-span-4">
          <label
            htmlFor="admin-audit-logs-search"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Cari Audit Log
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="admin-audit-logs-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Action, deskripsi, admin, target ID, log ID..."
              disabled={disabled}
              className="pl-10 pr-9"
            />
            {search.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                disabled={disabled}
                aria-label="Bersihkan pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="xl:col-span-3">
          <label
            htmlFor="admin-audit-logs-action"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Action
          </label>
          <SelectField
            id="admin-audit-logs-action"
            value={action}
            onValueChange={onActionChange}
            options={actionOptions}
            placeholder="Semua Action"
            disabled={disabled}
          />
        </div>

        <div className="xl:col-span-3">
          <label
            htmlFor="admin-audit-logs-admin"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Admin
          </label>
          <SelectField
            id="admin-audit-logs-admin"
            value={adminUserId}
            onValueChange={onAdminUserIdChange}
            options={adminOptions}
            placeholder="Semua Admin"
            disabled={disabled}
          />
        </div>

        <div className="xl:col-span-2">
          <label
            htmlFor="admin-audit-logs-target-type"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Target Type
          </label>
          <SelectField
            id="admin-audit-logs-target-type"
            value={targetType}
            onValueChange={onTargetTypeChange}
            options={targetTypeOptions}
            placeholder="Semua Target"
            disabled={disabled}
          />
        </div>

        <div className="xl:col-span-3">
          <label
            htmlFor="admin-audit-logs-from-date"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Dari Tanggal
          </label>
          <Input
            id="admin-audit-logs-from-date"
            type="date"
            value={fromDate}
            onChange={(event) => onFromDateChange(event.target.value)}
            disabled={disabled}
          />
        </div>

        <div className="xl:col-span-3">
          <label
            htmlFor="admin-audit-logs-to-date"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Sampai Tanggal
          </label>
          <Input
            id="admin-audit-logs-to-date"
            type="date"
            value={toDate}
            onChange={(event) => onToDateChange(event.target.value)}
            disabled={disabled}
          />
        </div>

        <div className="flex items-end sm:col-span-2 xl:col-span-6 xl:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            disabled={disabled || !hasActiveFilters}
            className="w-full sm:w-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Filter
          </Button>
        </div>
      </div>
    </section>
  );
}
