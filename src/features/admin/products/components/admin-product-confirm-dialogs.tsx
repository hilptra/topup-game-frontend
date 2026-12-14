'use client';

import { Dialog } from '@base-ui/react/dialog';
import {
  AlertTriangle,
  Loader2,
  Power,
  PowerOff,
  Trash2,
  X,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { AdminProduct } from '@/types';

interface ProductStatusDialogProps {
  target: { product: AdminProduct; nextActive: boolean } | null;
  isPending: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onConfirm: (product: AdminProduct, nextActive: boolean) => void;
}

export function ProductStatusDialog({
  target,
  isPending,
  errorMessage,
  onClose,
  onConfirm,
}: ProductStatusDialogProps) {
  const isActivating = target?.nextActive ?? false;

  return (
    <Dialog.Root
      open={target !== null}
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
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                    isActivating
                      ? 'border-cyan-500/30 bg-cyan-500/15 text-cyan-300'
                      : 'border-amber-500/30 bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {isActivating ? (
                    <Power className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <PowerOff className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <Dialog.Title className="text-base font-bold text-foreground">
                    {isActivating ? 'Aktifkan Produk' : 'Nonaktifkan Produk'}
                  </Dialog.Title>
                  <Dialog.Description className="text-xs text-muted-foreground">
                    Konfirmasi perubahan status produk
                  </Dialog.Description>
                </div>
              </div>
              <Dialog.Close
                disabled={isPending}
                aria-label="Tutup konfirmasi status produk"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface-elevated text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            {target && (
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <p>
                  {isActivating ? (
                    <>
                      Produk{' '}
                      <span className="font-semibold text-white">
                        {target.product.name}
                      </span>{' '}
                      akan ditampilkan kembali di katalog publik dan dapat
                      dipesan pelanggan.
                    </>
                  ) : (
                    <>
                      Produk{' '}
                      <span className="font-semibold text-white">
                        {target.product.name}
                      </span>{' '}
                      akan disembunyikan dari katalog publik dan checkout baru.
                      Order historis tetap aman.
                    </>
                  )}
                </p>

                {errorMessage && (
                  <Alert variant="error" title="Gagal mengubah status produk">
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
                    variant={isActivating ? 'cyan' : 'secondary'}
                    disabled={isPending}
                    aria-busy={isPending}
                    onClick={() =>
                      onConfirm(target.product, target.nextActive)
                    }
                  >
                    {isPending && (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {isPending
                        ? 'Memproses...'
                        : isActivating
                          ? 'Ya, Aktifkan'
                          : 'Ya, Nonaktifkan'}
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

interface DeleteProductDialogProps {
  product: AdminProduct | null;
  isPending: boolean;
  errorMessage: string | null;
  isConflictError?: boolean;
  onClose: () => void;
  onConfirm: (product: AdminProduct) => void;
}

export function DeleteProductDialog({
  product,
  isPending,
  errorMessage,
  isConflictError = false,
  onClose,
  onConfirm,
}: DeleteProductDialogProps) {
  return (
    <Dialog.Root
      open={product !== null}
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
                    Hapus Produk Permanen
                  </Dialog.Title>
                  <Dialog.Description className="text-xs text-muted-foreground">
                    Tindakan ini tidak dapat dibatalkan
                  </Dialog.Description>
                </div>
              </div>
              <Dialog.Close
                disabled={isPending}
                aria-label="Tutup konfirmasi hapus produk"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface-elevated text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            {product && (
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <p>
                  Apakah Anda yakin ingin menghapus produk{' '}
                  <span className="font-semibold text-white">
                    {product.name}
                  </span>
                  ?
                </p>

                {errorMessage && (
                  <Alert
                    variant={isConflictError ? 'warning' : 'error'}
                    title={
                      isConflictError
                        ? 'Penghapusan Ditolak Server'
                        : 'Gagal menghapus produk'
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
                      onClick={() => onConfirm(product)}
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
