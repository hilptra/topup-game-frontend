'use client';

import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectField, type SelectOption } from '@/components/ui/select';
import { PRODUCT_TYPE_OPTIONS } from '@/features/catalog/utils/catalog-filters';
import type { AdminProductFilters, ProductSortOption } from '@/types';

export type AdminProductStatusFilter = 'all' | 'active' | 'inactive';

interface AdminProductsFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  gameId: string;
  onGameIdChange: (value: string) => void;
  productType: string;
  onProductTypeChange: (value: string) => void;
  status: AdminProductStatusFilter;
  onStatusChange: (value: AdminProductStatusFilter) => void;
  sort: ProductSortOption;
  onSortChange: (value: ProductSortOption) => void;
  filtersMeta?: AdminProductFilters;
  hasActiveFilters: boolean;
  onReset: () => void;
  disabled?: boolean;
}

const STATUS_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'Semua Status' },
  { value: 'active', label: 'Aktif' },
  { value: 'inactive', label: 'Nonaktif' },
];

const SORT_OPTIONS: readonly SelectOption[] = [
  { value: 'default', label: 'Urutan Default' },
  { value: 'price_asc', label: 'Harga Terendah' },
  { value: 'price_desc', label: 'Harga Tertinggi' },
];

export function AdminProductsFilters({
  search,
  onSearchChange,
  gameId,
  onGameIdChange,
  productType,
  onProductTypeChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  filtersMeta,
  hasActiveFilters,
  onReset,
  disabled = false,
}: AdminProductsFiltersProps) {
  const gameOptions: SelectOption[] = [
    { value: '', label: 'Semua Game' },
    ...(filtersMeta?.games ?? []).map((game) => ({
      value: String(game.id),
      label: game.is_active ? game.name : `${game.name} (Nonaktif)`,
    })),
  ];

  const typeOptions: SelectOption[] = [
    { value: '', label: 'Semua Tipe' },
    ...(filtersMeta?.product_types ?? PRODUCT_TYPE_OPTIONS).map((item) => ({
      value: item.value,
      label: item.label,
    })),
  ];

  return (
    <div className="rounded-2xl border border-border bg-surface/90 p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-4">
          <label
            htmlFor="admin-products-search"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Cari Produk atau Game
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="admin-products-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Contoh: 86 Diamonds atau mobile-legends"
              disabled={disabled}
              className="pl-10 pr-9"
            />
            {search.trim().length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus kata kunci pencarian"
                className="absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-white/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-products-game-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Game
          </span>
          <SelectField
            id="admin-products-game"
            labelId="admin-products-game-label"
            value={gameId}
            onValueChange={onGameIdChange}
            options={gameOptions}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-products-type-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Tipe Produk
          </span>
          <SelectField
            id="admin-products-type"
            labelId="admin-products-type-label"
            value={productType}
            onValueChange={onProductTypeChange}
            options={typeOptions}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-products-status-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Status
          </span>
          <SelectField
            id="admin-products-status"
            labelId="admin-products-status-label"
            value={status}
            onValueChange={(value) => {
              if (value === 'all' || value === 'active' || value === 'inactive') {
                onStatusChange(value);
              }
            }}
            options={STATUS_OPTIONS}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-products-sort-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Urutkan
          </span>
          <SelectField
            id="admin-products-sort"
            labelId="admin-products-sort-label"
            value={sort}
            onValueChange={(value) => {
              if (
                value === 'default' ||
                value === 'price_asc' ||
                value === 'price_desc'
              ) {
                onSortChange(value);
              }
            }}
            options={SORT_OPTIONS}
            disabled={disabled}
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-3 flex justify-end border-t border-border/60 pt-3">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onReset}
            disabled={disabled}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filter</span>
          </Button>
        </div>
      )}
    </div>
  );
}
