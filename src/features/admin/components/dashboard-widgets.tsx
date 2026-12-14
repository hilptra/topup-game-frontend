'use client';

import {
  Activity,
  AlertTriangle,
  Award,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatRupiah } from '@/features/catalog/utils/format-currency';
import { getOrderStatusMeta } from '@/features/orders/utils/order-display';
import type { AdminDashboardData, PaymentStatus, TopUpStatus } from '@/types';

interface DashboardWidgetsProps {
  widgets: AdminDashboardData['widgets'] | undefined;
  isLoading: boolean;
}

function formatDateTime(raw: string | null): string {
  if (!raw) {
    return '-';
  }

  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) {
    return '-';
  }

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(dt);
}

const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  paid: 'Paid',
  pending: 'Pending',
  challenged: 'Challenged',
  failed: 'Failed',
  cancelled: 'Cancelled',
  expired: 'Expired',
  refunded: 'Refunded',
};

const TOP_UP_LABELS: Record<TopUpStatus, string> = {
  success: 'Success',
  pending: 'Pending',
  in_flight: 'In Flight',
  reconciling: 'Reconciling',
  failed: 'Failed',
};

export function DashboardWidgets({
  widgets,
  isLoading,
}: DashboardWidgetsProps) {
  if (isLoading || !widgets) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card key={idx}>
            <CardHeader>
              <Skeleton className="h-5 w-40" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const paymentSummaryEntries = Object.entries(
    widgets.payment_status_summary
  ) as Array<[PaymentStatus, number]>;
  const topUpSummaryEntries = Object.entries(
    widgets.top_up_status_summary
  ) as Array<[TopUpStatus, number]>;
  const hasAttentionItems =
    widgets.attention_items.payments.length > 0 ||
    widgets.attention_items.top_ups.length > 0;

  return (
    <div className="space-y-6">
      {/* Row 1: Payment & Top-Up Summaries + Attention Required */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <h2 className="text-sm font-bold text-foreground">
              Ringkasan Status Pembayaran
            </h2>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2.5">
            {paymentSummaryEntries.map(([status, count]) => (
              <div
                key={status}
                className="flex items-center justify-between rounded-xl border border-border/80 bg-background/60 px-3 py-2 text-xs"
              >
                <span className="text-muted-foreground">
                  {PAYMENT_LABELS[status] ?? status}
                </span>
                <span className="font-bold text-foreground">
                  {count.toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-bold text-foreground">
              Ringkasan Status Top-Up
            </h2>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2.5">
            {topUpSummaryEntries.map(([status, count]) => (
              <div
                key={status}
                className="flex items-center justify-between rounded-xl border border-border/80 bg-background/60 px-3 py-2 text-xs"
              >
                <span className="text-muted-foreground">
                  {TOP_UP_LABELS[status] ?? status}
                </span>
                <span className="font-bold text-foreground">
                  {count.toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-sm font-bold text-foreground">
              Attention Required
            </h2>
            <AlertTriangle className="h-4 w-4 text-amber-400" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            {!hasAttentionItems ? (
              <p className="text-xs text-muted-foreground">
                Tidak ada payment atau top-up yang memerlukan rekonsiliasi pada periode ini.
              </p>
            ) : (
              <div className="space-y-2.5">
                {widgets.attention_items.payments.map((item) => (
                  <div
                    key={`pay-${item.payment_id}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono font-semibold text-foreground">
                        {item.midtrans_order_id}
                      </p>
                      <p className="truncate text-[11px] text-amber-200/80">
                        Payment #{item.payment_id} • {item.payment_status}
                        {item.provider_status ? ` (${item.provider_status})` : ''}
                      </p>
                    </div>
                    <Badge variant="warning">Payment</Badge>
                  </div>
                ))}

                {widgets.attention_items.top_ups.map((item) => (
                  <div
                    key={`tu-${item.top_up_transaction_id}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono font-semibold text-foreground">
                        {item.order_number ?? `Order #${item.order_id}`}
                      </p>
                      <p className="truncate text-[11px] text-rose-200/80">
                        Top-Up #{item.top_up_transaction_id} • {item.status} (attempt {item.attempt_count})
                      </p>
                    </div>
                    <Badge variant="error">Top-Up</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Recent Orders & Best-Selling Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-sm font-bold text-foreground">Recent Orders</h2>
            <Receipt className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            {widgets.recent_orders.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Belum ada pesanan pada periode ini.
              </p>
            ) : (
              <div className="space-y-2.5">
                {widgets.recent_orders.map((order) => {
                  const statusMeta = getOrderStatusMeta(order.status);
                  return (
                    <div
                      key={order.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-background/60 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-mono font-semibold text-foreground">
                          {order.order_number}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {order.game_name ? `${order.game_name} — ` : ''}
                          {order.product_name}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="text-right">
                          <p className="font-bold text-cyan-400">
                            {formatRupiah(order.price)}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {formatDateTime(order.created_at)}
                          </p>
                        </div>
                        <Badge variant={statusMeta.badgeVariant}>
                          {statusMeta.label}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-sm font-bold text-foreground">
              Best-Selling Summary
            </h2>
            <Award className="h-4 w-4 text-indigo-400" aria-hidden="true" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Top Games
              </p>
              {widgets.best_selling_games.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Belum ada transaksi sukses pada periode ini.
                </p>
              ) : (
                <div className="space-y-2">
                  {widgets.best_selling_games.map((game) => (
                    <div
                      key={game.game_id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-background/60 px-3 py-2 text-xs"
                    >
                      <span className="truncate font-semibold text-foreground">
                        {game.game_name}
                      </span>
                      <span className="shrink-0 text-cyan-400 font-bold">
                        {game.successful_transactions_count}x • {formatRupiah(game.total_revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Top Products
              </p>
              {widgets.best_selling_products.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Belum ada produk terjual pada periode ini.
                </p>
              ) : (
                <div className="space-y-2">
                  {widgets.best_selling_products.map((prod) => (
                    <div
                      key={prod.product_id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-background/60 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {prod.product_name}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {prod.game_name}
                        </p>
                      </div>
                      <span className="shrink-0 font-bold text-indigo-300">
                        {prod.successful_transactions_count}x • {formatRupiah(prod.total_revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Recent Admin Activities */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-400" aria-hidden="true" />
            <h2 className="text-sm font-bold text-foreground">
              Recent Admin Activities
            </h2>
          </div>
          <Activity className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          {widgets.recent_admin_activities.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Belum ada aktivitas admin tercatat.
            </p>
          ) : (
            <div className="space-y-2">
              {widgets.recent_admin_activities.map((act) => (
                <div
                  key={act.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-background/60 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary">{act.action}</Badge>
                      <span className="font-semibold text-foreground">
                        {act.admin_name ?? 'Admin'}
                      </span>
                    </div>
                    {act.description && (
                      <p className="mt-1 truncate text-[11px] text-muted-foreground">
                        {act.description}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    {formatDateTime(act.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
