'use client';

import { AlertTriangle, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePrefetchAdminPaymentDetail } from '@/features/admin/payments/hooks/use-admin-payments';
import {
  formatPaymentAmount,
  formatPaymentDateTime,
  formatPaymentMethodLabel,
  getAdminPaymentBadge,
} from '@/features/admin/payments/utils/admin-payments';
import type { AdminPayment, PaginationMeta } from '@/types';

interface AdminPaymentsTableProps {
  payments: AdminPayment[];
  meta?: PaginationMeta;
  onSelectPayment: (payment: AdminPayment) => void;
  onPageChange: (page: number) => void;
}

export function AdminPaymentsTable({
  payments,
  meta,
  onSelectPayment,
  onPageChange,
}: AdminPaymentsTableProps) {
  const prefetchPaymentDetail = usePrefetchAdminPaymentDetail();
  const currentPage = meta?.current_page ?? 1;
  const lastPage = meta?.last_page ?? 1;
  const total = meta?.total ?? payments.length;

  return (
    <div className="space-y-4">
      {/* Desktop & Tablet Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface/90 md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-elevated/70 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Order</th>
                <th className="px-4 py-3.5">Pelanggan</th>
                <th className="px-4 py-3.5">Metode</th>
                <th className="px-4 py-3.5">Nominal</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Provider / Fraud</th>
                <th className="px-4 py-3.5">Paid At</th>
                <th className="px-4 py-3.5">Rekonsiliasi</th>
                <th className="px-4 py-3.5 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {payments.map((payment) => {
                const { statusMeta, statusLabel, reconciliationMeta } =
                  getAdminPaymentBadge(payment);

                return (
                  <tr
                    key={payment.id}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-semibold text-foreground">
                        #{payment.id} (Att #{payment.attempt_number})
                      </p>
                      <p className="truncate font-mono text-[11px] text-muted-foreground">
                        {payment.midtrans_order_id}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-semibold text-foreground">
                        {payment.order?.order_number ?? `#${payment.order_id}`}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {payment.order?.product_name_snapshot ?? '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="truncate font-medium text-foreground">
                        {payment.order?.customer?.name ?? '-'}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {payment.order?.customer?.email ?? '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-foreground">
                      {formatPaymentMethodLabel(payment.payment_method)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-cyan-300">
                      {formatPaymentAmount(payment.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge size="status" variant={statusMeta.badgeVariant}>
                        {statusLabel}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-foreground">
                        {payment.provider_status ?? '-'}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Fraud: {payment.fraud_status ?? '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatPaymentDateTime(payment.paid_at)}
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
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onMouseEnter={() => prefetchPaymentDetail(payment.id)}
                        onFocus={() => prefetchPaymentDetail(payment.id)}
                        onClick={() => onSelectPayment(payment)}
                        aria-label={`Lihat detail payment #${payment.id}`}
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
        {payments.map((payment) => {
          const { statusMeta, statusLabel, reconciliationMeta } =
            getAdminPaymentBadge(payment);

          return (
            <div
              key={payment.id}
              className="rounded-2xl border border-border bg-surface/90 p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-foreground">
                    Payment #{payment.id} • Att #{payment.attempt_number}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                    {payment.order?.order_number ?? `Order #${payment.order_id}`}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {payment.order?.customer?.name ?? '-'}
                  </p>
                </div>
                <Badge
                  variant={statusMeta.badgeVariant}
                  className="shrink-0"
                >
                  {statusLabel}
                </Badge>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-border/60 bg-background/50 p-2.5 text-xs">
                <div className="min-w-0">
                  <span className="block text-[11px] text-muted-foreground">
                    Nominal
                  </span>
                  <span className="font-semibold text-cyan-300">
                    {formatPaymentAmount(payment.amount)}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] text-muted-foreground">
                    Metode
                  </span>
                  <span className="block truncate font-medium text-foreground">
                    {formatPaymentMethodLabel(payment.payment_method)}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] text-muted-foreground">
                    Provider / Fraud
                  </span>
                  <span className="block truncate font-medium text-foreground">
                    {payment.provider_status ?? '-'} /{' '}
                    {payment.fraud_status ?? '-'}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] text-muted-foreground">
                    Paid At
                  </span>
                  <span className="block truncate text-foreground">
                    {formatPaymentDateTime(payment.paid_at)}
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
                  onClick={() => onSelectPayment(payment)}
                  aria-label={`Lihat detail payment #${payment.id}`}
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
            (Total {total} pembayaran)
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
