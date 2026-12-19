'use client';

import { useEffect, useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, RefreshCw, X } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useAdminGameDetailQuery,
  useCreateAdminGameMutation,
  useUpdateAdminGameMutation,
} from '@/features/admin/games/hooks/use-admin-games';
import {
  adminGameFormSchema,
  buildCreateAdminGamePayload,
  buildUpdateAdminGamePayload,
  type AdminGameFormValues,
} from '@/features/admin/games/schemas/admin-game.schema';
import { GameThumbnail } from '@/features/catalog/components/game-thumbnail';
import { getApiErrorMessage, isApiError } from '@/lib/axios';
import type {
  AdminGame,
  AdminGamesFiltersMeta,
  AdminGameTaxonomyOption,
} from '@/types';

interface AdminGameFormModalProps {
  open: boolean;
  editingGameId: number | null;
  filtersMeta?: AdminGamesFiltersMeta;
  onOpenChange: (open: boolean) => void;
  onSuccess: (message: string, game: AdminGame) => void;
}

const DEFAULT_VALUES: AdminGameFormValues = {
  name: '',
  slug: '',
  thumbnail: '',
  requires_server_id: false,
  is_active: true,
  platform_ids: [],
  genre_ids: [],
  tag_ids: [],
};

type TaxonomyFieldName = 'platform_ids' | 'genre_ids' | 'tag_ids';

const FORM_FIELDS = new Set<keyof AdminGameFormValues>([
  'name',
  'slug',
  'thumbnail',
  'requires_server_id',
  'is_active',
  'platform_ids',
  'genre_ids',
  'tag_ids',
]);

