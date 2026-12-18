'use client';

import { CreditCard, PackageCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  type OrderStatusSnapshot,
  SIMULATION_DEMO_BADGE_LABEL,
  getPaymentStatusMeta,
  getTopUpStatusMeta,
  isSimulatedTopUp,
} from '@/features/orders/utils/order-display';

interface OrderStatusBreakdownProps {
  order: OrderStatusSnapshot;
}

export function OrderStatusBreakdown({ order }: OrderStatusBreakdownProps) {
  const paymentMeta = getPaymentStatusMeta(order);
  const topUpMeta = getTopUpStatusMeta(order);

  return (
    <div
      aria-label="Ringkasan status pembayaran dan pengiriman top-up"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      <div className="rounded-xl border border-border bg-background/60 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <CreditCard className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            <span>Status Pembayaran</span>
          </span>
          <Badge variant={paymentMeta.badgeVariant}>{paymentMeta.label}</Badge>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          {paymentMeta.description}
        </p>
      </div>

      <div className="min-w-0 rounded-xl border border-border bg-background/60 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <PackageCheck className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
            <span>Status Top-Up</span>
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={topUpMeta.badgeVariant} className="w-fit shrink-0">
              {topUpMeta.label}
            </Badge>
            {isSimulatedTopUp(order) && (
              <Badge variant="neutral" className="w-fit shrink-0">
                {SIMULATION_DEMO_BADGE_LABEL}
              </Badge>
            )}
          </div>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          {topUpMeta.description}
        </p>
      </div>
    </div>
  );
}
