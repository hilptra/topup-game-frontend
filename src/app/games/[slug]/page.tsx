'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Info,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { SectionHeader } from '@/components/ui/page-header';
import { SelectField, type SelectOption } from '@/components/ui/select';
import {
  EmptyProductSearchState,
  EmptyProductsState,
  GameCatalogError,
  GameDetailSkeleton,
  GameNotFoundState,
} from '@/features/catalog/components/catalog-states';
import { GameThumbnail } from '@/features/catalog/components/game-thumbnail';
import { ProductCard } from '@/features/catalog/components/product-card';
import {
  useDebouncedValue,
  useGameDetailQuery,
} from '@/features/catalog/hooks/use-catalog';
import {
  PRODUCT_TYPE_OPTIONS,
  hasActiveGameDetailFilters,
  isProductSortOption,
  isProductType,
} from '@/features/catalog/utils/catalog-filters';
import { formatRupiah, parsePrice } from '@/features/catalog/utils/format-currency';
import { isApiError } from '@/lib/axios';
import type { GameDetailQueryParams, Product, ProductSortOption, ProductType } from '@/types';

function safeDecodeSlug(rawSlug: string | string[] | undefined): string {
  if (typeof rawSlug !== 'string') {
    return '';
  }

  try {
    return decodeURIComponent(rawSlug).trim();
  } catch {
    return rawSlug.trim();
  }
}

