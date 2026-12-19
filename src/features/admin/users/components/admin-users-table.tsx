'use client';

import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePrefetchAdminUserDetail } from '@/features/admin/users/hooks/use-admin-users';
import {
  formatUserDateTime,
  getUserRoleMeta,
  getUserVerificationMeta,
  safeCount,
} from '@/features/admin/users/utils/admin-users';
import type { AdminUser, PaginationMeta } from '@/types';

interface AdminUsersTableProps {
  users: AdminUser[];
  meta?: PaginationMeta;
  onSelectUser: (user: AdminUser) => void;
  onPageChange: (page: number) => void;
}

export function AdminUsersTable({
  users,
  meta,
  onSelectUser,
  onPageChange,
}: AdminUsersTableProps) {
  const prefetchUserDetail = usePrefetchAdminUserDetail();
  const currentPage = meta?.current_page ?? 1;
  const lastPage = meta?.last_page ?? 1;
  const total = meta?.total ?? users.length;

  return (
    <div className="space-y-4">
      {/* Desktop & Tablet Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface/90 md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-elevated/70 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3.5">ID</th>
                <th className="px-4 py-3.5">Nama</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Verifikasi</th>
                <th className="px-4 py-3.5">Total Order</th>
                <th className="px-4 py-3.5">Paid</th>
                <th className="px-4 py-3.5">Completed</th>
                <th className="px-4 py-3.5">Terdaftar</th>
                <th className="px-4 py-3.5 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {users.map((user) => {
                const roleMeta = getUserRoleMeta(user.role);
                const verifyMeta = getUserVerificationMeta(user.is_verified);

                return (
                  <tr
                    key={user.id}
                    className="transition-colors hover:bg-white/2"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-foreground">
                      #{user.id}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-foreground">
                      {user.name}
                    </td>
                    <td className="max-w-56 truncate px-4 py-3.5 text-xs text-muted-foreground">
                      {user.email}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge size="status" variant={roleMeta.badgeVariant}>
                        {roleMeta.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge size="status" variant={verifyMeta.badgeVariant}>
                        {verifyMeta.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      {safeCount(user.orders_count)}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-cyan-300">
                      {safeCount(user.paid_orders_count)}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-emerald-300">
                      {safeCount(user.completed_orders_count)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatUserDateTime(user.created_at)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onMouseEnter={() => prefetchUserDetail(user.id)}
                        onFocus={() => prefetchUserDetail(user.id)}
                        onClick={() => onSelectUser(user)}
                        aria-label={`Lihat detail user ${user.name}`}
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
        {users.map((user) => {
          const roleMeta = getUserRoleMeta(user.role);
          const verifyMeta = getUserVerificationMeta(user.is_verified);

          return (
            <div
              key={user.id}
              className="rounded-2xl border border-border bg-surface/90 p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                      #{user.id}
                    </span>
                    <h3 className="truncate text-sm font-semibold text-foreground">
                      {user.name}
                    </h3>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
                <Badge variant={roleMeta.badgeVariant} className="shrink-0">
                  {roleMeta.label}
                </Badge>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-border/60 bg-background/50 p-2.5 text-xs">
                <div>
                  <span className="block text-[11px] text-muted-foreground">
                    Total Order
                  </span>
                  <span className="font-semibold text-foreground">
                    {safeCount(user.orders_count)}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-muted-foreground">
                    Paid / Completed
                  </span>
                  <span className="font-medium text-cyan-300">
                    {safeCount(user.paid_orders_count)} paid •{' '}
                    <span className="text-emerald-300">
                      {safeCount(user.completed_orders_count)} selesai
                    </span>
                  </span>
                </div>
                <div className="col-span-2 min-w-0">
                  <span className="block text-[11px] text-muted-foreground">
                    Terdaftar
                  </span>
                  <span className="block truncate text-foreground">
                    {formatUserDateTime(user.created_at)}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                <Badge variant={verifyMeta.badgeVariant}>
                  {verifyMeta.label}
                </Badge>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => onSelectUser(user)}
                  aria-label={`Lihat detail user ${user.name}`}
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
            (Total {total} user)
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
