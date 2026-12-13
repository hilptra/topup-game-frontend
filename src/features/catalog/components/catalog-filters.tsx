'use client';

import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { CatalogFiltersMeta } from '@/types';

interface CatalogFiltersBarProps {
  searchInput: string;
  onSearchChange: (value: string) => void;
  selectedPlatform: string;
  onPlatformChange: (slug: string) => void;
  selectedGenre: string;
  onGenreChange: (slug: string) => void;
  selectedTag: string;
  onTagChange: (slug: string) => void;
  filtersMeta?: CatalogFiltersMeta;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  isUpdating?: boolean;
}

export function CatalogFiltersBar({
  searchInput,
  onSearchChange,
  selectedPlatform,
  onPlatformChange,
  selectedGenre,
  onGenreChange,
  selectedTag,
  onTagChange,
  filtersMeta,
  hasActiveFilters,
  onResetFilters,
  isUpdating = false,
}: CatalogFiltersBarProps) {
  const platforms = filtersMeta?.platforms ?? [];
  const genres = filtersMeta?.genres ?? [];
  const tags = filtersMeta?.tags ?? [];

  return (
    <div className="mb-5 space-y-3 rounded-2xl border border-border bg-surface/75 p-3.5 sm:mb-6 sm:space-y-4 sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        {/* Search Input */}
        <div className="w-full lg:max-w-sm">
          <label
            htmlFor="game-search"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Cari Game
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="game-search"
              type="text"
              maxLength={100}
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari game, mis. Mobile Legends..."
              className="pl-10 pr-10"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus pencarian game"
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Genre & Tag Selects */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:items-end">
          {genres.length > 0 && (
            <div className="min-w-0 lg:w-48">
              <label
                htmlFor="catalog-genre-filter"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Genre
              </label>
              <select
                id="catalog-genre-filter"
                value={selectedGenre}
                onChange={(e) => onGenreChange(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-border-strong/80 bg-background/80 px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
              >
                <option value="">Semua Genre</option>
                {genres.map((genre) => (
                  <option key={genre.slug} value={genre.slug}>
                    {genre.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {tags.length > 0 && (
            <div className="min-w-0 lg:w-48">
              <label
                htmlFor="catalog-tag-filter"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Tag
              </label>
              <select
                id="catalog-tag-filter"
                value={selectedTag}
                onChange={(e) => onTagChange(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-border-strong/80 bg-background/80 px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
              >
                <option value="">Semua Tag</option>
                {tags.map((tag) => (
                  <option key={tag.slug} value={tag.slug}>
                    {tag.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Platform Pills & Reset Controls */}
      {(platforms.length > 0 || hasActiveFilters || isUpdating) && (
        <div className="flex flex-col gap-2.5 border-t border-border/80 pt-3 sm:flex-row sm:items-center sm:justify-between">
          {platforms.length > 0 && (
            <div
              role="group"
              aria-label="Filter platform game"
              className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0"
            >
              <button
                type="button"
                aria-pressed={selectedPlatform === ''}
                onClick={() => onPlatformChange('')}
                className={`min-h-9 shrink-0 cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  selectedPlatform === ''
                    ? 'border-indigo-400 bg-indigo-500/20 text-indigo-200'
                    : 'border-border-strong bg-background/60 text-slate-300 hover:border-indigo-400/50 hover:text-foreground'
                }`}
              >
                Semua Platform
              </button>

              {platforms.map((platform) => {
                const isSelected = selectedPlatform === platform.slug;

                return (
                  <button
                    key={platform.slug}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onPlatformChange(isSelected ? '' : platform.slug)}
                    className={`min-h-9 shrink-0 cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                        : 'border-border-strong bg-background/60 text-slate-300 hover:border-indigo-400/50 hover:text-foreground'
                    }`}
                  >
                    {platform.name}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-end gap-2">
            {isUpdating && (
              <span className="text-xs text-muted-foreground" role="status" aria-live="polite">
                Memperbarui katalog...
              </span>
            )}

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={onResetFilters}
                className="min-h-9 shrink-0 px-3"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filter</span>
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
