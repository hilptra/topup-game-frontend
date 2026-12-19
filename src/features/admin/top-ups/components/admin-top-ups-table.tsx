'use client';

import { AlertTriangle, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePrefetchAdminTopUpDetail } from '@/features/admin/top-ups/hooks/use-admin-top-ups';
import {
  formatProviderLabel,
  formatTopUpDateTime,
  getAdminTopUpBadge,
} from '@/features/admin/top-ups/utils/admin-top-ups';
import {
  SIMULATION_DEMO_BADGE_LABEL,
  isSimulatedTopUp,
} from '@/features/orders/utils/order-display';
import type { AdminTopUp, PaginationMeta } from '@/types';

interface AdminTopUpsTableProps {
  topUps: AdminTopUp[];
  meta?: PaginationMeta;
  onSelectTopUp: (topUp: AdminTopUp) => void;
  onPageChange: (page: number) => void;
}

export function AdminTopUpsTable({
  topUps,
  meta,
  onSelectTopUp,
  onPageChange,
}: AdminTopUpsTableProps) {
  const prefetchTopUpDetail = usePrefetchAdminTopUpDetail();
  const currentPage = meta?.current_page ?? 1;
  const lastPage = meta?.last_page ?? 1;
  const total = meta?.total ?? topUps.length;

  return (
    <div className="space-y-4">
      {/* Desktop & Tablet Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface/90 md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-elevated/70 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3.5">Top-Up / Order</th>
                <th className="px-4 py-3.5">Pelanggan</th>
                <th className="px-4 py-3.5">Game & Akun</th>
                <th className="px-4 py-3.5">Provider & Ref</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Attempt</th>
                <th className="px-4 py-3.5">Rekonsiliasi</th>
                <th className="px-4 py-3.5">Dibuat</th>
                <th className="px-4 py-3.5 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {topUps.map((tx) => {
                const { statusMeta, statusLabel, reconciliationMeta } =
                  getAdminTopUpBadge(tx);

                return (
                  <tr
                    key={tx.id}
                    className="transition-colors hover:bg-white/2"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-semibold text-foreground">
                        #{tx.id}
                      </p>
                      <p className="truncate font-mono text-[11px] text-muted-foreground">
                        {tx.order?.order_number ?? `Order #${tx.order_id}`}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="truncate font-medium text-foreground">
                        {tx.order?.customer?.name ?? '-'}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {tx.order?.customer?.email ?? '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-foreground">
                        {tx.order?.product?.game?.name ?? '-'}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {tx.order?.game_account_id ?? '-'}
                        {tx.order?.game_server_id
                          ? ` (${tx.order.game_server_id})`
                          : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-foreground">
                          {formatProviderLabel(tx.provider)}
                        </span>
                        {isSimulatedTopUp(tx) && (
                          <Badge variant="neutral" className="w-fit shrink-0 text-[11px]">
                            {SIMULATION_DEMO_BADGE_LABEL}
                          </Badge>
                        )}
                      </div>
                      <p className="max-w-40 truncate font-mono text-[11px] text-muted-foreground">
                        {tx.provider_reference_id ?? '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge size="status" variant={statusMeta.badgeVariant}>
                        {statusLabel}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      {tx.attempt_count}x
                    </td>
                    <td className="px-4 py-3.5">
                      {reconciliationMeta ? (
                        <Badge size="status" variant="warning">
                          <AlertTriangle
                            className="h-3 w-3 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{reconciliationMeta.label}</span>
                        </Badge>
                      ) : (
                        <Badge size="status" variant="neutral">Normal</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatTopUpDateTime(tx.created_at)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onMouseEnter={() => prefetchTopUpDetail(tx.id)}
                        onFocus={() => prefetchTopUpDetail(tx.id)}
                        onClick={() => onSelectTopUp(tx)}
                        aria-label={`Lihat detail top-up #${tx.id}`}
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

      {/* Mobile Card List (375px / 390px) */}
      <div className="space-y-3 md:hidden">
        {topUps.map((tx) => {
          const { statusMeta, statusLabel, reconciliationMeta } =
            getAdminTopUpBadge(tx);

          return (
            <div
              key={tx.id}
              className="rounded-2xl border border-border bg-surface/90 p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-foreground">
                    Top-Up #{tx.id} •{' '}
                    {tx.order?.order_number ?? `Order #${tx.order_id}`}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {tx.order?.product?.game?.name ?? '-'} •{' '}
                    {tx.order?.customer?.name ?? '-'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  <Badge
                    variant={statusMeta.badgeVariant}
                    className="w-fit shrink-0"
                  >
                    {statusLabel}
                  </Badge>
                  {isSimulatedTopUp(tx) && (
                    <Badge variant="neutral" className="w-fit shrink-0 text-[11px]">
                      {SIMULATION_DEMO_BADGE_LABEL}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-border/60 bg-background/50 p-2.5 text-xs">
                <div className="min-w-0">
                  <span className="block text-[11px] text-muted-foreground">
                    Provider
                  </span>
                  <span className="block truncate font-medium text-foreground">
                    {formatProviderLabel(tx.provider)} ({tx.attempt_count}x)
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] text-muted-foreground">
                    Ref Provider
                  </span>
                  <span className="block truncate font-mono text-foreground">
                    {tx.provider_reference_id ?? '-'}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] text-muted-foreground">
                    Akun Game
                  </span>
                  <span className="block truncate font-mono text-foreground">
                    {tx.order?.game_account_id ?? '-'}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] text-muted-foreground">
                    Dibuat
                  </span>
                  <span className="block truncate text-foreground">
                    {formatTopUpDateTime(tx.created_at)}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                <div className="min-w-0">
                  {reconciliationMeta ? (
                    <Badge variant="warning">
                      <AlertTriangle
                        className="h-3 w-3 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{reconciliationMeta.label}</span>
                    </Badge>
                  ) : (
                    <Badge variant="neutral">Normal</Badge>
                  )}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => onSelectTopUp(tx)}
                  aria-label={`Lihat detail top-up #${tx.id}`}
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
            (Total {total} transaksi)
          </p>
          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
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
