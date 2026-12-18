'use client';

import { Dialog } from '@base-ui/react/dialog';
import {
  AlertTriangle,
  CreditCard,
  PackageCheck,
  Receipt,
  RefreshCw,
  User,
  X,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  getOrderStatusLabel,
  getPaymentStatusLabel,
} from '@/features/admin/orders/utils/admin-orders';
import { formatPaymentMethodLabel } from '@/features/admin/payments/utils/admin-payments';
import { useAdminTopUpDetailQuery } from '@/features/admin/top-ups/hooks/use-admin-top-ups';
import {
  formatProviderLabel,
  formatTopUpDateTime,
  formatTopUpPrice,
  getAdminTopUpBadge,
} from '@/features/admin/top-ups/utils/admin-top-ups';
import {
  SIMULATION_DEMO_BADGE_LABEL,
  SIMULATION_DEMO_NOTICE,
  getPaymentStatusMeta,
  isSimulatedTopUp,
} from '@/features/orders/utils/order-display';
import { getApiErrorMessage } from '@/lib/axios';

interface AdminTopUpDetailModalProps {
  open: boolean;
  topUpId: number | null;
  onOpenChange: (open: boolean) => void;
}

export function AdminTopUpDetailModal({
  open,
  topUpId,
  onOpenChange,
}: AdminTopUpDetailModalProps) {
  const detailQuery = useAdminTopUpDetailQuery(topUpId, open);
  const tx = detailQuery.data;
  const badge = tx ? getAdminTopUpBadge(tx) : null;

  const latestPayment = tx?.order?.latest_payment ?? null;
  const latestPaymentMeta =
    latestPayment && latestPayment.status
      ? getPaymentStatusMeta({
          status: tx?.order?.status ?? 'paid',
          payment_status: latestPayment.status,
        })
      : null;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-4">
          <Dialog.Popup className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border-strong bg-surface p-4 shadow-elevated outline-none sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div className="min-w-0">
                <Dialog.Title className="text-base font-bold text-foreground sm:text-lg">
                  {tx
                    ? `Detail Transaksi Top-Up #${tx.id}`
                    : 'Detail Transaksi Top-Up'}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                  Informasi read-only fulfillment provider, snapshot order,
                  pelanggan, dan status rekonsiliasi.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Tutup detail transaksi top-up"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface-elevated text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            {detailQuery.isLoading ? (
              <div className="space-y-4 py-6">
                <Skeleton className="h-24 w-full rounded-xl" />
                <Skeleton className="h-28 w-full rounded-xl" />
                <Skeleton className="h-24 w-full rounded-xl" />
              </div>
            ) : detailQuery.isError ? (
              <div className="space-y-4 py-6">
                <Alert variant="error" title="Gagal memuat detail top-up">
                  {getApiErrorMessage(
                    detailQuery.error,
                    'Terjadi kesalahan saat mengambil detail transaksi top-up.'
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
            ) : tx && badge ? (
              <div className="mt-5 space-y-5">
                {badge.reconciliationMeta && (
                  <Alert
                    variant="warning"
                    title={`Rekonsiliasi: ${badge.reconciliationMeta.label}`}
                  >
                    {badge.reconciliationMeta.description}
                  </Alert>
                )}

                {isSimulatedTopUp(tx) && (
                  <Alert variant="info" title="Transaksi Simulasi Demo">
                    {SIMULATION_DEMO_NOTICE}
                  </Alert>
                )}

                {tx.status === 'failed' && (
                  <Alert variant="error" title="Status Pengiriman Gagal">
                    Pengiriman top-up berstatus gagal pada sistem. Detail raw
                    payload provider sengaja disembunyikan demi keamanan.
                  </Alert>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Transaction Information */}
                  <div className="space-y-2.5 rounded-xl border border-border bg-background/50 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-muted-foreground">
                        <PackageCheck
                          className="h-3.5 w-3.5 text-indigo-400"
                          aria-hidden="true"
                        />
                        <span>Transaction Information</span>
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={badge.statusMeta.badgeVariant} className="w-fit shrink-0">
                          {badge.statusLabel}
                        </Badge>
                        {isSimulatedTopUp(tx) && (
                          <Badge variant="neutral" className="w-fit shrink-0">
                            {SIMULATION_DEMO_BADGE_LABEL}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <dl className="space-y-1.5 pt-1">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">
                          Transaction ID
                        </dt>
                        <dd className="font-mono font-semibold text-foreground">
                          #{tx.id}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Provider</dt>
                        <dd className="font-medium text-foreground">
                          {formatProviderLabel(tx.provider)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="shrink-0 text-muted-foreground">
                          Provider Ref ID
                        </dt>
                        <dd className="break-all text-right font-mono text-foreground">
                          {tx.provider_reference_id ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Attempt Count</dt>
                        <dd className="font-medium text-foreground">
                          {tx.attempt_count}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Submitted At</dt>
                        <dd className="text-right text-foreground">
                          {formatTopUpDateTime(tx.submitted_at)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Created At</dt>
                        <dd className="text-right text-foreground">
                          {formatTopUpDateTime(tx.created_at)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Updated At</dt>
                        <dd className="text-right text-foreground">
                          {formatTopUpDateTime(tx.updated_at)}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Order Information */}
                  <div className="space-y-2.5 rounded-xl border border-border bg-background/50 p-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-muted-foreground">
                        <Receipt
                          className="h-3.5 w-3.5 text-cyan-400"
                          aria-hidden="true"
                        />
                        <span>Order Information</span>
                      </span>
                      <span className="font-medium text-foreground">
                        {tx.order ? getOrderStatusLabel(tx.order.status) : '-'}
                      </span>
                    </div>
                    <dl className="space-y-1.5 pt-1">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Order Number</dt>
                        <dd className="font-mono font-semibold text-foreground">
                          {tx.order?.order_number ?? `#${tx.order_id}`}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Game</dt>
                        <dd className="text-right font-medium text-foreground">
                          {tx.order?.product?.game?.name ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">
                          Produk (Snapshot)
                        </dt>
                        <dd className="text-right font-medium text-foreground">
                          {tx.order?.product_name_snapshot ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">
                          Harga (Snapshot)
                        </dt>
                        <dd className="font-semibold text-cyan-300">
                          {tx.order
                            ? formatTopUpPrice(tx.order.price_snapshot)
                            : '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">
                          Game Account ID
                        </dt>
                        <dd className="break-all text-right font-mono text-foreground">
                          {tx.order?.game_account_id ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Server ID</dt>
                        <dd className="font-mono text-foreground">
                          {tx.order?.game_server_id ?? '-'}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Customer Information */}
                  <div className="space-y-2 rounded-xl border border-border bg-background/40 p-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-muted-foreground">
                      <User className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Customer Information</span>
                    </span>
                    <dl className="space-y-1.5 pt-1">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Nama</dt>
                        <dd className="text-right font-medium text-foreground">
                          {tx.order?.customer?.name ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Email</dt>
                        <dd className="truncate text-right text-foreground">
                          {tx.order?.customer?.email ?? '-'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Payment Information */}
                  <div className="space-y-2 rounded-xl border border-border bg-background/40 p-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-muted-foreground">
                        <CreditCard
                          className="h-3.5 w-3.5 text-cyan-400"
                          aria-hidden="true"
                        />
                        <span>Payment Information</span>
                      </span>
                      {latestPayment?.status && latestPaymentMeta && (
                        <Badge variant={latestPaymentMeta.badgeVariant}>
                          {getPaymentStatusLabel(latestPayment.status)}
                        </Badge>
                      )}
                    </div>
                    {!latestPayment ? (
                      <p className="pt-1 text-muted-foreground">
                        Informasi pembayaran belum tersedia.
                      </p>
                    ) : (
                      <dl className="space-y-1.5 pt-1">
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted-foreground">Metode</dt>
                          <dd className="text-foreground">
                            {formatPaymentMethodLabel(
                              latestPayment.payment_method
                            )}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="shrink-0 text-muted-foreground">
                            Midtrans Order
                          </dt>
                          <dd className="break-all text-right font-mono text-foreground">
                            {latestPayment.midtrans_order_id}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted-foreground">Paid At</dt>
                          <dd className="text-right text-foreground">
                            {formatTopUpDateTime(latestPayment.paid_at)}
                          </dd>
                        </div>
                      </dl>
                    )}
                  </div>
                </div>

                {/* Reconciliation Summary */}
                <div className="rounded-xl border border-border bg-background/40 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold uppercase tracking-wider text-muted-foreground">
                      Reconciliation
                    </span>
                    {tx.needs_reconciliation ? (
                      <Badge variant="warning">
                        <AlertTriangle
                          className="h-3 w-3"
                          aria-hidden="true"
                        />
                        <span>Perlu Rekonsiliasi</span>
                      </Badge>
                    ) : (
                      <Badge variant="neutral">Normal</Badge>
                    )}
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <div>
                      <span className="block text-[11px] text-muted-foreground">
                        Reconciliation Required
                      </span>
                      <span className="font-medium text-foreground">
                        {tx.reconciliation_required ? 'Ya' : 'Tidak'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-muted-foreground">
                        Needs Reconciliation
                      </span>
                      <span className="font-medium text-foreground">
                        {tx.needs_reconciliation ? 'Ya' : 'Tidak'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-muted-foreground">
                        Reconciliation Reason
                      </span>
                      <span className="font-medium text-foreground">
                        {badge.reconciliationMeta?.label ?? '-'}
                      </span>
                    </div>
                  </div>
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