function GameDetailContent({ slug }: { slug: string }) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductType, setSelectedProductType] = useState<ProductType | ''>('');
  const [sortOption, setSortOption] = useState<ProductSortOption>('default');
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);

  const debouncedSearch = useDebouncedValue(searchTerm, 300);
  const effectiveSearch = searchTerm.trim() === '' ? '' : debouncedSearch.trim();

  const detailQueryParams = useMemo<GameDetailQueryParams>(
    () => ({
      q: effectiveSearch || undefined,
      product_type: isProductType(selectedProductType) ? selectedProductType : undefined,
      sort: sortOption,
    }),
    [effectiveSearch, selectedProductType, sortOption]
  );

  const hasActiveFilters = hasActiveGameDetailFilters(detailQueryParams);

  const {
    data: game,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
    isPlaceholderData,
  } = useGameDetailQuery(slug, detailQueryParams);

  const products = useMemo(() => game?.products ?? [], [game?.products]);
  const [prevProducts, setPrevProducts] = useState(products);

  if (prevProducts !== products) {
    setPrevProducts(products);

    if (
      selectedProductId !== null &&
      !products.some(
        (product) =>
          product.id === selectedProductId && parsePrice(product.price) !== null
      )
    ) {
      setSelectedProductId(null);
    }
  }

  const selectedProduct = useMemo(() => {
    if (selectedProductId === null) {
      return null;
    }

    const match = products.find((product) => product.id === selectedProductId);
    if (!match || parsePrice(match.price) === null) {
      return null;
    }

    return match;
  }, [products, selectedProductId]);

  const isNotFound =
    slug.length === 0 ||
    (isError && isApiError(error) && error.status === 404);

  const handleSelectProduct = (product: Product) => {
    if (parsePrice(product.price) === null) {
      return;
    }

    setSelectedProductId(product.id);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedProductType('');
    setSortOption('default');
  };

  const handleContinue = () => {
    if (
      !game ||
      !selectedProduct ||
      selectedProduct.game_id !== game.id ||
      parsePrice(selectedProduct.price) === null
    ) {
      return;
    }

    const query = new URLSearchParams({
      game: game.slug,
      product: String(selectedProduct.id),
    });
    router.push(`/checkout?${query.toString()}`);
  };

  return (
    <main
      className={`mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 ${
        selectedProduct ? 'pb-28 lg:pb-10' : ''
      }`}
    >
      <nav aria-label="Breadcrumb" className="mb-4 sm:mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm">
          <li>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded text-slate-300 transition-colors hover:text-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Katalog Game</span>
            </Link>
          </li>
          {game && (
            <>
              <li aria-hidden="true" className="text-slate-600">
                /
              </li>
              <li aria-current="page" className="font-semibold text-foreground">
                {game.name}
              </li>
            </>
          )}
        </ol>
      </nav>

      {isNotFound ? (
        <GameNotFoundState />
      ) : isLoading ? (
        <GameDetailSkeleton />
      ) : isError ? (
        <GameCatalogError
          title="Detail game belum dapat dimuat"
          fallbackMessage="Terjadi kendala saat mengambil detail game. Silakan coba lagi."
          error={error}
          onRetry={() => {
            void refetch();
          }}
          isRetrying={isFetching}
        />
      ) : !game ? (
        <GameNotFoundState />
      ) : (
        <div className="space-y-6 sm:space-y-8">
          {/* Game Header */}
          <section className="relative overflow-hidden rounded-2xl border border-border-strong/70 bg-linear-to-r from-surface via-surface-elevated to-[#18173A] p-4 shadow-elevated sm:p-7">
            <div className="relative flex items-center gap-3.5 sm:gap-6">
              <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl border border-border-strong bg-background sm:w-32">
                <GameThumbnail
                  name={game.name}
                  thumbnail={game.thumbnail}
                  sizes="(max-width: 639px) 80px, 128px"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <Badge variant="primary" className="px-2 py-0.5 text-[11px] sm:px-2.5 sm:text-xs">
                    <Sparkles className="h-3 w-3 text-cyan-400" aria-hidden="true" />
                    <span>Top Up Resmi</span>
                  </Badge>
                  {game.platforms?.map((platform) => (
                    <Badge
                      key={platform.slug}
                      variant="cyan"
                      className="hidden px-2 py-0.5 text-[11px] sm:inline-flex"
                    >
                      {platform.name}
                    </Badge>
                  ))}
                  {game.genres?.map((genre) => (
                    <Badge
                      key={genre.slug}
                      variant="neutral"
                      className="hidden px-2 py-0.5 text-[11px] sm:inline-flex"
                    >
                      {genre.name}
                    </Badge>
                  ))}
                </div>
                <h1 className="line-clamp-2 wrap-break-word text-xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  {game.name}
                </h1>
                {((game.platforms && game.platforms.length > 0) ||
                  (game.genres && game.genres.length > 0)) && (
                  <p className="text-[11px] font-medium text-muted-foreground sm:hidden">
                    {[
                      game.platforms?.map((platform) => platform.name).join(' · '),
                      game.genres?.map((genre) => genre.name).join(', '),
                    ]
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                )}
                <div className="inline-flex max-w-full items-center gap-1.5 rounded-xl border border-border-strong/80 bg-background/60 px-2.5 py-1.5 text-[11px] text-slate-300 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm">
                  <Info
                    className="h-3.5 w-3.5 shrink-0 text-cyan-400 sm:h-4 sm:w-4"
                    aria-hidden="true"
                  />
                  <span className="leading-snug">
                    {game.requires_server_id
                      ? 'Butuh User ID & Server ID.'
                      : 'Hanya butuh User ID.'}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Product Selection Area */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
            <section
              aria-labelledby="product-catalog-heading"
              className="space-y-5 lg:col-span-2"
            >
              <SectionHeader
                headingId="product-catalog-heading"
                title="Pilih Nominal Top Up"
                description={
                  products.length > 0
                    ? `${products.length} pilihan nominal tersedia`
                    : hasActiveFilters
                      ? 'Tidak ada nominal yang cocok dengan filter aktif'
                      : 'Daftar nominal aktif untuk game ini'
                }
                rightSlot={
                  isFetching && isPlaceholderData ? (
                    <span className="text-xs text-muted-foreground" role="status" aria-live="polite">
                      Memuat nominal...
                    </span>
                  ) : null
                }
              />

              {(products.length > 0 || hasActiveFilters) && (
                <div className="space-y-2.5 rounded-xl border border-border bg-surface/80 p-3 sm:space-y-3 sm:rounded-2xl sm:p-4">
                  <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3">
                    <div className="col-span-2 md:col-span-1">
                      <label
                        htmlFor="product-search"
                        className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-300"
                      >
                        Cari nominal
                      </label>
                      <div className="relative">
                        <Search
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <Input
                          id="product-search"
                          type="text"
                          maxLength={100}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Cari nominal, mis. 86 Diamonds"
                          className="min-h-10 rounded-lg pl-9 pr-9 text-xs sm:min-h-11 sm:pl-10 sm:pr-10 sm:text-sm"
                        />
                        {searchTerm && (
                          <button
                            type="button"
                            onClick={() => setSearchTerm('')}
                            aria-label="Hapus pencarian"
                            className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                          >
                            <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        id="product-type-label"
                        htmlFor="product-type-filter"
                        className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-300"
                      >
                        Tipe produk
                      </label>
                      <SelectField
                        id="product-type-filter"
                        labelId="product-type-label"
                        value={selectedProductType}
                        onValueChange={(value) => {
                          setSelectedProductType(isProductType(value) ? value : '');
                        }}
                        options={
                          [
                            { value: '', label: 'Semua Tipe' },
                            ...PRODUCT_TYPE_OPTIONS,
                          ] satisfies SelectOption[]
                        }
                        placeholder="Semua Tipe"
                      />
                    </div>

                    <div>
                      <label
                        id="product-sort-label"
                        htmlFor="product-sort"
                        className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-300"
                      >
                        Urutkan harga
                      </label>
                      <SelectField
                        id="product-sort"
                        labelId="product-sort-label"
                        value={sortOption}
                        onValueChange={(value) => {
                          if (isProductSortOption(value)) {
                            setSortOption(value);
                          }
                        }}
                        options={[
                          { value: 'default', label: 'Urutan bawaan' },
                          { value: 'price_asc', label: 'Harga termurah' },
                          { value: 'price_desc', label: 'Harga termahal' },
                        ]}
                        placeholder="Urutan bawaan"
                      />
                    </div>
                  </div>

                  {hasActiveFilters && (
                    <div className="flex justify-end border-t border-border/80 pt-2.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={handleResetFilters}
                        className="min-h-8 rounded-lg px-2.5 text-xs sm:min-h-9 sm:px-3"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset Filter</span>
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {products.length === 0 ? (
                hasActiveFilters ? (
                  <EmptyProductSearchState onReset={handleResetFilters} />
                ) : (
                  <EmptyProductsState />
                )
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isSelected={selectedProduct?.id === product.id}
                      onSelect={handleSelectProduct}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Order Selection Summary Panel */}
            <aside aria-label="Ringkasan pilihan produk" className="lg:col-span-1">
              <Card className="lg:sticky lg:top-24">
                <CardContent className="space-y-5">
                  <div className="flex items-center gap-3 border-b border-border pb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                      <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-foreground">
                        Ringkasan Pilihan
                      </h2>
                      <p className="text-xs text-muted-foreground">{game.name}</p>
                    </div>
                  </div>

                  {selectedProduct ? (
                    <div className="rounded-xl border border-cyan-500/30 bg-background/70 p-4">
                      <p className="text-xs font-medium text-muted-foreground">
                        Nominal dipilih
                      </p>
                      <p className="mt-1 text-sm font-bold text-foreground">
                        {selectedProduct.name}
                      </p>
                      <div className="mt-3 flex items-baseline justify-between border-t border-border pt-3">
                        <span className="text-xs text-muted-foreground">Harga</span>
                        <span className="text-lg font-extrabold text-cyan-400">
                          {formatRupiah(selectedProduct.price)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="rounded-xl border border-dashed border-border-strong bg-background/50 p-4 text-center text-sm text-muted-foreground">
                      Pilih salah satu nominal di samping untuk melihat ringkasan.
                    </p>
                  )}

                  <Button
                    type="button"
                    size="lg"
                    onClick={handleContinue}
                    disabled={!selectedProduct}
                    className={
                      selectedProduct ? 'hidden w-full lg:inline-flex' : 'w-full'
                    }
                  >
                    <span>Lanjutkan ke Checkout</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </CardContent>
              </Card>
            </aside>
          </div>
        </div>
      )}

      {selectedProduct && game && (
        <div
          role="region"
          aria-label="Aksi cepat checkout produk dipilih"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-border-strong bg-surface/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md shadow-elevated lg:hidden"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-foreground">
                {selectedProduct.name}
              </p>
              <p className="text-sm font-extrabold text-cyan-400">
                {formatRupiah(selectedProduct.price)}
              </p>
            </div>
            <Button
              type="button"
              size="default"
              onClick={handleContinue}
              className="shrink-0"
            >
              <span>Lanjutkan</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}

export default function GameDetailPage() {
  const params = useParams<{ slug?: string | string[] }>();
  const slug = safeDecodeSlug(params?.slug);

  return (
    <AppShell>
      <GameDetailContent key={slug} slug={slug} />
    </AppShell>
  );
}
