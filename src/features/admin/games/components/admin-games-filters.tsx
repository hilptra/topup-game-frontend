'use client';

import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectField, type SelectOption } from '@/components/ui/select';
import type { AdminGamesFiltersMeta } from '@/types';

export type AdminGameStatusFilter = 'all' | 'active' | 'inactive';

interface AdminGamesFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: AdminGameStatusFilter;
  onStatusChange: (value: AdminGameStatusFilter) => void;
  platform: string;
  onPlatformChange: (value: string) => void;
  genre: string;
  onGenreChange: (value: string) => void;
  tag: string;
  onTagChange: (value: string) => void;
  filtersMeta?: AdminGamesFiltersMeta;
  hasActiveFilters: boolean;
  onReset: () => void;
  disabled?: boolean;
}

const STATUS_OPTIONS: readonly SelectOption[] = [
  { value: 'all', label: 'Semua Status' },
  { value: 'active', label: 'Aktif' },
  { value: 'inactive', label: 'Nonaktif' },
];

export function AdminGamesFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  platform,
  onPlatformChange,
  genre,
  onGenreChange,
  tag,
  onTagChange,
  filtersMeta,
  hasActiveFilters,
  onReset,
  disabled = false,
}: AdminGamesFiltersProps) {
  const platformOptions: SelectOption[] = [
    { value: '', label: 'Semua Platform' },
    ...(filtersMeta?.platforms ?? []).map((item) => ({
      value: item.slug,
      label: item.name,
    })),
  ];

  const genreOptions: SelectOption[] = [
    { value: '', label: 'Semua Genre' },
    ...(filtersMeta?.genres ?? []).map((item) => ({
      value: item.slug,
      label: item.name,
    })),
  ];

  const tagOptions: SelectOption[] = [
    { value: '', label: 'Semua Tag' },
    ...(filtersMeta?.tags ?? []).map((item) => ({
      value: item.slug,
      label: item.name,
    })),
  ];

  return (
    <div className="rounded-2xl border border-border bg-surface/90 p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-4">
          <label
            htmlFor="admin-games-search"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Cari Nama atau Slug
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="admin-games-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Contoh: mobile-legends"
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
            id="admin-games-status-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Status
          </span>
          <SelectField
            id="admin-games-status"
            labelId="admin-games-status-label"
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
            id="admin-games-platform-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Platform
          </span>
          <SelectField
            id="admin-games-platform"
            labelId="admin-games-platform-label"
            value={platform}
            onValueChange={onPlatformChange}
            options={platformOptions}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-games-genre-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Genre
          </span>
          <SelectField
            id="admin-games-genre"
            labelId="admin-games-genre-label"
            value={genre}
            onValueChange={onGenreChange}
            options={genreOptions}
            disabled={disabled}
          />
        </div>

        <div className="lg:col-span-2">
          <span
            id="admin-games-tag-label"
            className="mb-1.5 block text-xs font-medium text-muted-foreground"
          >
            Tag
          </span>
          <SelectField
            id="admin-games-tag"
            labelId="admin-games-tag-label"
            value={tag}
            onValueChange={onTagChange}
            options={tagOptions}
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
