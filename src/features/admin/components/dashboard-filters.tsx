'use client';

import { useState } from 'react';
import { Calendar, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SelectField } from '@/components/ui/select';
import {
  buildPresetRange,
  computePreviousComparisonRange,
  type AdminDatePreset,
} from '@/features/admin/utils/admin-dashboard';
import type { AdminDashboardGroupBy, AdminDashboardQueryParams } from '@/types';

interface DashboardFiltersProps {
  value: AdminDashboardQueryParams;
  isFetching: boolean;
  onChange: (next: AdminDashboardQueryParams) => void;
}

const PRESET_OPTIONS: Array<{ key: Exclude<AdminDatePreset, 'custom'>; label: string }> = [
  { key: '7d', label: '7 Hari' },
  { key: '30d', label: '30 Hari' },
  { key: '90d', label: '90 Hari' },
  { key: '12m', label: '12 Bulan' },
];

const GROUP_BY_OPTIONS = [
  { value: 'day', label: 'Harian (Daily)' },
  { value: 'week', label: 'Mingguan (Weekly)' },
  { value: 'month', label: 'Bulanan (Monthly)' },
  { value: 'year', label: 'Tahunan (Yearly)' },
] as const;

export function DashboardFilters({
  value,
  isFetching,
  onChange,
}: DashboardFiltersProps) {
  const [activePreset, setActivePreset] = useState<AdminDatePreset>('30d');
  const [draftFrom, setDraftFrom] = useState(value.from ?? '');
  const [draftTo, setDraftTo] = useState(value.to ?? '');
  const [compareEnabled, setCompareEnabled] = useState(
    Boolean(value.compare_from && value.compare_to)
  );
  const [draftCompareFrom, setDraftCompareFrom] = useState(
    value.compare_from ?? ''
  );
  const [draftCompareTo, setDraftCompareTo] = useState(value.compare_to ?? '');
  const [draftGroupBy, setDraftGroupBy] = useState<AdminDashboardGroupBy>(
    value.group_by ?? 'day'
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSelectPreset = (preset: Exclude<AdminDatePreset, 'custom'>) => {
    const range = buildPresetRange(preset);
    setActivePreset(preset);
    setDraftFrom(range.from);
    setDraftTo(range.to);
    setDraftCompareFrom(range.compare_from);
    setDraftCompareTo(range.compare_to);
    setDraftGroupBy(range.group_by);
    setValidationError(null);

    onChange({
      from: range.from,
      to: range.to,
      group_by: range.group_by,
      ...(compareEnabled
        ? { compare_from: range.compare_from, compare_to: range.compare_to }
        : {}),
    });
  };

  const handleToggleCompare = (checked: boolean) => {
    setCompareEnabled(checked);
    setValidationError(null);

    if (!checked) {
      onChange({
        from: value.from,
        to: value.to,
        group_by: value.group_by,
      });
      return;
    }

    const from = draftFrom || value.from;
    const to = draftTo || value.to;
    if (from && to && from <= to) {
      const comp = computePreviousComparisonRange(from, to);
      setDraftCompareFrom(comp.compare_from);
      setDraftCompareTo(comp.compare_to);
      onChange({
        from,
        to,
        compare_from: comp.compare_from,
        compare_to: comp.compare_to,
        group_by: draftGroupBy,
      });
    }
  };

  const handleApplyCustom = (event: React.FormEvent) => {
    event.preventDefault();

    if (!draftFrom || !draftTo) {
      setValidationError('Tanggal awal dan tanggal akhir wajib diisi.');
      return;
    }

    if (draftFrom > draftTo) {
      setValidationError('Tanggal awal tidak boleh melewati tanggal akhir.');
      return;
    }

    if (compareEnabled) {
      if (!draftCompareFrom || !draftCompareTo) {
        setValidationError('Periode pembanding awal dan akhir wajib diisi.');
        return;
      }

      if (draftCompareFrom > draftCompareTo) {
        setValidationError(
          'Tanggal awal pembanding tidak boleh melewati tanggal akhir pembanding.'
        );
        return;
      }
    }

    setValidationError(null);
    setActivePreset('custom');
    onChange({
      from: draftFrom,
      to: draftTo,
      group_by: draftGroupBy,
      ...(compareEnabled
        ? { compare_from: draftCompareFrom, compare_to: draftCompareTo }
        : {}),
    });
  };

  const handleGroupByChange = (nextGroupBy: AdminDashboardGroupBy) => {
    setDraftGroupBy(nextGroupBy);
    if (value.from && value.to && value.from <= value.to) {
      setValidationError(null);
      onChange({
        ...value,
        group_by: nextGroupBy,
      });
    }
  };

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-400">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Periode Analisis</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_OPTIONS.map((preset) => {
                const isSelected = activePreset === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    disabled={isFetching}
                    onClick={() => handleSelectPreset(preset.key)}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:opacity-50 ${
                      isSelected
                        ? 'border-indigo-400/60 bg-indigo-500/20 text-white'
                        : 'border-border-strong bg-surface-elevated text-slate-300 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-300">
            <input
              type="checkbox"
              checked={compareEnabled}
              onChange={(e) => handleToggleCompare(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong bg-background accent-indigo-500"
            />
            <span>Bandingkan Periode Sebelumnya</span>
          </label>
        </div>

        <form
          onSubmit={handleApplyCustom}
          className="grid grid-cols-1 gap-3 border-t border-border/80 pt-4 sm:grid-cols-2 lg:grid-cols-6 lg:items-end"
        >
          <div>
            <label
              htmlFor="admin-filter-from"
              className="mb-1.5 block text-xs font-medium text-muted-foreground"
            >
              Dari Tanggal
            </label>
            <input
              id="admin-filter-from"
              type="date"
              value={draftFrom}
              onChange={(e) => {
                setDraftFrom(e.target.value);
                setActivePreset('custom');
              }}
              className="flex h-10 w-full rounded-xl border border-border-strong bg-background/70 px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            />
          </div>

          <div>
            <label
              htmlFor="admin-filter-to"
              className="mb-1.5 block text-xs font-medium text-muted-foreground"
            >
              Sampai Tanggal
            </label>
            <input
              id="admin-filter-to"
              type="date"
              value={draftTo}
              onChange={(e) => {
                setDraftTo(e.target.value);
                setActivePreset('custom');
              }}
              className="flex h-10 w-full rounded-xl border border-border-strong bg-background/70 px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            />
          </div>

          {compareEnabled && (
            <>
              <div>
                <label
                  htmlFor="admin-filter-compare-from"
                  className="mb-1.5 block text-xs font-medium text-muted-foreground"
                >
                  Pembanding Dari
                </label>
                <input
                  id="admin-filter-compare-from"
                  type="date"
                  value={draftCompareFrom}
                  onChange={(e) => setDraftCompareFrom(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-border-strong bg-background/70 px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-filter-compare-to"
                  className="mb-1.5 block text-xs font-medium text-muted-foreground"
                >
                  Pembanding Sampai
                </label>
                <input
                  id="admin-filter-compare-to"
                  type="date"
                  value={draftCompareTo}
                  onChange={(e) => setDraftCompareTo(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-border-strong bg-background/70 px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                />
              </div>
            </>
          )}

          <div>
            <label
              id="admin-filter-groupby-label"
              htmlFor="admin-filter-groupby"
              className="mb-1.5 block text-xs font-medium text-muted-foreground"
            >
              Granularitas
            </label>
            <SelectField
              id="admin-filter-groupby"
              labelId="admin-filter-groupby-label"
              value={draftGroupBy}
              onValueChange={(nextValue) =>
                handleGroupByChange(nextValue as AdminDashboardGroupBy)
              }
              options={GROUP_BY_OPTIONS}
              className="h-10 text-xs"
            />
          </div>

          <div className={compareEnabled ? '' : 'lg:col-span-3 lg:flex lg:justify-end'}>
            <Button
              type="submit"
              size="default"
              disabled={isFetching}
              aria-busy={isFetching}
              className="h-10 w-full lg:w-auto"
            >
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Terapkan Filter</span>
            </Button>
          </div>
        </form>

        {validationError && (
          <p role="alert" className="text-xs font-medium text-rose-400">
            {validationError}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
