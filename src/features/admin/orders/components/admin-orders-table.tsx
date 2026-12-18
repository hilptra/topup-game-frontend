'use client';

import { AlertTriangle, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePrefetchAdminOrderDetail } from '@/features/admin/orders/hooks/use-admin-orders';
import {
  formatOrderDateTime,
  formatOrderPrice,
  getAdminOrderBadges,
} from '@/features/admin/orders/utils/admin-orders';
import {
  SIMULATION_DEMO_BADGE_LABEL,
  isSimulatedTopUp,
} from '@/features/orders/utils/order-display';
import type { AdminOrder, PaginationMeta } from '@/types';

interface AdminOrdersTableProps {
  orders: AdminOrder[];
  meta?: PaginationMeta;
  onSelectOrder: (order: AdminOrder) => void;
  onPageChange: (page: number) => void;
}

export function AdminOrdersTable({
  orders,
  meta,
  onSelectOrder,
  onPageChange,
}: AdminOrdersTableProps) {
  const prefetchOrderDetail = usePrefetchAdminOrderDetail();
  const currentPage = meta?.current_page ?? 1;
  const lastPage = meta?.last_page ?? 1;
  const total = meta?.total ?? orders.length;

  return (
    <div className="space-y-4">
      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface/90 md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-elevated/70 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3.5">Order</th>
                <th className="px-4 py-3.5">Pelanggan</th>
                <th className="px-4 py-3.5">Produk (Snapshot)</th>
                <th className="px-4 py-3.5">Harga</th>
                <th className="px-4 py-3.5">Status Order</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Top-Up</th>
                <th className="px-4 py-3.5">Rekonsiliasi</th>
                <th className="px-4 py-3.5">Tanggal</th>
                <th className="px-4 py-3.5 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {orders.map((order) => {
                const { orderMeta, paymentMeta, topUpMeta } =
                  getAdminOrderBadges(order);

                return (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-white/2"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-semibold text-foreground">
                        {order.order_number}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        ID #{order.id}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="truncate font-medium text-foreground">
                        {order.customer?.name ?? '-'}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {order.customer?.email ?? '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-foreground">
                        {order.product_name_snapshot}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.product?.game?.name ?? '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-cyan-300">
                      {formatOrderPrice(order.price_snapshot)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge size="status" variant={orderMeta.badgeVariant}>
                        {orderMeta.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      {paymentMeta ? (
                        <Badge size="status" variant={paymentMeta.badgeVariant}>
                          {paymentMeta.label}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {topUpMeta ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge size="status" variant={topUpMeta.badgeVariant}>
                            {topUpMeta.label}
                          </Badge>
                          {isSimulatedTopUp(order.top_up_transaction) && (
                            <Badge size="status" variant="neutral" className="w-fit shrink-0">
                              {SIMULATION_DEMO_BADGE_LABEL}
                            </Badge>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {order.needs_reconciliation ? (
                        <Badge size="status" variant="warning">
                          <AlertTriangle
                            className="h-3 w-3 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Perlu Tinjauan</span>
                        </Badge>
                      ) : (
                        <Badge size="status" variant="neutral">Normal</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatOrderDateTime(order.created_at)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onMouseEnter={() => prefetchOrderDetail(order.id)}
                        onFocus={() => prefetchOrderDetail(order.id)}
                        onClick={() => onSelectOrder(order)}
                        aria-label={`Lihat detail ${order.order_number}`}
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Detail</span>
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {orders.map((order) => {
          const { orderMeta, paymentMeta, topUpMeta } =
            getAdminOrderBadges(order);

          return (
            <div
              key={order.id}
              className="rounded-2xl border border-border bg-surface/90 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-foreground">
                    {order.order_number}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">
                    {order.product_name_snapshot}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {order.product?.game?.name ?? '-'} •{' '}
                    {order.customer?.name ?? '-'}
                  </p>
                </div>
                <Badge variant={orderMeta.badgeVariant}>
                  {orderMeta.label}
                </Badge>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {paymentMeta && (
                  <Badge variant={paymentMeta.badgeVariant}>
                    Pay: {paymentMeta.label}
                  </Badge>
                )}
                {topUpMeta && (
                  <Badge variant={topUpMeta.badgeVariant}>
                    Top-Up: {topUpMeta.label}
                  </Badge>
                )}
                {isSimulatedTopUp(order.top_up_transaction) && (
                  <Badge variant="neutral" className="w-fit shrink-0">
                    {SIMULATION_DEMO_BADGE_LABEL}
                  </Badge>
                )}
                {order.needs_reconciliation && (
                  <Badge variant="warning">
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    <span>Perlu Rekonsiliasi</span>
                  </Badge>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3">
                <div>
                  <p className="text-sm font-semibold text-cyan-300">
                    {formatOrderPrice(order.price_snapshot)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {formatOrderDateTime(order.created_at)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => onSelectOrder(order)}
                  aria-label={`Lihat detail ${order.order_number}`}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Detail</span>
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {lastPage > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-border bg-surface/90 px-4 py-3 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            Halaman{' '}
            <span className="font-semibold text-foreground">{currentPage}</span>{' '}
            dari{' '}
            <span className="font-semibold text-foreground">{lastPage}</span>{' '}
            (Total {total} order)
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sebelumnya</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= lastPage}
              aria-label="Halaman berikutnya"
            >
              <span>Berikutnya</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
