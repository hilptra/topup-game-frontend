'use client';

import { Dialog } from '@base-ui/react/dialog';
import {
  AlertTriangle,
  CreditCard,
  PackageCheck,
  RefreshCw,
  User,
  X,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminOrderDetailQuery } from '@/features/admin/orders/hooks/use-admin-orders';
import {
  formatCancellationReasonLabel,
  formatOrderDateTime,
  formatOrderPrice,
  getAdminOrderBadges,
  getTopUpStatusLabel,
  hasAdminOrderLateSettlement,
  isLateSettlementProviderStatus,
} from '@/features/admin/orders/utils/admin-orders';
import { OrderStatusBreakdown } from '@/features/orders/components/order-status-breakdown';
import {
  SIMULATION_DEMO_BADGE_LABEL,
  SIMULATION_DEMO_NOTICE,
  getPaymentStatusMeta,
  isSimulatedTopUp,
} from '@/features/orders/utils/order-display';
import { getApiErrorMessage } from '@/lib/axios';

interface AdminOrderDetailModalProps {
  open: boolean;
  orderId: number | null;
  onOpenChange: (open: boolean) => void;
}

export function AdminOrderDetailModal({
  open,
  orderId,
  onOpenChange,
}: AdminOrderDetailModalProps) {
  const detailQuery = useAdminOrderDetailQuery(orderId, open);
  const order = detailQuery.data;

  const badges = order ? getAdminOrderBadges(order) : null;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
          <Dialog.Popup className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border-strong bg-surface p-5 shadow-elevated outline-none sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <Dialog.Title className="text-lg font-bold text-foreground">
                  {order ? `Detail Order ${order.order_number}` : 'Detail Order'}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                  Informasi read-only pesanan, snapshot produk, riwayat percobaan
                  pembayaran, dan status top-up.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Tutup detail order"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface-elevated text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            {detailQuery.isLoading ? (
              <div className="space-y-4 py-6">
                <Skeleton className="h-20 w-full rounded-xl" />
                <Skeleton className="h-28 w-full rounded-xl" />
                <Skeleton className="h-32 w-full rounded-xl" />
              </div>
            ) : detailQuery.isError ? (
              <div className="space-y-4 py-6">
                <Alert variant="error" title="Gagal memuat detail order">
                  {getApiErrorMessage(
                    detailQuery.error,
                    'Terjadi kesalahan saat mengambil detail pesanan.'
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
            ) : order && badges ? (
              <div className="mt-5 space-y-5">
                {order.needs_reconciliation && (
                  <Alert variant="warning" title="Membutuhkan Rekonsiliasi">
                    Pesanan ini ditandai memerlukan tinjauan/rekonsiliasi pada
                    pembayaran atau transaksi top-up.
                  </Alert>
                )}

                {/* Order & Customer Summary */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 rounded-xl border border-border bg-background/50 p-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold uppercase tracking-wider text-muted-foreground">
                        Ringkasan Pesanan
                      </span>
                      <Badge variant={badges.orderMeta.badgeVariant}>
                        {badges.orderMeta.label}
                      </Badge>
                    </div>
                    <dl className="space-y-1.5 pt-1">
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">ID / Nomor</dt>
                        <dd className="font-mono font-semibold text-foreground">
                          #{order.id} • {order.order_number}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">Game</dt>
                        <dd className="font-medium text-foreground">
                          {order.product?.game?.name ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">
                          Produk (Snapshot)
                        </dt>
                        <dd className="font-medium text-foreground">
                          {order.product_name_snapshot}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">
                          Harga (Snapshot)
                        </dt>
                        <dd className="font-semibold text-cyan-300">
                          {formatOrderPrice(order.price_snapshot)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">Akun Game</dt>
                        <dd className="font-mono text-foreground">
                          {order.game_account_id}
                          {order.game_server_id
                            ? ` (${order.game_server_id})`
                            : ''}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="space-y-2 rounded-xl border border-border bg-background/50 p-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-muted-foreground">
                        <User className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pelanggan & Waktu</span>
                      </span>
                      {order.needs_reconciliation ? (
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
                    <dl className="space-y-1.5 pt-1">
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">Nama</dt>
                        <dd className="font-medium text-foreground">
                          {order.customer?.name ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">Email</dt>
                        <dd className="truncate text-foreground">
                          {order.customer?.email ?? '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">Customer ID</dt>
                        <dd className="font-mono text-foreground">
                          {order.customer ? `#${order.customer.id}` : '-'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">Dibuat</dt>
                        <dd className="text-foreground">
                          {formatOrderDateTime(order.created_at)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">Diperbarui</dt>
                        <dd className="text-foreground">
                          {formatOrderDateTime(order.updated_at)}
                        </dd>
                      </div>
                      {order.expires_at && (
                        <div className="flex justify-between gap-2">
                          <dt className="shrink-0 text-muted-foreground">
                            Batas Bayar
                          </dt>
                          <dd className="text-right text-foreground">
                            {formatOrderDateTime(order.expires_at)}
                          </dd>
                        </div>
                      )}
                      {order.cancelled_at && (
                        <div className="flex justify-between gap-2">
                          <dt className="shrink-0 text-muted-foreground">
                            Dibatalkan Pada
                          </dt>
                          <dd className="text-right text-foreground">
                            {formatOrderDateTime(order.cancelled_at)}
                          </dd>
                        </div>
                      )}
                      {order.cancellation_reason && (
                        <div className="flex justify-between gap-2">
                          <dt className="shrink-0 text-muted-foreground">
                            Alasan Pembatalan
                          </dt>
                          <dd className="break-words text-right text-foreground">
                            {formatCancellationReasonLabel(
                              order.cancellation_reason
                            )}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </div>

                {/* Subsystem Status Breakdown */}
                <OrderStatusBreakdown
                  order={{
                    status: order.status,
                    payment_status: order.latest_payment?.status ?? null,
                    top_up_status: order.top_up_transaction?.status ?? null,
                    late_settlement_detected: hasAdminOrderLateSettlement(order),
                    is_simulated: order.top_up_transaction?.is_simulated,
                    game_slug: order.product?.game?.slug ?? null,
                    product_name: order.product_name_snapshot,
                  }}
                />

                {/* Payment Attempts History */}
                <div className="space-y-3 rounded-xl border border-border bg-background/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                      <CreditCard
                        className="h-4 w-4 text-cyan-400"
                        aria-hidden="true"
                      />
                      <span>Riwayat Percobaan Pembayaran</span>
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      {order.payments?.length ?? 0} attempt
                    </span>
                  </div>

                  {!order.payments || order.payments.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Belum ada percobaan pembayaran untuk pesanan ini.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {order.payments.map((attempt) => {
                        const meta = getPaymentStatusMeta({
                          status: order.status,
                          payment_status: attempt.status,
                          late_settlement_detected: isLateSettlementProviderStatus(
                            attempt.provider_status
                          ),
                        });

                        return (
                          <div
                            key={`${attempt.attempt_number}-${attempt.midtrans_order_id}`}
                            className="rounded-xl border border-border/80 bg-surface/80 p-3 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-foreground">
                                  Attempt #{attempt.attempt_number}
                                </span>
                                <span className="font-mono text-muted-foreground">
                                  {attempt.midtrans_order_id}
                                </span>
                              </div>
                              <Badge variant={meta.badgeVariant}>
                                {meta.label}
                              </Badge>
                            </div>
                            <div className="mt-2 grid gap-1.5 text-muted-foreground sm:grid-cols-3">
                              <div>
                                Nominal:{' '}
                                <span className="font-semibold text-foreground">
                                  {formatOrderPrice(attempt.amount)}
                                </span>
                              </div>
                              <div>
                                Metode:{' '}
                                <span className="text-foreground">
                                  {attempt.payment_method ?? '-'}
                                </span>
                              </div>
                              <div>
                                Provider Status:{' '}
                                <span className="text-foreground">
                                  {attempt.provider_status ?? '-'}
                                </span>
                              </div>
                              <div>
                                Fraud Status:{' '}
                                <span className="text-foreground">
                                  {attempt.fraud_status ?? '-'}
                                </span>
                              </div>
                              <div>
                                Midtrans TX:{' '}
                                <span className="font-mono text-foreground">
                                  {attempt.midtrans_transaction_id ?? '-'}
                                </span>
                              </div>
                              <div>
                                Paid At:{' '}
                                <span className="text-foreground">
                                  {formatOrderDateTime(attempt.paid_at)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Top-Up Transaction Safe Summary */}
                <div className="space-y-3 rounded-xl border border-border bg-background/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                      <PackageCheck
                        className="h-4 w-4 text-indigo-400"
                        aria-hidden="true"
                      />
                      <span>Ringkasan Transaksi Top-Up</span>
                    </h3>
                    {order.top_up_transaction && badges.topUpMeta && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={badges.topUpMeta.badgeVariant} className="w-fit shrink-0">
                          {getTopUpStatusLabel(order.top_up_transaction.status)}
                        </Badge>
                        {isSimulatedTopUp(order.top_up_transaction) && (
                          <Badge variant="neutral" className="w-fit shrink-0">
                            {SIMULATION_DEMO_BADGE_LABEL}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>

                  {isSimulatedTopUp(order.top_up_transaction) && (
                    <Alert variant="info" title="Transaksi Simulasi Demo">
                      {SIMULATION_DEMO_NOTICE}
                    </Alert>
                  )}

                  {!order.top_up_transaction ? (
                    <p className="text-xs text-muted-foreground">
                      Belum ada transaksi top-up untuk pesanan ini.
                    </p>
                  ) : (
                    <dl className="grid gap-2 text-xs sm:grid-cols-3">
                      <div>
                        <dt className="text-muted-foreground">Provider</dt>
                        <dd className="font-medium text-foreground">
                          {order.top_up_transaction.provider}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">
                          Referensi Provider
                        </dt>
                        <dd className="font-mono text-foreground">
                          {order.top_up_transaction.provider_reference_id ?? '-'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">
                          Jumlah Percobaan
                        </dt>
                        <dd className="font-medium text-foreground">
                          {order.top_up_transaction.attempt_count}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Dikirim Pada</dt>
                        <dd className="text-foreground">
                          {formatOrderDateTime(
                            order.top_up_transaction.submitted_at
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">
                          Reconciliation Required
                        </dt>
                        <dd className="font-medium text-foreground">
                          {order.top_up_transaction.reconciliation_required
                            ? 'Ya'
                            : 'Tidak'}
                        </dd>
                      </div>
                    </dl>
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
