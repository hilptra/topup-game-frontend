'use client';

import { Dialog } from '@base-ui/react/dialog';
import {
  AlertTriangle,
  CreditCard,
  Receipt,
  RefreshCw,
  X,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  getOrderStatusLabel,
  isLateSettlementProviderStatus,
} from '@/features/admin/orders/utils/admin-orders';
import { useAdminPaymentDetailQuery } from '@/features/admin/payments/hooks/use-admin-payments';
import {
  formatPaymentAmount,
  formatPaymentDateTime,
  formatPaymentMethodLabel,
  getAdminPaymentBadge,
} from '@/features/admin/payments/utils/admin-payments';
import { getPaymentStatusMeta } from '@/features/orders/utils/order-display';
import { getApiErrorMessage } from '@/lib/axios';

interface AdminPaymentDetailModalProps {
  open: boolean;
  paymentId: number | null;
  onOpenChange: (open: boolean) => void;
}

export function AdminPaymentDetailModal({
  open,
  paymentId,
  onOpenChange,
}: AdminPaymentDetailModalProps) {
  const detailQuery = useAdminPaymentDetailQuery(paymentId, open);
  const payment = detailQuery.data;
  const badge = payment ? getAdminPaymentBadge(payment) : null;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-4">
          <Dialog.Popup className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border-strong bg-surface p-4 shadow-elevated outline-none sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div className="min-w-0">
                <Dialog.Title className="text-base font-bold text-foreground sm:text-lg">
                  {payment
                    ? `Detail Pembayaran #${payment.id}`
                    : 'Detail Pembayaran'}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                  Informasi read-only transaksi pembayaran Midtrans, order,
                  pelanggan, dan riwayat percobaan.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Tutup detail pembayaran"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface-elevated text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            {detailQuery.isLoading ? (
              <div className="space-y-4 py-6">
                <Skeleton className="h-24 w-full rounded-xl" />
                <Skeleton className="h-28 w-full rounded-xl" />
                <Skeleton className="h-28 w-full rounded-xl" />
              </div>
            ) : detailQuery.isError ? (
              <div className="space-y-4 py-6">
                <Alert variant="error" title="Gagal memuat detail pembayaran">
                  {getApiErrorMessage(
                    detailQuery.error,
                    'Terjadi kesalahan saat mengambil detail pembayaran.'
                  )}
                </Alert>
                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      void detailQuery.refetch();
                    }}
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>Coba Lagi</span>
                  </Button>
                </div>
              </div>
            ) : payment && badge ? (
              <div className="mt-5 space-y-5">
                {badge.reconciliationMeta && (
                  <Alert
                    variant="warning"
                    title={`Perlu Rekonsiliasi: ${badge.reconciliationMeta.label}`}
                  >
                    {badge.reconciliationMeta.description}
                  </Alert>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Payment Info */}
                  <div className="space-y-2.5 rounded-xl border border-border bg-background/50 p-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-muted-foreground">
                        <CreditCard
                          className="h-3.5 w-3.5 text-cyan-400"
                          aria-hidden="true"
                        />
                        <span>Informasi Payment</span>
                      </span>
                      <Badge variant={badge.statusMeta.badgeVariant}>
                        {badge.statusLabel}
                      </Badge>
                    </div>
                    <dl className="space-y-1.5 pt-1">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">ID / Attempt</dt>
                        <dd className="font-mono font-semibold text-foreground">
                          #{payment.id} • Attempt #{payment.attempt_number}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Nominal</dt>
                        <dd className="font-semibold text-cyan-300">
                          {formatPaymentAmount(payment.amount)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Metode</dt>
                        <dd className="font-medium text-foreground">
                          {formatPaymentMethodLabel(payment.payment_method)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="shrink-0 text-muted-foreground">
                          Midtrans Order
                        </dt>
                        <dd className="break-all text-right font-mono text-foreground">
                          {payment.midtrans_order_id}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="shrink-0 text-muted-foreground">
                          Midtrans TX
                        </dt>
                        <dd className="break-all text-right font-mono text-foreground">
                          {payment.midtrans_transaction_id ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">
                          Provider / Fraud
                        </dt>
                        <dd className="text-foreground">
                          {payment.provider_status ?? '-'} /{' '}
                          {payment.fraud_status ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Snap Token</dt>
                        <dd className="text-foreground">
                          {payment.has_snap_token ? 'Tersedia' : 'Tidak Ada'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Order & Customer Info */}
                  <div className="space-y-2.5 rounded-xl border border-border bg-background/50 p-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-muted-foreground">
                        <Receipt
                          className="h-3.5 w-3.5 text-indigo-400"
                          aria-hidden="true"
                        />
                        <span>Order & Pelanggan</span>
                      </span>
                      {payment.needs_reconciliation ? (
                        <Badge variant="warning">
                          <AlertTriangle
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                          <span>Rekonsiliasi</span>
                        </Badge>
                      ) : (
                        <Badge variant="neutral">Normal</Badge>
                      )}
                    </div>
                    <dl className="space-y-1.5 pt-1">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Order</dt>
                        <dd className="font-mono font-semibold text-foreground">
                          {payment.order?.order_number ?? `#${payment.order_id}`}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Status Order</dt>
                        <dd className="text-foreground">
                          {payment.order
                            ? getOrderStatusLabel(payment.order.status)
                            : '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Pelanggan</dt>
                        <dd className="text-right text-foreground">
                          {payment.order?.customer?.name ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Email</dt>
                        <dd className="truncate text-right text-foreground">
                          {payment.order?.customer?.email ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">
                          Produk (Snapshot)
                        </dt>
                        <dd className="text-right font-medium text-foreground">
                          {payment.order?.product_name_snapshot ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">
                          Harga (Snapshot)
                        </dt>
                        <dd className="font-semibold text-cyan-300">
                          {payment.order
                            ? formatPaymentAmount(payment.order.price_snapshot)
                            : '-'}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Timestamps & Expiration Metadata */}
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-background/40 p-4 text-xs sm:grid-cols-4">
                  <div>
                    <span className="block text-[11px] text-muted-foreground">
                      Paid At
                    </span>
                    <span className="font-medium text-foreground">
                      {formatPaymentDateTime(payment.paid_at)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-muted-foreground">
                      Snap Requested
                    </span>
                    <span className="font-medium text-foreground">
                      {formatPaymentDateTime(payment.snap_requested_at)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-muted-foreground">
                      Snap Expires
                    </span>
                    <span className="font-medium text-foreground">
                      {formatPaymentDateTime(payment.snap_expires_at)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-muted-foreground">
                      Dibuat
                    </span>
                    <span className="font-medium text-foreground">
                      {formatPaymentDateTime(payment.created_at)}
                    </span>
                  </div>
                </div>

                {/* Order Attempts History */}
                <div className="space-y-3 rounded-xl border border-border bg-background/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      Riwayat Percobaan Pembayaran Order
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      {payment.order_attempts?.length ?? 0} attempt
                    </span>
                  </div>

                  {!payment.order_attempts ||
                  payment.order_attempts.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Tidak ada riwayat percobaan tambahan.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {payment.order_attempts.map((attempt) => {
                        const attemptMeta = getPaymentStatusMeta({
                          status: payment.order?.status ?? 'pending',
                          payment_status: attempt.status,
                          late_settlement_detected: isLateSettlementProviderStatus(
                            attempt.provider_status
                          ),
                        });
                        const isCurrent = attempt.id === payment.id;

                        return (
                          <div
                            key={attempt.id}
                            className={`rounded-xl border p-3 text-xs ${
                              isCurrent
                                ? 'border-indigo-400/50 bg-indigo-500/10'
                                : 'border-border/80 bg-surface/80'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-foreground">
                                  Attempt #{attempt.attempt_number}
                                </span>
                                {isCurrent && (
                                  <Badge variant="primary">Dipilih</Badge>
                                )}
                                <span className="font-mono text-[11px] text-muted-foreground">
                                  {attempt.midtrans_order_id}
                                </span>
                              </div>
                              <Badge variant={attemptMeta.badgeVariant}>
                                {attemptMeta.label}
                              </Badge>
                            </div>
                            <div className="mt-2 grid grid-cols-2 gap-1.5 text-muted-foreground sm:grid-cols-3">
                              <div>
                                Nominal:{' '}
                                <span className="font-semibold text-foreground">
                                  {formatPaymentAmount(attempt.amount)}
                                </span>
                              </div>
                              <div>
                                Metode:{' '}
                                <span className="text-foreground">
                                  {formatPaymentMethodLabel(
                                    attempt.payment_method
                                  )}
                                </span>
                              </div>
                              <div>
                                Paid At:{' '}
                                <span className="text-foreground">
                                  {formatPaymentDateTime(attempt.paid_at)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex justify-end border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                  >
                    Tutup
                  </Button>
                </div>
              </div>
            ) : null}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
