'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Info,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { Navbar } from '@/components/layout/navbar';
import {
  EmptyProductSearchState,
  EmptyProductsState,
  GameCatalogError,
  GameDetailSkeleton,
  GameNotFoundState,
} from '@/features/catalog/components/catalog-states';
import { GameThumbnail } from '@/features/catalog/components/game-thumbnail';
import { ProductCard } from '@/features/catalog/components/product-card';
import { useGameDetailQuery } from '@/features/catalog/hooks/use-catalog';
import { formatRupiah, parsePrice } from '@/features/catalog/utils/format-currency';
import { isApiError } from '@/lib/axios';
import type { Product } from '@/types';

type SortOption = 'default' | 'price_asc' | 'price_desc';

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
  const {
    data: game,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useGameDetailQuery(slug);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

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
      setCheckoutNotice(null);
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

  const filteredAndSortedProducts = useMemo(() => {
    const normalizedQuery = searchTerm.trim().toLowerCase();
    const matched = normalizedQuery
      ? products.filter((product) =>
          product.name.toLowerCase().includes(normalizedQuery)
        )
      : products;

    if (sortOption === 'default') {
      return matched;
    }

    const validPriceProducts: Product[] = [];
    const invalidPriceProducts: Product[] = [];

    for (const product of matched) {
      if (parsePrice(product.price) !== null) {
        validPriceProducts.push(product);
      } else {
        invalidPriceProducts.push(product);
      }
    }

    const sortedValid = [...validPriceProducts].sort((a, b) => {
      const priceA = parsePrice(a.price) ?? 0;
      const priceB = parsePrice(b.price) ?? 0;
      return sortOption === 'price_asc' ? priceA - priceB : priceB - priceA;
    });

    return [...sortedValid, ...invalidPriceProducts];
  }, [products, searchTerm, sortOption]);

  const isNotFound =
    slug.length === 0 ||
    (isError && isApiError(error) && error.status === 404);

  const handleSelectProduct = (product: Product) => {
    if (parsePrice(product.price) === null) {
      return;
    }

    setSelectedProductId(product.id);
    setCheckoutNotice(null);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSortOption('default');
  };

  const handleContinue = () => {
    if (!selectedProduct || parsePrice(selectedProduct.price) === null) {
      return;
    }

    setCheckoutNotice(
      `Produk "${selectedProduct.name}" (${formatRupiah(
        selectedProduct.price
      )}) telah dipilih. Pengisian ID akun game dan checkout akan tersedia pada tahap berikutnya.`
    );
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 sm:text-sm">
          <li>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[#0B1736] hover:text-orange-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Katalog Game</span>
            </Link>
          </li>
          {game && (
            <>
              <li aria-hidden="true" className="text-slate-400">
                /
              </li>
              <li aria-current="page" className="font-semibold text-slate-700">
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
        <div className="space-y-8">
          {/* Game Header */}
          <section className="rounded-2xl border border-slate-200 bg-[#0B1736] p-5 text-white shadow-xs sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative aspect-16/10 w-full overflow-hidden rounded-xl border border-white/10 bg-[#162958] sm:w-52 sm:shrink-0">
                <GameThumbnail
                  name={game.name}
                  thumbnail={game.thumbnail}
                  sizes="(max-width: 640px) 100vw, 208px"
                />
              </div>

              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-400">
                  Top Up Resmi
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {game.name}
                </h1>
                <p className="mt-2 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-200 sm:text-sm">
                  <Info
                    className="h-4 w-4 shrink-0 text-orange-400"
                    aria-hidden="true"
                  />
                  <span>
                    {game.requires_server_id
                      ? 'Pengisian top-up membutuhkan User ID dan Server ID.'
                      : 'Pengisian top-up hanya membutuhkan User ID.'}
                  </span>
                </p>
              </div>
            </div>
          </section>

          {/* Product Selection Area */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <section
              aria-labelledby="product-catalog-heading"
              className="space-y-5 lg:col-span-2"
            >
              <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2
                    id="product-catalog-heading"
                    className="text-xl font-bold text-[#0B1736]"
                  >
                    Pilih Nominal Top Up
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {products.length > 0
                      ? `${products.length} pilihan nominal tersedia`
                      : 'Daftar nominal aktif untuk game ini'}
                  </p>
                </div>
              </div>

              {products.length > 0 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="product-search"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Cari nominal
                    </label>
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="product-search"
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Cari nominal, mis. 86 Diamonds"
                        className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                      />
                      {searchTerm && (
                        <button
                          type="button"
                          onClick={() => setSearchTerm('')}
                          aria-label="Hapus pencarian"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="product-sort"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Urutkan harga
                    </label>
                    <select
                      id="product-sort"
                      value={sortOption}
                      onChange={(e) =>
                        setSortOption(e.target.value as SortOption)
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    >
                      <option value="default">Urutan bawaan</option>
                      <option value="price_asc">Harga termurah</option>
                      <option value="price_desc">Harga termahal</option>
                    </select>
                  </div>
                </div>
              )}

              {products.length === 0 ? (
                <EmptyProductsState />
              ) : filteredAndSortedProducts.length === 0 ? (
                <EmptyProductSearchState onReset={handleResetFilters} />
              ) : (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {filteredAndSortedProducts.map((product) => (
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
              <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                    <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#0B1736]">
                      Ringkasan Pilihan
                    </h2>
                    <p className="text-xs text-slate-500">{game.name}</p>
                  </div>
                </div>

                {selectedProduct ? (
                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/80">
                      <p className="text-xs font-medium text-slate-500">
                        Nominal dipilih
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-[#0B1736]">
                        {selectedProduct.name}
                      </p>
                      <div className="mt-3 flex items-baseline justify-between border-t border-slate-200 pt-2.5">
                        <span className="text-xs text-slate-500">Harga</span>
                        <span className="text-base font-extrabold text-orange-600">
                          {formatRupiah(selectedProduct.price)}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center text-sm text-slate-500">
                    Pilih salah satu nominal di samping untuk melihat ringkasan.
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleContinue}
                  disabled={!selectedProduct}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 cursor-pointer"
                >
                  <span>Lanjutkan</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                {checkoutNotice && (
                  <div
                    role="status"
                    className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 p-3.5 text-xs leading-relaxed text-[#0B1736]"
                  >
                    {checkoutNotice}
                  </div>
                )}
              </div>
            </aside>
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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <GameDetailContent key={slug} slug={slug} />
    </div>
  );
}
