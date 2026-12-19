'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AlertTriangle, Loader2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCancelOrderMutation } from '@/features/orders/hooks/use-orders';
import { createSubmissionLock } from '@/features/orders/utils/order-expiration';
import { getApiErrorMessage } from '@/lib/axios';
import type { Order } from '@/types';

interface CancelOrderButtonProps {
  orderId: number;
  orderNumber: string;
  disabled?: boolean;
  size?: 'sm' | 'default' | 'lg';
  className?: string;
  onSuccess?: (updatedOrder: Order, message: string) => void;
  onError?: (message: string) => void;
}

export function CancelOrderButton({
  orderId,
  orderNumber,
  disabled = false,
  size = 'lg',
  className,
  onSuccess,
  onError,
}: CancelOrderButtonProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const cancelMutation = useCancelOrderMutation();
  const submitLockRef = useRef(createSubmissionLock());
  const titleId = useId();
  const descId = useId();

  const isSubmitting = cancelMutation.isPending;

  useEffect(() => {
    if (!isDialogOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !cancelMutation.isPending) {
        setIsDialogOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDialogOpen, cancelMutation.isPending]);

  const handleConfirmCancel = async () => {
    if (disabled || cancelMutation.isPending || !submitLockRef.current.tryAcquire()) {
      return;
    }

    try {
      const response = await cancelMutation.mutateAsync(orderId);
      setIsDialogOpen(false);
      onSuccess?.(
        response.data,
        response.message ?? 'Pesanan berhasil dibatalkan.'
      );
    } catch (err: unknown) {
      setIsDialogOpen(false);
      onError?.(
        getApiErrorMessage(
          err,
          'Pesanan tidak dapat dibatalkan saat ini. Silakan periksa status terbaru.'
        )
      );
    } finally {
      submitLockRef.current.release();
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size={size}
        disabled={disabled || isSubmitting}
        aria-busy={isSubmitting}
        onClick={() => setIsDialogOpen(true)}
        className={`border-rose-500/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20 hover:text-rose-100 ${className ?? ''}`}
      >
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <XCircle className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{isSubmitting ? 'Membatalkan...' : 'Batalkan Pesanan'}</span>
      </Button>

      {isDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          onClick={() => {
            if (!cancelMutation.isPending) {
              setIsDialogOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-border-strong bg-surface p-5 shadow-elevated sm:p-6"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="text-base font-bold text-foreground sm:text-lg"
                >
                  Konfirmasi Pembatalan Pesanan
                </h2>
                <p
                  id={descId}
                  className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm"
                >
                  Apakah Anda yakin ingin membatalkan pesanan{' '}
                  <span className="break-all font-mono font-semibold text-foreground">
                    {orderNumber}
                  </span>
                  ? Tindakan ini tidak dapat dibatalkan setelah diproses oleh server.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                size="default"
                disabled={cancelMutation.isPending}
                onClick={() => setIsDialogOpen(false)}
                className="w-full sm:w-auto"
              >
                Kembali
              </Button>
              <Button
                type="button"
                size="default"
                disabled={cancelMutation.isPending}
                aria-busy={cancelMutation.isPending}
                onClick={() => {
                  void handleConfirmCancel();
                }}
                className="w-full bg-rose-600 text-white hover:bg-rose-500 sm:w-auto"
              >
                {cancelMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {cancelMutation.isPending
                    ? 'Memproses Pembatalan...'
                    : 'Ya, Batalkan Pesanan'}
                </span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
