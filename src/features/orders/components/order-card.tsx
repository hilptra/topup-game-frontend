'use client';

import Link from 'next/link';
import { ArrowRight, Receipt } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatRupiah } from '@/features/catalog/utils/format-currency';
import { CancelOrderButton } from '@/features/orders/components/cancel-order-button';
import { OrderCountdown } from '@/features/orders/components/order-countdown';
import { buildOrderDetailUrl } from '@/features/orders/utils/checkout-navigation';
import {
  SIMULATION_DEMO_BADGE_LABEL,
  formatOrderTimestamp,
  getOrderStatusMeta,
  getPaymentStatusMeta,
  getTopUpStatusMeta,
  isSimulatedTopUp,
} from '@/features/orders/utils/order-display';
import {
  canCancelOrder,
  isOrderCountdownEligible,
} from '@/features/orders/utils/order-expiration';
import type { Order } from '@/types';

interface OrderCardProps {
  order: Order;
  onOrderExpired?: () => Promise<unknown> | void;
  onOrderCancelled?: (updatedOrder: Order, message: string) => void;
  onCancelError?: (message: string) => void;
}

export function OrderCard({
  order,
  onOrderExpired,
  onOrderCancelled,
  onCancelError,
}: OrderCardProps) {
  const orderMeta = getOrderStatusMeta(order.status);
  const paymentMeta = getPaymentStatusMeta(order);
  const topUpMeta = getTopUpStatusMeta(order);
  const createdAtLabel = formatOrderTimestamp(order.created_at);
  const detailHref = buildOrderDetailUrl(order.id, order.game_slug ?? undefined);
  const itemSummary = order.game_name
    ? `${order.game_name} - ${order.product_name}`
    : order.product_name;
  const showCountdown = isOrderCountdownEligible(order) && Boolean(order.expires_at);
  const showCancelButton = canCancelOrder(order);

  return (
    <div className="min-w-0 rounded-2xl border border-border bg-surface shadow-card transition-all hover:border-indigo-400/60 hover:bg-surface-elevated">
      <Link
        href={detailHref}
        aria-label={`Pesanan ${order.order_number}, ${itemSummary}, Order ${orderMeta.label}, Pembayaran ${paymentMeta.label}, Top-Up ${topUpMeta.label}`}
        className="group block min-w-0 rounded-2xl p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/80 pb-3 sm:pb-4">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400 sm:h-8 sm:w-8">
              <Receipt className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            </div>
            <span className="break-all font-mono text-xs font-bold text-foreground sm:text-sm">
              {order.order_number}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(order.status === 'cancelled' || order.status === 'expired') && (
              <Badge variant={orderMeta.badgeVariant} className="w-fit shrink-0 text-[11px] sm:text-xs">
                <span>{orderMeta.label}</span>
              </Badge>
            )}
            <Badge variant={paymentMeta.badgeVariant} className="w-fit shrink-0 text-[11px] sm:text-xs">
              <span>Bayar: {paymentMeta.label}</span>
            </Badge>
            <Badge variant={topUpMeta.badgeVariant} className="w-fit shrink-0 text-[11px] sm:text-xs">
              <span>Top-Up: {topUpMeta.label}</span>
            </Badge>
            {isSimulatedTopUp(order) && (
              <Badge variant="neutral" className="w-fit shrink-0 text-[11px] sm:text-xs">
                <span>{SIMULATION_DEMO_BADGE_LABEL}</span>
              </Badge>
            )}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:grid-cols-4 sm:items-end sm:gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
              Produk
            </p>
            {order.game_name && (
              <p className="mt-0.5 truncate text-[11px] font-medium text-indigo-300">
                {order.game_name}
              </p>
            )}
            <p className="mt-0.5 line-clamp-2 wrap-break-word text-xs font-bold text-foreground sm:text-sm">
              {order.product_name}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
              Akun Tujuan
            </p>
            <p className="mt-0.5 break-all text-xs font-medium text-slate-200 sm:text-sm">
              {order.game_account_id}
              {order.game_server_id ? ` (${order.game_server_id})` : ''}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
              Waktu Dibuat
            </p>
            <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">
              {createdAtLabel ?? '-'}
            </p>
          </div>

          <div className="flex items-end justify-end gap-1.5 sm:items-center sm:gap-2">
            <div className="text-right">
              <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
                Nominal
              </p>
              <p className="mt-0.5 text-sm font-extrabold text-cyan-400 sm:text-base">
                {formatRupiah(order.price)}
              </p>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-400"
              aria-hidden="true"
            />
          </div>
        </div>
      </Link>

      {(showCountdown || showCancelButton) && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border/80 px-3.5 py-2.5 sm:px-5 sm:py-3">
          <div>
            {showCountdown && order.expires_at && (
              <OrderCountdown
                expiresAt={order.expires_at}
                onExpire={onOrderExpired}
                compact
              />
            )}
          </div>

          {showCancelButton && (
            <CancelOrderButton
              orderId={order.id}
              orderNumber={order.order_number}
              size="sm"
              onSuccess={onOrderCancelled}
              onError={onCancelError}
            />
          )}
        </div>
      )}
    </div>
  );
}
