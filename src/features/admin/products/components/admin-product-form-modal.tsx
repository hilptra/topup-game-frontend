'use client';

import { useEffect, useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, RefreshCw, X } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectField, type SelectOption } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useAdminProductDetailQuery,
  useCreateAdminProductMutation,
  useUpdateAdminProductMutation,
} from '@/features/admin/products/hooks/use-admin-products';
import {
  adminProductFormSchema,
  buildCreateAdminProductPayload,
  buildUpdateAdminProductPayload,
  type AdminProductFormValues,
} from '@/features/admin/products/schemas/admin-product.schema';
import {
  isProductType,
  PRODUCT_TYPE_OPTIONS,
} from '@/features/catalog/utils/catalog-filters';
import { getApiErrorMessage, isApiError } from '@/lib/axios';
import type { AdminProduct, AdminProductFilters } from '@/types';

interface AdminProductFormModalProps {
  open: boolean;
  editingProductId: number | null;
  filtersMeta?: AdminProductFilters;
  onOpenChange: (open: boolean) => void;
  onSuccess: (message: string, product: AdminProduct) => void;
}

const DEFAULT_VALUES: AdminProductFormValues = {
  game_id: 0,
  name: '',
  price: '',
  base_price: '',
  product_type: 'currency',
  sort_order: 0,
  is_active: true,
};

const FORM_FIELDS = new Set<keyof AdminProductFormValues>([
  'game_id',
  'name',
  'price',
  'base_price',
  'product_type',
  'sort_order',
  'is_active',
]);

