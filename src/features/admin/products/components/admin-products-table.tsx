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
import { getProductTypeLabel } from '@/features/catalog/utils/catalog-filters';
import type { AdminProduct, PaginationMeta } from '@/types';

interface AdminProductsTableProps {
  products: AdminProduct[];
  meta?: PaginationMeta;
  isMutating?: boolean;
  mutatingProductId?: number | null;
  onEdit: (product: AdminProduct) => void;
  onRequestStatusChange: (product: AdminProduct, nextActive: boolean) => void;
  onRequestDelete: (product: AdminProduct) => void;
  onPageChange: (page: number) => void;
}

function formatIdrPrice(raw: string | null | undefined): string {
  if (raw === null || raw === undefined || raw === '') {
    return '-';
  }

  const numeric = Number(raw);
  if (!Number.isFinite(numeric)) {
    return raw;
  }

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(numeric);
}

export function AdminProductsTable({
  products,
  meta,
  isMutating = false,
  mutatingProductId = null,
  onEdit,
  onRequestStatusChange,
  onRequestDelete,
  onPageChange,
}: AdminProductsTableProps) {
  const currentPage = meta?.current_page ?? 1;
  const lastPage = meta?.last_page ?? 1;
  const total = meta?.total ?? products.length;

  return (
    <div className="space-y-4">
      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface/90 md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-elevated/70 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3.5">Produk</th>
                <th className="px-4 py-3.5">Game</th>
                <th className="px-4 py-3.5">Tipe</th>
                <th className="px-4 py-3.5">Harga Jual</th>
                <th className="px-4 py-3.5">Harga Modal</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Urutan</th>
                <th className="px-4 py-3.5">Order</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {products.map((product) => {
                const isRowBusy =
                  isMutating && mutatingProductId === product.id;
                const canDelete = product.orders_count === 0;
                const typeLabel =
                  product.product_type_label ??
                  getProductTypeLabel(product.product_type) ??
                  product.product_type;

                return (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3.5 font-semibold text-foreground">
                      {product.name}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {product.game?.name ?? `Game #${product.game_id}`}
                        </p>
                        {product.game && !product.game.is_active && (
                          <span className="text-[11px] text-amber-400">
                            Game nonaktif
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge size="status" variant="primary">{typeLabel}</Badge>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-cyan-300">
                      {formatIdrPrice(product.price)}
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground">
                      {formatIdrPrice(product.base_price)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        size="status"
                        variant={product.is_active ? 'success' : 'neutral'}
                      >
                        {product.is_active ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground">
                      {product.sort_order}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      {product.orders_count}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => onEdit(product)}
                          disabled={isRowBusy}
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Button>

                        <Button
                          type="button"
                          variant={product.is_active ? 'secondary' : 'cyan'}
                          size="xs"
                          onClick={() =>
                            onRequestStatusChange(product, !product.is_active)
                          }
                          disabled={isRowBusy}
                          aria-label={
                            product.is_active
                              ? `Nonaktifkan ${product.name}`
                              : `Aktifkan ${product.name}`
                          }
                        >
                          {product.is_active ? (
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
                            onClick={() => onRequestDelete(product)}
                            disabled={isRowBusy}
                            aria-label={`Hapus ${product.name}`}
                          >
                            <Trash2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Hapus</span>
                          </Button>
                        ) : (
                          <span
                            title="Produk sudah memiliki pesanan. Nonaktifkan produk sebagai gantinya."
                            className="inline-flex items-center gap-1 rounded-lg border border-border/70 bg-surface-elevated/60 px-2 py-1 text-[11px] text-muted-foreground"
                          >
                            <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>Ada Order</span>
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
        {products.map((product) => {
          const isRowBusy = isMutating && mutatingProductId === product.id;
          const canDelete = product.orders_count === 0;
          const typeLabel =
            product.product_type_label ??
            getProductTypeLabel(product.product_type) ??
            product.product_type;

          return (
            <div
              key={product.id}
              className="rounded-2xl border border-border bg-surface/90 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-foreground">
                    {product.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {product.game?.name ?? `Game #${product.game_id}`}
                    {product.game && !product.game.is_active
                      ? ' (Game Nonaktif)'
                      : ''}
                  </p>
                </div>
                <Badge variant={product.is_active ? 'success' : 'neutral'}>
                  {product.is_active ? 'Aktif' : 'Nonaktif'}
                </Badge>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-border/60 bg-background/50 p-2.5 text-xs">
                <div>
                  <span className="block text-[11px] text-muted-foreground">
                    Harga Jual
                  </span>
                  <span className="font-semibold text-cyan-300">
                    {formatIdrPrice(product.price)}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-muted-foreground">
                    Harga Modal
                  </span>
                  <span className="font-medium text-foreground">
                    {formatIdrPrice(product.base_price)}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-muted-foreground">
                    Tipe
                  </span>
                  <span className="font-medium text-indigo-300">
                    {typeLabel}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-muted-foreground">
                    Order / Urutan
                  </span>
                  <span className="font-medium text-foreground">
                    {product.orders_count} order • #{product.sort_order}
                  </span>
                </div>
              </div>

              {!canDelete && (
                <p className="mt-3 flex items-center gap-1.5 rounded-lg border border-border/70 bg-surface-elevated/60 px-2.5 py-1.5 text-xs text-muted-foreground">
                  <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Produk memiliki {product.orders_count} order dan tidak dapat
                    dihapus. Nonaktifkan produk jika tidak lagi dijual.
                  </span>
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => onEdit(product)}
                  disabled={isRowBusy}
                  aria-label={`Edit ${product.name}`}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Button>

                <Button
                  type="button"
                  variant={product.is_active ? 'secondary' : 'cyan'}
                  size="xs"
                  onClick={() =>
                    onRequestStatusChange(product, !product.is_active)
                  }
                  disabled={isRowBusy}
                  aria-label={
                    product.is_active
                      ? `Nonaktifkan ${product.name}`
                      : `Aktifkan ${product.name}`
                  }
                >
                  {product.is_active ? (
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
                    onClick={() => onRequestDelete(product)}
                    disabled={isRowBusy}
                    aria-label={`Hapus ${product.name}`}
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
            (Total {total} produk)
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
