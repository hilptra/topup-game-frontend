'use client';

import {
  ChevronLeft,
  ChevronRight,
  Info,
  Pencil,
  Power,
  PowerOff,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GameThumbnail } from '@/features/catalog/components/game-thumbnail';
import type { AdminGame, PaginationMeta } from '@/types';

interface AdminGamesTableProps {
  games: AdminGame[];
  meta?: PaginationMeta;
  isMutating?: boolean;
  mutatingGameId?: number | null;
  onEdit: (game: AdminGame) => void;
  onRequestStatusChange: (game: AdminGame, nextActive: boolean) => void;
  onRequestDelete: (game: AdminGame) => void;
  onPageChange: (page: number) => void;
}

function formatCreatedAt(value: string | null): string {
  if (!value) {
    return '-';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
  }).format(date);
}

export function AdminGamesTable({
  games,
  meta,
  isMutating = false,
  mutatingGameId = null,
  onEdit,
  onRequestStatusChange,
  onRequestDelete,
  onPageChange,
}: AdminGamesTableProps) {
  const currentPage = meta?.current_page ?? 1;
  const lastPage = meta?.last_page ?? 1;
  const total = meta?.total ?? games.length;

  return (
    <div className="space-y-4">
      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface/90 md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-elevated/70 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3.5">Game</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Server ID</th>
                <th className="px-4 py-3.5">Produk</th>
                <th className="px-4 py-3.5">Dibuat</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {games.map((game) => {
                const isRowBusy = isMutating && mutatingGameId === game.id;
                const canDelete = game.products_count === 0;

                return (
                  <tr
                    key={game.id}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-elevated">
                          <GameThumbnail
                            name={game.name}
                            thumbnail={game.thumbnail}
                            sizes="48px"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">
                            {game.name}
                          </p>
                          <p className="truncate font-mono text-xs text-muted-foreground">
                            {game.slug}
                          </p>
                          {(game.platforms?.length || game.genres?.length) ? (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {game.platforms?.slice(0, 2).map((item) => (
                                <span
                                  key={`p-${item.id}`}
                                  className="rounded-md bg-slate-800/80 px-1.5 py-0.5 text-[10px] text-slate-300"
                                >
                                  {item.name}
                                </span>
                              ))}
                              {game.genres?.slice(0, 2).map((item) => (
                                <span
                                  key={`g-${item.id}`}
                                  className="rounded-md bg-indigo-500/10 px-1.5 py-0.5 text-[10px] text-indigo-300"
                                >
                                  {item.name}
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge size="status" variant={game.is_active ? 'success' : 'neutral'}>
                        {game.is_active ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={game.requires_server_id ? 'cyan' : 'neutral'}
                      >
                        {game.requires_server_id
                          ? 'Wajib Server ID'
                          : 'Tanpa Server ID'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      {game.products_count} produk
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatCreatedAt(game.created_at)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => onEdit(game)}
                          disabled={isRowBusy}
                          aria-label={`Edit ${game.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Button>

                        <Button
                          type="button"
                          variant={game.is_active ? 'secondary' : 'cyan'}
                          size="xs"
                          onClick={() =>
                            onRequestStatusChange(game, !game.is_active)
                          }
                          disabled={isRowBusy}
                          aria-label={
                            game.is_active
                              ? `Nonaktifkan ${game.name}`
                              : `Aktifkan ${game.name}`
                          }
                        >
                          {game.is_active ? (
                            <>
                              <PowerOff
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Nonaktifkan</span>
                            </>
                          ) : (
                            <>
                              <Power
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Aktifkan</span>
                            </>
                          )}
                        </Button>

                        {canDelete ? (
                          <Button
                            type="button"
                            variant="destructive"
                            size="xs"
                            onClick={() => onRequestDelete(game)}
                            disabled={isRowBusy}
                            aria-label={`Hapus ${game.name}`}
                          >
                            <Trash2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Hapus</span>
                          </Button>
                        ) : (
                          <span
                            title="Game memiliki produk. Nonaktifkan game sebagai gantinya."
                            className="inline-flex items-center gap-1 rounded-lg border border-border/70 bg-surface-elevated/60 px-2 py-1 text-[11px] text-muted-foreground"
                          >
                            <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>Terkait Produk</span>
                          </span>
                        )}
                      </div>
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
        {games.map((game) => {
          const isRowBusy = isMutating && mutatingGameId === game.id;
          const canDelete = game.products_count === 0;

          return (
            <div
              key={game.id}
              className="rounded-2xl border border-border bg-surface/90 p-4"
            >
              <div className="flex items-start gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-elevated">
                  <GameThumbnail
                    name={game.name}
                    thumbnail={game.thumbnail}
                    sizes="48px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-semibold text-foreground">
                      {game.name}
                    </h3>
                    <Badge variant={game.is_active ? 'success' : 'neutral'}>
                      {game.is_active ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                    {game.slug}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <Badge
                      variant={game.requires_server_id ? 'cyan' : 'neutral'}
                    >
                      {game.requires_server_id
                        ? 'Wajib Server ID'
                        : 'Tanpa Server ID'}
                    </Badge>
                    <span>•</span>
                    <span className="font-medium text-foreground">
                      {game.products_count} produk
                    </span>
                    <span>•</span>
                    <span>{formatCreatedAt(game.created_at)}</span>
                  </div>
                </div>
              </div>

              {!canDelete && (
                <p className="mt-3 flex items-center gap-1.5 rounded-lg border border-border/70 bg-surface-elevated/60 px-2.5 py-1.5 text-xs text-muted-foreground">
                  <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Game memiliki {game.products_count} produk. Nonaktifkan game
                    jika tidak ingin ditampilkan.
                  </span>
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => onEdit(game)}
                  disabled={isRowBusy}
                  aria-label={`Edit ${game.name}`}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Button>

                <Button
                  type="button"
                  variant={game.is_active ? 'secondary' : 'cyan'}
                  size="xs"
                  onClick={() => onRequestStatusChange(game, !game.is_active)}
                  disabled={isRowBusy}
                  aria-label={
                    game.is_active
                      ? `Nonaktifkan ${game.name}`
                      : `Aktifkan ${game.name}`
                  }
                >
                  {game.is_active ? (
                    <>
                      <PowerOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Nonaktifkan</span>
                    </>
                  ) : (
                    <>
                      <Power className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Aktifkan</span>
                    </>
                  )}
                </Button>

                {canDelete && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="xs"
                    onClick={() => onRequestDelete(game)}
                    disabled={isRowBusy}
                    aria-label={`Hapus ${game.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </Button>
                )}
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
            (Total {total} game)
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
