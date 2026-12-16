'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  AlertCircle,
  Package,
  Plus,
  RefreshCw,
  SearchX,
  X,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { StatePanel } from '@/components/ui/state-panel';
import {
  DeleteProductDialog,
  ProductStatusDialog,
} from '@/features/admin/products/components/admin-product-confirm-dialogs';
const AdminProductFormModal = dynamic(
  () =>
    import(
      '@/features/admin/products/components/admin-product-form-modal'
    ).then((mod) => mod.AdminProductFormModal),
  { ssr: false }
);
import {
  AdminProductsFilters,
  type AdminProductStatusFilter,
} from '@/features/admin/products/components/admin-products-filters';
import { AdminProductsTable } from '@/features/admin/products/components/admin-products-table';
import {
  useAdminProductsQuery,
  useDeleteAdminProductMutation,
  useUpdateAdminProductStatusMutation,
} from '@/features/admin/products/hooks/use-admin-products';
import { useDebouncedValue } from '@/features/catalog/hooks/use-catalog';
import { isProductType } from '@/features/catalog/utils/catalog-filters';
import { getApiErrorMessage, isApiError } from '@/lib/axios';
import type {
  AdminProduct,
  AdminProductsQueryParams,
  ProductSortOption,
} from '@/types';

const PER_PAGE = 15;

