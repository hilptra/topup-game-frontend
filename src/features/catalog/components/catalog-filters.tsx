'use client';

import { useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectField, type SelectOption } from '@/components/ui/select';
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
  const [showMobileAdvanced, setShowMobileAdvanced] = useState(false);

  const platforms = filtersMeta?.platforms ?? [];
  const genres = filtersMeta?.genres ?? [];
  const tags = filtersMeta?.tags ?? [];

  const genreOptions: SelectOption[] = [
    { value: '', label: 'Semua Genre' },
    ...genres.map((genre) => ({ value: genre.slug, label: genre.name })),
  ];
  const tagOptions: SelectOption[] = [
    { value: '', label: 'Semua Tag' },
    ...tags.map((tag) => ({ value: tag.slug, label: tag.name })),
  ];

  const hasAdvancedSelects = genres.length > 0 || tags.length > 0;
  const activeAdvancedCount =
    (selectedGenre ? 1 : 0) + (selectedTag ? 1 : 0);

  return (
    <div className="mb-4 space-y-2.5 rounded-xl border border-border bg-surface/80 p-3 sm:mb-6 sm:space-y-3 sm:rounded-2xl sm:p-4">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-end lg:justify-between lg:gap-3">
        {/* Search Input + Mobile Filter Toggle */}
        <div className="flex w-full items-end gap-2 lg:max-w-sm">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="game-search"
              className="mb-1 hidden text-[11px] font-semibold uppercase tracking-wider text-slate-300 sm:block"
            >
              Cari Game
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="game-search"
                type="text"
                maxLength={100}
                value={searchInput}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari game, mis. Mobile Legends..."
                aria-label="Cari game di katalog"
                className="min-h-10 rounded-lg pl-9 pr-9 text-xs sm:min-h-11 sm:pl-10 sm:pr-10 sm:text-sm"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Hapus pencarian game"
                  className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {hasAdvancedSelects && (
            <button
              type="button"
              onClick={() => setShowMobileAdvanced((prev) => !prev)}
              aria-expanded={showMobileAdvanced}
              aria-controls="catalog-advanced-filters"
              className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:hidden ${
                showMobileAdvanced || activeAdvancedCount > 0
                  ? 'border-indigo-400/70 bg-indigo-500/15 text-indigo-200'
                  : 'border-border-strong bg-background/80 text-slate-200 hover:border-indigo-400/50'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Filter</span>
              {activeAdvancedCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-cyan-500 px-1 text-[10px] font-bold text-slate-950">
                  {activeAdvancedCount}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Genre & Tag Selects (Compact 2-col on mobile toggle / always visible on sm+) */}
        {hasAdvancedSelects && (
          <div
            id="catalog-advanced-filters"
            className={`${
              showMobileAdvanced ? 'grid' : 'hidden'
            } grid-cols-2 gap-2 sm:grid sm:gap-3 lg:flex lg:items-end`}
          >
            {genres.length > 0 && (
              <div className="min-w-0 lg:w-48">
                <label
                  id="catalog-genre-label"
                  htmlFor="catalog-genre-filter"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-300"
                >
                  Genre
                </label>
                <SelectField
                  id="catalog-genre-filter"
                  labelId="catalog-genre-label"
                  value={selectedGenre}
                  onValueChange={onGenreChange}
                  options={genreOptions}
                  placeholder="Semua Genre"
                />
              </div>
            )}

            {tags.length > 0 && (
              <div className="min-w-0 lg:w-48">
                <label
                  id="catalog-tag-label"
                  htmlFor="catalog-tag-filter"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-300"
                >
                  Tag
                </label>
                <SelectField
                  id="catalog-tag-filter"
                  labelId="catalog-tag-label"
                  value={selectedTag}
                  onValueChange={onTagChange}
                  options={tagOptions}
                  placeholder="Semua Tag"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Platform Pills & Reset Controls */}
      {(platforms.length > 0 || hasActiveFilters || isUpdating) && (
        <div className="flex flex-col gap-2 border-t border-border/80 pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:pt-3">
          {platforms.length > 0 && (
            <div
              role="group"
              aria-label="Filter platform game"
              className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0"
            >
              <button
                type="button"
                aria-pressed={selectedPlatform === ''}
                onClick={() => onPlatformChange('')}
                className={`min-h-8 shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:min-h-9 sm:px-3 ${
                  selectedPlatform === ''
                    ? 'border-indigo-400 bg-indigo-500/20 text-indigo-200'
                    : 'border-border-strong bg-background/60 text-slate-300 hover:border-indigo-400/50 hover:text-foreground'
                }`}
              >
                Semua
              </button>

              {platforms.map((platform) => {
                const isSelected = selectedPlatform === platform.slug;

                return (
                  <button
                    key={platform.slug}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onPlatformChange(isSelected ? '' : platform.slug)}
                    className={`min-h-8 shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:min-h-9 sm:px-3 ${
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

          {(hasActiveFilters || isUpdating) && (
            <div className="flex items-center justify-between gap-2 sm:justify-end">
              {isUpdating ? (
                <span className="text-[11px] text-muted-foreground sm:text-xs" role="status" aria-live="polite">
                  Memperbarui katalog...
                </span>
              ) : (
                <span className="sm:hidden" />
              )}

              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={onResetFilters}
                  className="min-h-8 shrink-0 rounded-lg px-2.5 text-xs sm:min-h-9 sm:px-3"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Filter</span>
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