export function AdminProductFormModal({
  open,
  editingProductId,
  filtersMeta,
  onOpenChange,
  onSuccess,
}: AdminProductFormModalProps) {
  const isEditMode = editingProductId !== null;
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isConflictError, setIsConflictError] = useState(false);

  const detailQuery = useAdminProductDetailQuery(
    editingProductId,
    open && isEditMode
  );
  const createMutation = useCreateAdminProductMutation();
  const updateMutation = useUpdateAdminProductMutation();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<AdminProductFormValues>({
    resolver: zodResolver(adminProductFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const watchedGameId = useWatch({ control, name: 'game_id' });
  const watchedProductType = useWatch({ control, name: 'product_type' });

  useEffect(() => {
    if (!open) {
      return;
    }

    if (!isEditMode) {
      reset(DEFAULT_VALUES);
      return;
    }

    if (detailQuery.data) {
      reset({
        game_id: detailQuery.data.game_id,
        name: detailQuery.data.name,
        price: detailQuery.data.price,
        base_price: detailQuery.data.base_price ?? '',
        product_type: detailQuery.data.product_type,
        sort_order: detailQuery.data.sort_order,
        is_active: detailQuery.data.is_active,
      });
    }
  }, [open, isEditMode, detailQuery.data, reset]);

  const gameOptions: SelectOption[] = [
    { value: '', label: 'Pilih Game...' },
    ...(filtersMeta?.games ?? []).map((game) => ({
      value: String(game.id),
      label: game.is_active ? game.name : `${game.name} (Nonaktif)`,
    })),
  ];

  const productTypeOptions: SelectOption[] = (
    filtersMeta?.product_types ?? PRODUCT_TYPE_OPTIONS
  ).map((item) => ({
    value: item.value,
    label: item.label,
  }));

  const handleBackendError = (error: unknown) => {
    if (isApiError(error) && error.status === 409) {
      setIsConflictError(true);
      setSubmitError(
        error.message ||
          'Perubahan ditolak karena produk sudah memiliki riwayat pesanan.'
      );
      return;
    }

    setIsConflictError(false);

    if (isApiError(error) && error.status === 422 && error.errors) {
      for (const [key, messages] of Object.entries(error.errors)) {
        const baseKey = key.split('.')[0] as keyof AdminProductFormValues;
        if (FORM_FIELDS.has(baseKey) && Array.isArray(messages) && messages[0]) {
          setError(baseKey, { type: 'server', message: messages[0] });
        }
      }
    }

    setSubmitError(
      getApiErrorMessage(
        error,
        'Gagal menyimpan data produk. Silakan periksa input Anda.'
      )
    );
  };

  const onSubmit = async (values: AdminProductFormValues) => {
    setSubmitError(null);
    setIsConflictError(false);

    try {
      if (isEditMode) {
        const detail = detailQuery.data;
        if (!detail) {
          return;
        }

        const payload = buildUpdateAdminProductPayload(values, detail);
        if (Object.keys(payload).length === 0) {
          onOpenChange(false);
          return;
        }

        const result = await updateMutation.mutateAsync({
          id: detail.id,
          payload,
        });
        onSuccess(
          result.message ?? `Produk "${result.data.name}" berhasil diperbarui.`,
          result.data
        );
        onOpenChange(false);
        return;
      }

      const payload = buildCreateAdminProductPayload(values);
      const result = await createMutation.mutateAsync(payload);
      onSuccess(
        result.message ?? `Produk "${result.data.name}" berhasil dibuat.`,
        result.data
      );
      onOpenChange(false);
    } catch (error) {
      handleBackendError(error);
    }
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSubmitting) {
          setSubmitError(null);
          setIsConflictError(false);
          onOpenChange(nextOpen);
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
          <Dialog.Popup className="w-full max-w-2xl rounded-2xl border border-border-strong bg-surface p-5 shadow-elevated outline-none sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <Dialog.Title className="text-lg font-bold text-foreground">
                  {isEditMode ? 'Edit Produk' : 'Tambah Produk Baru'}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                  {isEditMode
                    ? 'Perbarui nominal, harga, urutan, atau status produk. Transaksi historis tetap menggunakan snapshot sebelumnya.'
                    : 'Tambahkan item produk top-up baru ke salah satu game pada katalog.'}
                </Dialog.Description>
              </div>
              <Dialog.Close
                disabled={isSubmitting}
                aria-label="Tutup dialog"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface-elevated text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            {isEditMode && detailQuery.isLoading ? (
              <div className="space-y-4 py-6">
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : isEditMode && detailQuery.isError ? (
              <div className="space-y-4 py-6">
                <Alert variant="error" title="Gagal memuat detail produk">
                  {getApiErrorMessage(
                    detailQuery.error,
                    'Tidak dapat mengambil detail produk dari server.'
                  )}
                </Alert>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      void detailQuery.refetch();
                    }}
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>Coba Lagi</span>
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="mt-5 space-y-5"
                noValidate
              >
                {submitError && (
                  <Alert
                    variant={isConflictError ? 'warning' : 'error'}
                    title={
                      isConflictError
                        ? 'Perubahan Ditolak Server'
                        : 'Gagal menyimpan produk'
                    }
                  >
                    {submitError}
                  </Alert>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <span
                      id="product-form-game-label"
                      className="block text-xs font-medium text-foreground"
                    >
                      Game <span className="text-rose-400">*</span>
                    </span>
                    <SelectField
                      id="product-form-game"
                      labelId="product-form-game-label"
                      value={watchedGameId > 0 ? String(watchedGameId) : ''}
                      onValueChange={(value) => {
                        const parsed = Number(value);
                        setValue(
                          'game_id',
                          Number.isInteger(parsed) && parsed > 0 ? parsed : 0,
                          { shouldDirty: true, shouldValidate: true }
                        );
                      }}
                      options={gameOptions}
                      disabled={isSubmitting}
                    />
                    {errors.game_id && (
                      <p className="text-xs text-rose-400">
                        {errors.game_id.message}
                      </p>
                    )}
                    {isEditMode &&
                      detailQuery.data &&
                      detailQuery.data.orders_count > 0 && (
                        <p className="text-[11px] text-amber-300/90">
                          Produk memiliki {detailQuery.data.orders_count} order;
                          game tidak dapat dipindahkan.
                        </p>
                      )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="product-form-name"
                      className="block text-xs font-medium text-foreground"
                    >
                      Nama Produk <span className="text-rose-400">*</span>
                    </label>
                    <Input
                      id="product-form-name"
                      {...register('name')}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.name)}
                      placeholder="Contoh: 86 Diamonds"
                    />
                    {errors.name && (
                      <p className="text-xs text-rose-400">
                        {errors.name.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="product-form-price"
                      className="block text-xs font-medium text-foreground"
                    >
                      Harga Jual (IDR) <span className="text-rose-400">*</span>
                    </label>
                    <Input
                      id="product-form-price"
                      type="text"
                      inputMode="decimal"
                      {...register('price')}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.price)}
                      placeholder="20000"
                    />
                    {errors.price && (
                      <p className="text-xs text-rose-400">
                        {errors.price.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="product-form-base-price"
                      className="block text-xs font-medium text-foreground"
                    >
                      Harga Modal (IDR){' '}
                      <span className="font-normal text-muted-foreground">
                        (opsional, internal)
                      </span>
                    </label>
                    <Input
                      id="product-form-base-price"
                      type="text"
                      inputMode="decimal"
                      {...register('base_price')}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.base_price)}
                      placeholder="17000"
                    />
                    {errors.base_price && (
                      <p className="text-xs text-rose-400">
                        {errors.base_price.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <span
                      id="product-form-type-label"
                      className="block text-xs font-medium text-foreground"
                    >
                      Tipe Produk
                    </span>
                    <SelectField
                      id="product-form-type"
                      labelId="product-form-type-label"
                      value={watchedProductType}
                      onValueChange={(value) => {
                        if (isProductType(value)) {
                          setValue('product_type', value, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                        }
                      }}
                      options={productTypeOptions}
                      disabled={isSubmitting}
                    />
                    {errors.product_type && (
                      <p className="text-xs text-rose-400">
                        {errors.product_type.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="product-form-sort-order"
                      className="block text-xs font-medium text-foreground"
                    >
                      Urutan Tampil (Sort Order)
                    </label>
                    <Input
                      id="product-form-sort-order"
                      type="number"
                      min={0}
                      step={1}
                      {...register('sort_order', { valueAsNumber: true })}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.sort_order)}
                    />
                    {errors.sort_order && (
                      <p className="text-xs text-rose-400">
                        {errors.sort_order.message}
                      </p>
                    )}
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background/60 p-3">
                  <input
                    type="checkbox"
                    {...register('is_active')}
                    disabled={isSubmitting}
                    className="mt-0.5 h-4 w-4 accent-indigo-500"
                  />
                  <div>
                    <span className="block text-sm font-medium text-foreground">
                      Status Aktif
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Produk aktif tampil di halaman game dan dapat dipesan
                      pelanggan.
                    </span>
                  </div>
                </label>

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                    disabled={isSubmitting}
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                  >
                    {isSubmitting && (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {isSubmitting
                        ? 'Menyimpan...'
                        : isEditMode
                          ? 'Simpan Perubahan'
                          : 'Tambah Produk'}
                    </span>
                  </Button>
                </div>
              </form>
            )}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
