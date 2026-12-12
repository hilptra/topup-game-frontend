'use client';

import { CreditCard, PackageCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  getPaymentStatusMeta,
  getTopUpStatusMeta,
} from '@/features/orders/utils/order-display';
import type { Order } from '@/types';

interface OrderStatusBreakdownProps {
  order: Pick<Order, 'status' | 'payment_status' | 'top_up_status'>;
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

      <div className="rounded-xl border border-border bg-background/60 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <PackageCheck className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
            <span>Status Top-Up</span>
          </span>
          <Badge variant={topUpMeta.badgeVariant}>{topUpMeta.label}</Badge>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          {topUpMeta.description}
        </p>
      </div>
    </div>
  );
}
