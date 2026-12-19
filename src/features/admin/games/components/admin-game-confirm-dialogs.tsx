'use client';

import { Dialog } from '@base-ui/react/dialog';
import { AlertTriangle, Loader2, PowerOff, Trash2, X } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { AdminGame } from '@/types';

interface DeactivateGameDialogProps {
  game: AdminGame | null;
  isPending: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onConfirm: (game: AdminGame) => void;
}

export function DeactivateGameDialog({
  game,
  isPending,
  errorMessage,
  onClose,
  onConfirm,
}: DeactivateGameDialogProps) {
  return (
    <Dialog.Root
      open={game !== null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isPending) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Popup className="w-full max-w-md rounded-2xl border border-border-strong bg-surface p-5 shadow-elevated outline-none sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-300">
                  <PowerOff className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <Dialog.Title className="text-base font-bold text-foreground">
                    Nonaktifkan Game
                  </Dialog.Title>
                  <Dialog.Description className="text-xs text-muted-foreground">
                    Konfirmasi perubahan visibilitas katalog
                  </Dialog.Description>
                </div>
              </div>
              <Dialog.Close
                disabled={isPending}
                aria-label="Tutup konfirmasi nonaktifkan game"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface-elevated text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            {game && (
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <p>
                  Game{' '}
                  <span className="font-semibold text-white">{game.name}</span>{' '}
                  akan disembunyikan dari katalog publik dan validasi akun baru.
                  Data produk serta order historis tetap aman.
                </p>

                {errorMessage && (
                  <Alert variant="error" title="Gagal menonaktifkan game">
                    {errorMessage}
                  </Alert>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    disabled={isPending}
                  >
                    Batal
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={isPending}
                    aria-busy={isPending}
                    onClick={() => onConfirm(game)}
                  >
                    {isPending && (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {isPending ? 'Memproses...' : 'Ya, Nonaktifkan'}
                    </span>
                  </Button>
                </div>
              </div>
            )}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface DeleteGameDialogProps {
  game: AdminGame | null;
  isPending: boolean;
  errorMessage: string | null;
  isConflictError?: boolean;
  onClose: () => void;
  onConfirm: (game: AdminGame) => void;
}

export function DeleteGameDialog({
  game,
  isPending,
  errorMessage,
  isConflictError = false,
  onClose,
  onConfirm,
}: DeleteGameDialogProps) {
  return (
    <Dialog.Root
      open={game !== null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isPending) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Popup className="w-full max-w-md rounded-2xl border border-border-strong bg-surface p-5 shadow-elevated outline-none sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/15 text-rose-300">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <Dialog.Title className="text-base font-bold text-foreground">
                    Hapus Game Permanen
                  </Dialog.Title>
                  <Dialog.Description className="text-xs text-muted-foreground">
                    Tindakan ini tidak dapat dibatalkan
                  </Dialog.Description>
                </div>
              </div>
              <Dialog.Close
                disabled={isPending}
                aria-label="Tutup konfirmasi hapus game"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface-elevated text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            {game && (
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <p>
                  Apakah Anda yakin ingin menghapus game{' '}
                  <span className="font-semibold text-white">{game.name}</span>?
                </p>

                {errorMessage && (
                  <Alert
                    variant={isConflictError ? 'warning' : 'error'}
                    title={
                      isConflictError
                        ? 'Penghapusan Ditolak Server'
                        : 'Gagal menghapus game'
                    }
                  >
                    {errorMessage}
                  </Alert>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    disabled={isPending}
                  >
                    {isConflictError ? 'Tutup' : 'Batal'}
                  </Button>
                  {!isConflictError && (
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={isPending}
                      aria-busy={isPending}
                      onClick={() => onConfirm(game)}
                    >
                      {isPending && (
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                      )}
                      {!isPending && (
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{isPending ? 'Menghapus...' : 'Ya, Hapus'}</span>
                    </Button>
                  )}
                </div>
              </div>
            )}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
