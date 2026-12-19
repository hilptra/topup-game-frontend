'use client';

import { Dialog } from '@base-ui/react/dialog';
import { FileCode2, ScrollText, ShieldCheck, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  formatAuditDateTime,
  formatAuditTarget,
  formatMetadataValue,
  getAuditActionMeta,
  hasDisplayableMetadata,
} from '@/features/admin/audit-logs/utils/admin-audit-logs';
import type { AdminAuditLog } from '@/types';

interface AdminAuditLogDetailModalProps {
  log: AdminAuditLog | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const KNOWN_METADATA_SECTIONS: Array<{ key: string; label: string }> = [
  { key: 'changed_fields', label: 'Changed Fields' },
  { key: 'before', label: 'Before' },
  { key: 'after', label: 'After' },
  { key: 'taxonomy', label: 'Taxonomy' },
];

export function AdminAuditLogDetailModal({
  log,
  open,
  onOpenChange,
}: AdminAuditLogDetailModalProps) {
  const actionMeta = log ? getAuditActionMeta(log.action) : null;
  const metadata = log?.metadata ?? null;
  const hasMetadata = hasDisplayableMetadata(metadata);

  const extraKeys =
    metadata && hasMetadata
      ? Object.keys(metadata).filter(
          (key) => !KNOWN_METADATA_SECTIONS.some((sec) => sec.key === key),
        )
      : [];

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs transition-opacity" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 flex max-h-[90vh] w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Dialog.Title className="text-lg font-bold text-foreground">
                  Detail Audit Log
                </Dialog.Title>
                {log && (
                  <span className="font-mono text-xs text-muted-foreground">
                    #{log.id}
                  </span>
                )}
              </div>
              <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                Catatan aktivitas admin read-only beserta metadata yang telah
                disanitasi oleh server.
              </Dialog.Description>
            </div>

            <Dialog.Close
              aria-label="Tutup detail audit log"
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {log && actionMeta && (
              <>
                <section className="rounded-xl border border-border bg-surface-elevated/50 p-4">
                  <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <ScrollText className="h-4 w-4" aria-hidden="true" />
                    Informasi Event
                  </div>

                  <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-muted-foreground">Action</dt>
                      <dd className="mt-1">
                        <Badge variant={actionMeta.badgeVariant}>
                          {actionMeta.label}
                        </Badge>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Waktu</dt>
                      <dd className="mt-0.5 text-foreground">
                        {formatAuditDateTime(log.created_at)}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-muted-foreground">
                        Deskripsi
                      </dt>
                      <dd className="mt-0.5 wrap-break-word text-foreground">
                        {log.description || '-'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Target</dt>
                      <dd className="mt-0.5 font-mono text-xs text-foreground">
                        {formatAuditTarget(log.target_type, log.target_id)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        IP Address
                      </dt>
                      <dd className="mt-0.5 font-mono text-xs text-foreground">
                        {log.ip_address ?? '-'}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-xl border border-border bg-surface-elevated/50 p-4">
                  <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Actor (Admin)
                  </div>

                  <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        Admin ID
                      </dt>
                      <dd className="mt-0.5 font-mono text-xs text-foreground">
                        {log.admin_user ? `#${log.admin_user.id}` : '-'}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-xs text-muted-foreground">Nama</dt>
                      <dd className="mt-0.5 wrap-break-word font-medium text-foreground">
                        {log.admin_user?.name ?? '-'}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-xs text-muted-foreground">Email</dt>
                      <dd className="mt-0.5 break-all text-foreground">
                        {log.admin_user?.email ?? '-'}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-xl border border-border bg-surface-elevated/50 p-4">
                  <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <FileCode2 className="h-4 w-4" aria-hidden="true" />
                    Metadata Tersanitasi
                  </div>

                  {!hasMetadata || !metadata ? (
                    <p className="text-xs text-muted-foreground">
                      Tidak ada metadata perubahan yang tersedia untuk aktivitas
                      ini.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {KNOWN_METADATA_SECTIONS.map(({ key, label }) => {
                        if (!(key in metadata)) {
                          return null;
                        }

                        return (
                          <MetadataBlock
                            key={key}
                            label={label}
                            value={metadata[key]}
                          />
                        );
                      })}

                      {extraKeys.map((key) => (
                        <MetadataBlock
                          key={key}
                          label={key}
                          value={metadata[key]}
                        />
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function MetadataBlock({ label, value }: { label: string; value: unknown }) {
  if (Array.isArray(value)) {
    return (
      <div className="rounded-lg border border-border/70 bg-surface/80 p-3">
        <p className="mb-2 text-xs font-semibold text-foreground">{label}</p>
        {value.length === 0 ? (
          <p className="text-xs text-muted-foreground">[]</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {value.map((item, idx) => (
              <span
                key={idx}
                className="rounded-md border border-border bg-surface-elevated px-2 py-0.5 font-mono text-xs text-foreground"
              >
                {formatMetadataValue(item)}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);

    return (
      <div className="rounded-lg border border-border/70 bg-surface/80 p-3">
        <p className="mb-2 text-xs font-semibold text-foreground">{label}</p>
        {entries.length === 0 ? (
          <p className="text-xs text-muted-foreground">{'{}'}</p>
        ) : (
          <dl className="space-y-1.5 text-xs">
            {entries.map(([entryKey, entryVal]) => (
              <div
                key={entryKey}
                className="flex flex-col gap-1 border-b border-border/40 pb-1.5 last:border-b-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-3"
              >
                <dt className="shrink-0 font-mono text-muted-foreground">
                  {entryKey}
                </dt>
                <dd className="min-w-0 break-all font-mono text-foreground sm:text-right">
                  {typeof entryVal === 'object' && entryVal !== null ? (
                    <pre className="whitespace-pre-wrap text-left sm:text-right">
                      {formatMetadataValue(entryVal)}
                    </pre>
                  ) : (
                    formatMetadataValue(entryVal)
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border/70 bg-surface/80 p-3">
      <p className="mb-1 text-xs font-semibold text-foreground">{label}</p>
      <p className="break-all font-mono text-xs text-foreground">
        {formatMetadataValue(value)}
      </p>
    </div>
  );
}