export function AdminGameFormModal({
  open,
  editingGameId,
  filtersMeta,
  onOpenChange,
  onSuccess,
}: AdminGameFormModalProps) {
  const isEditMode = editingGameId !== null;
  const [submitError, setSubmitError] = useState<string | null>(null);

  const detailQuery = useAdminGameDetailQuery(editingGameId, open && isEditMode);
  const createMutation = useCreateAdminGameMutation();
  const updateMutation = useUpdateAdminGameMutation();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<AdminGameFormValues>({
    resolver: zodResolver(adminGameFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const watchedName = useWatch({ control, name: 'name' });
  const watchedThumbnail = useWatch({ control, name: 'thumbnail' });
  const watchedPlatformIds = useWatch({ control, name: 'platform_ids' });
  const watchedGenreIds = useWatch({ control, name: 'genre_ids' });
  const watchedTagIds = useWatch({ control, name: 'tag_ids' });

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
        name: detailQuery.data.name,
        slug: detailQuery.data.slug,
        thumbnail: detailQuery.data.thumbnail ?? '',
        requires_server_id: detailQuery.data.requires_server_id,
        is_active: detailQuery.data.is_active,
        platform_ids: detailQuery.data.platform_ids ?? [],
        genre_ids: detailQuery.data.genre_ids ?? [],
        tag_ids: detailQuery.data.tag_ids ?? [],
      });
    }
  }, [open, isEditMode, detailQuery.data, reset]);

  const toggleTaxonomyId = (field: TaxonomyFieldName, id: number) => {
    const currentMap: Record<TaxonomyFieldName, number[]> = {
      platform_ids: watchedPlatformIds,
      genre_ids: watchedGenreIds,
      tag_ids: watchedTagIds,
    };
    const current = currentMap[field] ?? [];
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];

    setValue(field, next, { shouldDirty: true, shouldValidate: true });
  };

  const applyBackendValidationErrors = (error: unknown) => {
    if (isApiError(error) && error.status === 422 && error.errors) {
      for (const [key, messages] of Object.entries(error.errors)) {
        const baseKey = key.split('.')[0] as keyof AdminGameFormValues;
        if (FORM_FIELDS.has(baseKey) && Array.isArray(messages) && messages[0]) {
          setError(baseKey, { type: 'server', message: messages[0] });
        }
      }
    }

    setSubmitError(
      getApiErrorMessage(error, 'Gagal menyimpan data game. Silakan periksa input Anda.')
    );
  };

  const onSubmit = async (values: AdminGameFormValues) => {
    setSubmitError(null);

    try {
      if (isEditMode) {
        const detail = detailQuery.data;
        if (!detail) {
          return;
        }

        const payload = buildUpdateAdminGamePayload(values, detail);
        if (Object.keys(payload).length === 0) {
          onOpenChange(false);
          return;
        }

        const result = await updateMutation.mutateAsync({
          id: detail.id,
          payload,
        });
        onSuccess(
          result.message ?? `Game "${result.data.name}" berhasil diperbarui.`,
          result.data
        );
        onOpenChange(false);
        return;
      }

      const payload = buildCreateAdminGamePayload(values);
      const result = await createMutation.mutateAsync(payload);
      onSuccess(
        result.message ?? `Game "${result.data.name}" berhasil dibuat.`,
        result.data
      );
      onOpenChange(false);
    } catch (error) {
      applyBackendValidationErrors(error);
    }
  };

  const renderTaxonomyGroup = (
    title: string,
    field: TaxonomyFieldName,
    options: AdminGameTaxonomyOption[],
    selectedIds: number[]
  ) => (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{title}</p>
      {options.length === 0 ? (
        <p className="text-xs text-slate-500">Belum ada opsi aktif.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {options.map((option) => {
            const checked = selectedIds.includes(option.id);
            return (
              <label
                key={option.id}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  checked
                    ? 'border-indigo-400/70 bg-indigo-500/20 text-white'
                    : 'border-border bg-background/70 text-slate-300 hover:border-indigo-400/40'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={isSubmitting}
                  onChange={() => toggleTaxonomyId(field, option.id)}
                  className="h-3.5 w-3.5 accent-indigo-500"
                />
                <span>{option.name}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSubmitting) {
          setSubmitError(null);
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
                  {isEditMode ? 'Edit Game' : 'Tambah Game Baru'}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                  {isEditMode
                    ? 'Perbarui informasi game dan relasi katalog tanpa memengaruhi transaksi historis.'
                    : 'Tambahkan game baru ke katalog. Slug akan dibuat otomatis jika dikosongkan.'}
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
                <Alert variant="error" title="Gagal memuat detail game">
                  {getApiErrorMessage(
                    detailQuery.error,
                    'Tidak dapat mengambil detail game dari server.'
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
                  <Alert variant="error" title="Gagal menyimpan game">
                    {submitError}
                  </Alert>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="game-form-name"
                      className="block text-xs font-medium text-foreground"
                    >
                      Nama Game <span className="text-rose-400">*</span>
                    </label>
                    <Input
                      id="game-form-name"
                      {...register('name')}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.name)}
                      placeholder="Contoh: Mobile Legends"
                    />
                    {errors.name && (
                      <p className="text-xs text-rose-400">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="game-form-slug"
                      className="block text-xs font-medium text-foreground"
                    >
                      Slug{' '}
                      <span className="font-normal text-muted-foreground">
                        (opsional saat tambah)
                      </span>
                    </label>
                    <Input
                      id="game-form-slug"
                      {...register('slug')}
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.slug)}
                      placeholder="mobile-legends"
                      className="font-mono"
                    />
                    {errors.slug && (
                      <p className="text-xs text-rose-400">
                        {errors.slug.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="game-form-thumbnail"
                    className="block text-xs font-medium text-foreground"
                  >
                    Thumbnail Path / URL
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-elevated">
                      <GameThumbnail
                        name={watchedName || 'Preview game'}
                        thumbnail={watchedThumbnail || null}
                        sizes="48px"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Input
                        id="game-form-thumbnail"
                        {...register('thumbnail')}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(errors.thumbnail)}
                        placeholder="/images/games/mobile-legends.webp"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Gunakan path lokal <code className="text-slate-300">/images/...</code> atau URL{' '}
                    <code className="text-slate-300">https://...</code>
                  </p>
                  {errors.thumbnail && (
                    <p className="text-xs text-rose-400">
                      {errors.thumbnail.message}
                    </p>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background/60 p-3">
                    <input
                      type="checkbox"
                      {...register('requires_server_id')}
                      disabled={isSubmitting}
                      className="mt-0.5 h-4 w-4 accent-indigo-500"
                    />
                    <div>
                      <span className="block text-sm font-medium text-foreground">
                        Wajib Server ID
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        Aktifkan jika akun pemain membutuhkan Zone/Server ID.
                      </span>
                    </div>
                  </label>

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
                        Game aktif akan tampil di katalog publik.
                      </span>
                    </div>
                  </label>
                </div>

                <div className="space-y-4 rounded-xl border border-border bg-background/40 p-4">
                  {renderTaxonomyGroup(
                    'Platforms',
                    'platform_ids',
                    filtersMeta?.platforms ?? [],
                    watchedPlatformIds
                  )}
                  {renderTaxonomyGroup(
                    'Genres',
                    'genre_ids',
                    filtersMeta?.genres ?? [],
                    watchedGenreIds
                  )}
                  {renderTaxonomyGroup(
                    'Tags',
                    'tag_ids',
                    filtersMeta?.tags ?? [],
                    watchedTagIds
                  )}
                </div>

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
                          : 'Tambah Game'}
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
