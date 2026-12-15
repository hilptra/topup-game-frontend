'use client';

import { Dialog } from '@base-ui/react/dialog';
import { BarChart3, RefreshCw, User, X } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminUserDetailQuery } from '@/features/admin/users/hooks/use-admin-users';
import {
  formatDecimalIdr,
  formatUserDateTime,
  getUserRoleMeta,
  getUserVerificationMeta,
  safeCount,
} from '@/features/admin/users/utils/admin-users';
import { getApiErrorMessage } from '@/lib/axios';

interface AdminUserDetailModalProps {
  open: boolean;
  userId: number | null;
  onOpenChange: (open: boolean) => void;
}

export function AdminUserDetailModal({
  open,
  userId,
  onOpenChange,
}: AdminUserDetailModalProps) {
  const detailQuery = useAdminUserDetailQuery(userId, open);
  const user = detailQuery.data;

  const roleMeta = user ? getUserRoleMeta(user.role) : null;
  const verifyMeta = user ? getUserVerificationMeta(user.is_verified) : null;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-4">
          <Dialog.Popup className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border-strong bg-surface p-4 shadow-elevated outline-none sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div className="min-w-0">
                <Dialog.Title className="text-base font-bold text-foreground sm:text-lg">
                  {user ? `Detail Pengguna #${user.id}` : 'Detail Pengguna'}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                  Informasi akun dan ringkasan aktivitas transaksi (read-only).
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Tutup detail pengguna"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface-elevated text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            {detailQuery.isLoading ? (
              <div className="space-y-4 py-6">
                <Skeleton className="h-28 w-full rounded-xl" />
                <Skeleton className="h-32 w-full rounded-xl" />
              </div>
            ) : detailQuery.isError ? (
              <div className="space-y-4 py-6">
                <Alert variant="error" title="Gagal memuat detail pengguna">
                  {getApiErrorMessage(
                    detailQuery.error,
                    'Terjadi kesalahan saat mengambil detail pengguna.'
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
            ) : user && roleMeta && verifyMeta ? (
              <div className="mt-5 space-y-5">
                {/* Account Information */}
                <div className="space-y-3 rounded-xl border border-border bg-background/50 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-muted-foreground">
                      <User
                        className="h-3.5 w-3.5 text-cyan-400"
                        aria-hidden="true"
                      />
                      <span>Account Information</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={roleMeta.badgeVariant}>
                        {roleMeta.label}
                      </Badge>
                      <Badge variant={verifyMeta.badgeVariant}>
                        {verifyMeta.label}
                      </Badge>
                    </div>
                  </div>

                  <dl className="grid gap-2 pt-1 sm:grid-cols-2">
                    <div>
                      <dt className="text-[11px] text-muted-foreground">
                        User ID
                      </dt>
                      <dd className="font-mono font-semibold text-foreground">
                        #{user.id}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-muted-foreground">Nama</dt>
                      <dd className="font-semibold text-foreground">
                        {user.name}
                      </dd>
                    </div>
                    <div className="min-w-0 sm:col-span-2">
                      <dt className="text-[11px] text-muted-foreground">
                        Email
                      </dt>
                      <dd className="break-all text-foreground">{user.email}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-muted-foreground">
                        Email Verified At
                      </dt>
                      <dd className="text-foreground">
                        {formatUserDateTime(user.email_verified_at)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-muted-foreground">
                        Registered At
                      </dt>
                      <dd className="text-foreground">
                        {formatUserDateTime(user.created_at)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-muted-foreground">
                        Last Updated At
                      </dt>
                      <dd className="text-foreground">
                        {formatUserDateTime(user.updated_at)}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Activity Summary */}
                <div className="space-y-3 rounded-xl border border-border bg-background/50 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <BarChart3
                      className="h-3.5 w-3.5 text-indigo-400"
                      aria-hidden="true"
                    />
                    <span>Activity Summary</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-border/70 bg-surface/80 p-3">
                      <span className="block text-[11px] text-muted-foreground">
                        Total Orders
                      </span>
                      <span className="mt-1 block text-lg font-bold text-foreground">
                        {safeCount(user.orders_count)}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-slate-400">
                        Seluruh order yang dibuat
                      </span>
                    </div>

                    <div className="rounded-xl border border-border/70 bg-surface/80 p-3">
                      <span className="block text-[11px] text-muted-foreground">
                        Paid Orders
                      </span>
                      <span className="mt-1 block text-lg font-bold text-cyan-300">
                        {safeCount(user.paid_orders_count)}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-slate-400">
                        Order dengan payment berstatus PAID
                      </span>
                    </div>

                    <div className="rounded-xl border border-border/70 bg-surface/80 p-3">
                      <span className="block text-[11px] text-muted-foreground">
                        Completed Orders
                      </span>
                      <span className="mt-1 block text-lg font-bold text-emerald-300">
                        {safeCount(user.completed_orders_count)}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-slate-400">
                        Order berstatus fulfillment success
                      </span>
                    </div>

                    <div className="rounded-xl border border-border/70 bg-surface/80 p-3">
                      <span className="block text-[11px] text-muted-foreground">
                        Total Spending
                      </span>
                      <span className="mt-1 block text-lg font-bold text-foreground">
                        {formatDecimalIdr(user.total_spending)}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-slate-400">
                        Akumulasi payment berstatus PAID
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
