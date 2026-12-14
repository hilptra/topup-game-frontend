'use client';

import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  Minus,
  Receipt,
  Wallet,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatRupiah } from '@/features/catalog/utils/format-currency';
import type { AdminDashboardSummary } from '@/types';

interface DashboardKpiCardsProps {
  summary: AdminDashboardSummary | undefined;
  isLoading: boolean;
}

interface KpiItem {
  key: string;
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  changePercent?: number | null;
  hasComparison: boolean;
  invertTrendColor?: boolean;
}

function TrendBadge({
  changePercent,
  invertColor = false,
}: {
  changePercent: number | null;
  invertColor?: boolean;
}) {
  if (changePercent === null) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-border-strong bg-surface-elevated px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
        <Minus className="h-3 w-3" aria-hidden="true" />
        <span>Pembanding N/A</span>
      </span>
    );
  }

  if (changePercent === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-border-strong bg-surface-elevated px-2 py-0.5 text-[11px] font-medium text-slate-300">
        <Minus className="h-3 w-3" aria-hidden="true" />
        <span>0%</span>
      </span>
    );
  }

  const isUp = changePercent > 0;
  const isPositiveOutcome = invertColor ? !isUp : isUp;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
        isPositiveOutcome
          ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
          : 'border-rose-500/30 bg-rose-500/15 text-rose-300'
      }`}
    >
      {isUp ? (
        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
      ) : (
        <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
      )}
      <span>
        {isUp ? '+' : ''}
        {changePercent}%
      </span>
    </span>
  );
}

export function DashboardKpiCards({
  summary,
  isLoading,
}: DashboardKpiCardsProps) {
  if (isLoading || !summary) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <Card key={idx}>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-5 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const comparison = summary.comparison?.metrics;

  const items: KpiItem[] = [
    {
      key: 'total_orders',
      label: 'Total Orders',
      value: summary.total_orders.toLocaleString('id-ID'),
      icon: Receipt,
      accentClass: 'bg-indigo-500/15 text-indigo-400',
      changePercent: comparison?.total_orders.change_percent,
      hasComparison: Boolean(comparison),
    },
    {
      key: 'total_revenue',
      label: 'Total Revenue (PAID)',
      value: formatRupiah(summary.total_revenue),
      icon: Wallet,
      accentClass: 'bg-cyan-500/15 text-cyan-400',
      changePercent: comparison?.total_revenue.change_percent,
      hasComparison: Boolean(comparison),
    },
    {
      key: 'successful_top_ups',
      label: 'Successful Top-Ups',
      value: summary.successful_top_ups.toLocaleString('id-ID'),
      icon: CheckCircle2,
      accentClass: 'bg-emerald-500/15 text-emerald-400',
      changePercent: comparison?.successful_top_ups.change_percent,
      hasComparison: Boolean(comparison),
    },
    {
      key: 'payments_reconcile',
      label: 'Payments Need Reconcile',
      value: summary.payments_needing_reconciliation.toLocaleString('id-ID'),
      icon: CreditCard,
      accentClass: 'bg-amber-500/15 text-amber-400',
      changePercent: comparison?.payments_needing_reconciliation.change_percent,
      hasComparison: Boolean(comparison),
      invertTrendColor: true,
    },
    {
      key: 'top_ups_reconcile',
      label: 'Top-Ups Need Reconcile',
      value: summary.top_ups_needing_reconciliation.toLocaleString('id-ID'),
      icon: AlertTriangle,
      accentClass: 'bg-rose-500/15 text-rose-400',
      changePercent: comparison?.top_ups_needing_reconciliation.change_percent,
      hasComparison: Boolean(comparison),
      invertTrendColor: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.key}>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </span>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${item.accentClass}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              <p className="truncate text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                {item.value}
              </p>

              {item.hasComparison && (
                <div>
                  <TrendBadge
                    changePercent={item.changePercent ?? null}
                    invertColor={item.invertTrendColor}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
