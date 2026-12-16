'use client';

import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  formatAuditDateTime,
  formatAuditTarget,
  getAuditActionMeta,
} from '@/features/admin/audit-logs/utils/admin-audit-logs';
import type { AdminAuditLog, PaginationMeta } from '@/types';

interface AdminAuditLogsTableProps {
  logs: AdminAuditLog[];
  meta?: PaginationMeta;
  onSelectLog: (log: AdminAuditLog) => void;
  onPageChange: (page: number) => void;
}

export function AdminAuditLogsTable({
  logs,
  meta,
  onSelectLog,
  onPageChange,
}: AdminAuditLogsTableProps) {
  const currentPage = meta?.current_page ?? 1;
  const lastPage = meta?.last_page ?? 1;
  const total = meta?.total ?? logs.length;

  return (
    <div className="space-y-4">
      {/* Desktop & Tablet Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface/90 md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-elevated/70 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3.5">ID</th>
                <th className="px-4 py-3.5">Action</th>
                <th className="px-4 py-3.5">Deskripsi</th>
                <th className="px-4 py-3.5">Admin</th>
                <th className="px-4 py-3.5">Target</th>
                <th className="px-4 py-3.5">IP Address</th>
                <th className="px-4 py-3.5">Waktu</th>
                <th className="px-4 py-3.5 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {logs.map((log) => {
                const actionMeta = getAuditActionMeta(log.action);
                const targetLabel = formatAuditTarget(
                  log.target_type,
                  log.target_id,
                );

                return (
                  <tr
                    key={log.id}
                    className="transition-colors hover:bg-surface-hover/50"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
                      #{log.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge size="status" variant={actionMeta.badgeVariant}>
                        {actionMeta.label}
                      </Badge>
                    </td>
                    <td className="max-w-xs px-4 py-3.5 text-foreground">
                      <p className="line-clamp-2 wrap-break-word text-sm">
                        {log.description || '-'}
                      </p>
                    </td>
                    <td className="max-w-50 px-4 py-3.5">
                      <p className="truncate font-medium text-foreground">
                        {log.admin_user?.name ?? '-'}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {log.admin_user?.email ?? '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-foreground">
                      {targetLabel}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
                      {log.ip_address ?? '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {formatAuditDateTime(log.created_at)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onSelectLog(log)}
                        aria-label={`Lihat detail audit log #${log.id}`}
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        Detail
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Compact Cards */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {logs.map((log) => {
          const actionMeta = getAuditActionMeta(log.action);
          const targetLabel = formatAuditTarget(
            log.target_type,
            log.target_id,
          );

          return (
            <article
              key={log.id}
              className="rounded-2xl border border-border bg-surface/90 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                      #{log.id}
                    </span>
                    <Badge variant={actionMeta.badgeVariant}>
                      {actionMeta.label}
                    </Badge>
                  </div>
                  <p className="line-clamp-2 wrap-break-word text-sm font-medium text-foreground">
                    {log.description || '-'}
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectLog(log)}
                  aria-label={`Lihat detail audit log #${log.id}`}
                  className="shrink-0"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Detail
                </Button>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-border/70 pt-3 text-xs">
                <div className="min-w-0">
                  <dt className="text-muted-foreground">Admin</dt>
                  <dd className="truncate font-medium text-foreground">
                    {log.admin_user?.name ?? '-'}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-muted-foreground">Target</dt>
                  <dd className="truncate font-mono text-foreground">
                    {targetLabel}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-muted-foreground">IP Address</dt>
                  <dd className="truncate font-mono text-foreground">
                    {log.ip_address ?? '-'}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-muted-foreground">Waktu</dt>
                  <dd className="truncate text-foreground">
                    {formatAuditDateTime(log.created_at)}
                  </dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>

      {/* Pagination */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface/90 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Menampilkan halaman{' '}
          <span className="font-semibold text-foreground">{currentPage}</span>{' '}
          dari <span className="font-semibold text-foreground">{lastPage}</span>{' '}
          ({total} total audit log)
        </p>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Sebelumnya
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= lastPage}
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
