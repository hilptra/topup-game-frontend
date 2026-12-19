'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  AlertCircle,
  Gamepad2,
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
  DeactivateGameDialog,
  DeleteGameDialog,
} from '@/features/admin/games/components/admin-game-confirm-dialogs';
const AdminGameFormModal = dynamic(
  () =>
    import('@/features/admin/games/components/admin-game-form-modal').then(
      (mod) => mod.AdminGameFormModal
    ),
  { ssr: false }
);
import {
  AdminGamesFilters,
  type AdminGameStatusFilter,
} from '@/features/admin/games/components/admin-games-filters';
import { AdminGamesTable } from '@/features/admin/games/components/admin-games-table';
import {
  useAdminGamesQuery,
  useDeleteAdminGameMutation,
  useUpdateAdminGameStatusMutation,
} from '@/features/admin/games/hooks/use-admin-games';
import { useDebouncedValue } from '@/features/catalog/hooks/use-catalog';
import { getApiErrorMessage, isApiError } from '@/lib/axios';
import type { AdminGame, AdminGamesQueryParams } from '@/types';

const PER_PAGE = 15;

export default function AdminGamesPage() {
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] =
    useState<AdminGameStatusFilter>('all');
  const [platformFilter, setPlatformFilter] = useState('');
  const [genreFilter, setGenreFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingGameId, setEditingGameId] = useState<number | null>(null);

  const [deactivateTarget, setDeactivateTarget] = useState<AdminGame | null>(
    null
  );
  const [statusError, setStatusError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<AdminGame | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleteConflict, setIsDeleteConflict] = useState(false);

  const [notice, setNotice] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const effectiveSearch =
    searchInput.trim() === '' ? '' : debouncedSearch.trim();

  const queryParams = useMemo<AdminGamesQueryParams>(
    () => ({
      q: effectiveSearch || undefined,
      is_active:
        statusFilter === 'all'
          ? undefined
          : statusFilter === 'active',
      platform: platformFilter || undefined,
      genre: genreFilter || undefined,
      tag: tagFilter || undefined,
      page,
      per_page: PER_PAGE,
    }),
    [
      effectiveSearch,
      statusFilter,
      platformFilter,
      genreFilter,
      tagFilter,
      page,
    ]
  );

  const gamesQuery = useAdminGamesQuery(queryParams);
  const statusMutation = useUpdateAdminGameStatusMutation();
  const deleteMutation = useDeleteAdminGameMutation();

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      statusFilter !== 'all' ||
      platformFilter ||
      genreFilter ||
      tagFilter
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setStatusFilter('all');
    setPlatformFilter('');
    setGenreFilter('');
    setTagFilter('');
    setPage(1);
  };

  const handleOpenCreate = () => {
    setEditingGameId(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (game: AdminGame) => {
    setEditingGameId(game.id);
    setFormOpen(true);
  };

  const handleRequestStatusChange = async (
    game: AdminGame,
    nextActive: boolean
  ) => {
    setNotice(null);
    setStatusError(null);

    if (!nextActive) {
      setDeactivateTarget(game);
      return;
    }

    try {
      const result = await statusMutation.mutateAsync({
        id: game.id,
        isActive: true,
      });
      setNotice({
        variant: 'success',
        message:
          result.message ?? `Game "${result.data.name}" berhasil diaktifkan.`,
      });
    } catch (error) {
      setNotice({
        variant: 'error',
        message: getApiErrorMessage(error, 'Gagal mengaktifkan game.'),
      });
    }
  };

  const handleConfirmDeactivate = async (game: AdminGame) => {
    setStatusError(null);

    try {
      const result = await statusMutation.mutateAsync({
        id: game.id,
        isActive: false,
      });
      setDeactivateTarget(null);
      setNotice({
        variant: 'success',
        message:
          result.message ?? `Game "${result.data.name}" berhasil dinonaktifkan.`,
      });
    } catch (error) {
      setStatusError(
        getApiErrorMessage(error, 'Gagal menonaktifkan game.')
      );
    }
  };

  const handleRequestDelete = (game: AdminGame) => {
    setDeleteError(null);
    setIsDeleteConflict(false);
    setDeleteTarget(game);
  };

  const handleConfirmDelete = async (game: AdminGame) => {
    setDeleteError(null);
    setIsDeleteConflict(false);

    try {
      const result = await deleteMutation.mutateAsync(game.id);
      setDeleteTarget(null);
      setNotice({
        variant: 'success',
        message: result.message ?? `Game "${game.name}" berhasil dihapus.`,
      });
    } catch (error) {
      if (isApiError(error) && error.status === 409) {
        setIsDeleteConflict(true);
        setDeleteError(
          error.message ||
            'Game masih memiliki produk. Nonaktifkan game sebagai gantinya.'
        );
        return;
      }

      setDeleteError(getApiErrorMessage(error, 'Gagal menghapus game.'));
    }
  };

  const games = gamesQuery.data?.data ?? [];
  const meta = gamesQuery.data?.meta;
  const filtersMeta = meta?.filters;

  const isMutating = statusMutation.isPending || deleteMutation.isPending;
  const mutatingGameId =
    statusMutation.variables?.id ??
    (typeof deleteMutation.variables === 'number'
      ? deleteMutation.variables
      : null);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog Management"
        title="Manajemen Game"
        description="Kelola daftar game, slug, thumbnail, kebutuhan Server ID, relasi taxonomy, serta status aktivasi katalog."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void gamesQuery.refetch();
              }}
              disabled={gamesQuery.isFetching}
              aria-busy={gamesQuery.isFetching}
            >
              <RefreshCw
                className={`h-4 w-4 ${gamesQuery.isFetching ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </Button>
            <Button type="button" onClick={handleOpenCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Game</span>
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

      <AdminGamesFilters
        search={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value);
          setPage(1);
        }}
        status={statusFilter}
        onStatusChange={(value) => {
          setStatusFilter(value);
          setPage(1);
        }}
        platform={platformFilter}
        onPlatformChange={(value) => {
          setPlatformFilter(value);
          setPage(1);
        }}
        genre={genreFilter}
        onGenreChange={(value) => {
          setGenreFilter(value);
          setPage(1);
        }}
        tag={tagFilter}
        onTagChange={(value) => {
          setTagFilter(value);
          setPage(1);
        }}
        filtersMeta={filtersMeta}
        hasActiveFilters={hasActiveFilters}
        onReset={handleResetFilters}
        disabled={gamesQuery.isLoading}
      />

      {gamesQuery.isLoading ? (
        <div className="space-y-3 rounded-2xl border border-border bg-surface/90 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : gamesQuery.isError ? (
        <StatePanel
          tone="error"
          role="alert"
          icon={<AlertCircle className="h-6 w-6" aria-hidden="true" />}
          title="Gagal Memuat Daftar Game"
          description={getApiErrorMessage(
            gamesQuery.error,
            'Terjadi kesalahan saat mengambil daftar game.'
          )}
          action={
            <Button
              type="button"
              onClick={() => {
                void gamesQuery.refetch();
              }}
            >
              Coba Lagi
            </Button>
          }
        />
      ) : games.length === 0 ? (
        hasActiveFilters ? (
          <StatePanel
            icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
            title="Tidak Ada Game yang Cocok"
            description="Coba ubah kata kunci pencarian atau reset filter yang sedang aktif."
            action={
              <Button type="button" variant="outline" onClick={handleResetFilters}>
                Reset Filter
              </Button>
            }
          />
        ) : (
          <StatePanel
            icon={<Gamepad2 className="h-6 w-6" aria-hidden="true" />}
            title="Belum Ada Game"
            description="Tambahkan game pertama untuk mulai mengelola katalog top-up."
            action={
              <Button type="button" onClick={handleOpenCreate}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah Game</span>
              </Button>
            }
          />
        )
      ) : (
        <AdminGamesTable
          games={games}
          meta={meta}
          isMutating={isMutating}
          mutatingGameId={mutatingGameId}
          onEdit={handleOpenEdit}
          onRequestStatusChange={(game, nextActive) => {
            void handleRequestStatusChange(game, nextActive);
          }}
          onRequestDelete={handleRequestDelete}
          onPageChange={(nextPage) => setPage(nextPage)}
        />
      )}

      <AdminGameFormModal
        open={formOpen}
        editingGameId={editingGameId}
        filtersMeta={filtersMeta}
        onOpenChange={(nextOpen) => {
          setFormOpen(nextOpen);
          if (!nextOpen) {
            setEditingGameId(null);
          }
        }}
        onSuccess={(message) => {
          setNotice({ variant: 'success', message });
        }}
      />

      <DeactivateGameDialog
        game={deactivateTarget}
        isPending={statusMutation.isPending}
        errorMessage={statusError}
        onClose={() => {
          setDeactivateTarget(null);
          setStatusError(null);
        }}
        onConfirm={(game) => {
          void handleConfirmDeactivate(game);
        }}
      />

      <DeleteGameDialog
        game={deleteTarget}
        isPending={deleteMutation.isPending}
        errorMessage={deleteError}
        isConflictError={isDeleteConflict}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError(null);
          setIsDeleteConflict(false);
        }}
        onConfirm={(game) => {
          void handleConfirmDelete(game);
        }}
      />
    </div>
  );
}