export default function AdminProductsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [gameIdFilter, setGameIdFilter] = useState('');
  const [productTypeFilter, setProductTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] =
    useState<AdminProductStatusFilter>('all');
  const [sortOption, setSortOption] = useState<ProductSortOption>('default');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);

  const [statusTarget, setStatusTarget] = useState<{
    product: AdminProduct;
    nextActive: boolean;
  } | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleteConflict, setIsDeleteConflict] = useState(false);

  const [notice, setNotice] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const effectiveSearch =
    searchInput.trim() === '' ? '' : debouncedSearch.trim();

  const queryParams = useMemo<AdminProductsQueryParams>(() => {
    const parsedGameId = Number(gameIdFilter);

    return {
      q: effectiveSearch || undefined,
      game_id:
        gameIdFilter !== '' &&
        Number.isInteger(parsedGameId) &&
        parsedGameId > 0
          ? parsedGameId
          : undefined,
      product_type: isProductType(productTypeFilter)
        ? productTypeFilter
        : undefined,
      is_active:
        statusFilter === 'all' ? undefined : statusFilter === 'active',
      sort: sortOption,
      page,
      per_page: PER_PAGE,
    };
  }, [
    effectiveSearch,
    gameIdFilter,
    productTypeFilter,
    statusFilter,
    sortOption,
    page,
  ]);

  const productsQuery = useAdminProductsQuery(queryParams);
  const statusMutation = useUpdateAdminProductStatusMutation();
  const deleteMutation = useDeleteAdminProductMutation();

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      gameIdFilter ||
      productTypeFilter ||
      statusFilter !== 'all' ||
      sortOption !== 'default'
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setGameIdFilter('');
    setProductTypeFilter('');
    setStatusFilter('all');
    setSortOption('default');
    setPage(1);
  };

  const handleOpenCreate = () => {
    setEditingProductId(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (product: AdminProduct) => {
    setEditingProductId(product.id);
    setFormOpen(true);
  };

  const handleRequestStatusChange = (
    product: AdminProduct,
    nextActive: boolean
  ) => {
    setNotice(null);
    setStatusError(null);
    setStatusTarget({ product, nextActive });
  };

  const handleConfirmStatusChange = async (
    product: AdminProduct,
    nextActive: boolean
  ) => {
    setStatusError(null);

    try {
      const result = await statusMutation.mutateAsync({
        id: product.id,
        isActive: nextActive,
      });
      setStatusTarget(null);
      setNotice({
        variant: 'success',
        message:
          result.message ??
          `Produk "${result.data.name}" berhasil ${
            nextActive ? 'diaktifkan' : 'dinonaktifkan'
          }.`,
      });
    } catch (error) {
      setStatusError(
        getApiErrorMessage(error, 'Gagal mengubah status produk.')
      );
    }
  };

  const handleRequestDelete = (product: AdminProduct) => {
    setDeleteError(null);
    setIsDeleteConflict(false);
    setDeleteTarget(product);
  };

  const handleConfirmDelete = async (product: AdminProduct) => {
    setDeleteError(null);
    setIsDeleteConflict(false);

    try {
      const result = await deleteMutation.mutateAsync(product.id);
      setDeleteTarget(null);
      setNotice({
        variant: 'success',
        message: result.message ?? `Produk "${product.name}" berhasil dihapus.`,
      });
    } catch (error) {
      if (isApiError(error) && error.status === 409) {
        setIsDeleteConflict(true);
        setDeleteError(
          error.message ||
            'Produk sudah memiliki pesanan. Nonaktifkan produk sebagai gantinya.'
        );
        return;
      }

      setDeleteError(getApiErrorMessage(error, 'Gagal menghapus produk.'));
    }
  };

  const products = productsQuery.data?.data ?? [];
  const meta = productsQuery.data?.meta;
  const filtersMeta = meta?.filters;

  const isMutating = statusMutation.isPending || deleteMutation.isPending;
  const mutatingProductId =
    statusMutation.variables?.id ??
    (typeof deleteMutation.variables === 'number'
      ? deleteMutation.variables
      : null);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog Management"
        title="Manajemen Produk"
        description="Kelola item top-up, harga jual, harga modal internal, tipe produk, urutan tampil, dan status aktivasi."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void productsQuery.refetch();
              }}
              disabled={productsQuery.isFetching}
              aria-busy={productsQuery.isFetching}
            >
              <RefreshCw
                className={`h-4 w-4 ${productsQuery.isFetching ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </Button>
            <Button type="button" onClick={handleOpenCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Produk</span>
            </Button>
          </div>
        }
      />

      {notice && (
        <Alert variant={notice.variant}>
          <div className="flex items-center justify-between gap-3">
            <span>{notice.message}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Tutup notifikasi"
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </Alert>
      )}

      <AdminProductsFilters
        search={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value);
          setPage(1);
        }}
        gameId={gameIdFilter}
        onGameIdChange={(value) => {
          setGameIdFilter(value);
          setPage(1);
        }}
        productType={productTypeFilter}
        onProductTypeChange={(value) => {
          setProductTypeFilter(value);
          setPage(1);
        }}
        status={statusFilter}
        onStatusChange={(value) => {
          setStatusFilter(value);
          setPage(1);
        }}
        sort={sortOption}
        onSortChange={(value) => {
          setSortOption(value);
          setPage(1);
        }}
        filtersMeta={filtersMeta}
        hasActiveFilters={hasActiveFilters}
        onReset={handleResetFilters}
        disabled={productsQuery.isLoading}
      />

      {productsQuery.isLoading ? (
        <div className="space-y-3 rounded-2xl border border-border bg-surface/90 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : productsQuery.isError ? (
        <StatePanel
          tone="error"
          role="alert"
          icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
          title="Gagal Memuat Daftar Produk"
          description={getApiErrorMessage(
            productsQuery.error,
            'Terjadi kesalahan saat mengambil daftar produk.'
          )}
          action={
            <Button
              type="button"
              onClick={() => {
                void productsQuery.refetch();
              }}
            >
              Coba Lagi
            </Button>
          }
        />
      ) : products.length === 0 ? (
        hasActiveFilters ? (
          <StatePanel
            icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
            title="Tidak Ada Produk yang Cocok"
            description="Coba ubah kata kunci pencarian atau reset filter yang sedang aktif."
            action={
              <Button
                type="button"
                variant="outline"
                onClick={handleResetFilters}
              >
                Reset Filter
              </Button>
            }
          />
        ) : (
          <StatePanel
            icon={<Package className="h-6 w-6" aria-hidden="true" />}
            title="Belum Ada Produk"
            description="Tambahkan produk top-up pertama untuk mulai mengelola katalog."
            action={
              <Button type="button" onClick={handleOpenCreate}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah Produk</span>
              </Button>
            }
          />
        )
      ) : (
        <AdminProductsTable
          products={products}
          meta={meta}
          isMutating={isMutating}
          mutatingProductId={mutatingProductId}
          onEdit={handleOpenEdit}
          onRequestStatusChange={handleRequestStatusChange}
          onRequestDelete={handleRequestDelete}
          onPageChange={(nextPage) => setPage(nextPage)}
        />
      )}

      <AdminProductFormModal
        open={formOpen}
        editingProductId={editingProductId}
        filtersMeta={filtersMeta}
        onOpenChange={(nextOpen) => {
          setFormOpen(nextOpen);
          if (!nextOpen) {
            setEditingProductId(null);
          }
        }}
        onSuccess={(message) => {
          setNotice({ variant: 'success', message });
        }}
      />

      <ProductStatusDialog
        target={statusTarget}
        isPending={statusMutation.isPending}
        errorMessage={statusError}
        onClose={() => {
          setStatusTarget(null);
          setStatusError(null);
        }}
        onConfirm={(product, nextActive) => {
          void handleConfirmStatusChange(product, nextActive);
        }}
      />

      <DeleteProductDialog
        product={deleteTarget}
        isPending={deleteMutation.isPending}
        errorMessage={deleteError}
        isConflictError={isDeleteConflict}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError(null);
          setIsDeleteConflict(false);
        }}
        onConfirm={(product) => {
          void handleConfirmDelete(product);
        }}
      />
    </div>
  );
}
