'use client';

import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Clock, RefreshCw } from 'lucide-react';
import {
  createOrderCountdownSyncController,
  formatOrderCountdown,
  getOrderRemainingMs,
  type OrderCountdownSyncState,
} from '@/features/orders/utils/order-expiration';

interface OrderCountdownProps {
  expiresAt: string;
  onExpire?: () => Promise<unknown> | void;
  compact?: boolean;
}

export function OrderCountdown({
  expiresAt,
  onExpire,
  compact = false,
}: OrderCountdownProps) {
  const [remainingMs, setRemainingMs] = useState<number>(() => {
    const initial = getOrderRemainingMs(expiresAt);
    return initial ?? 0;
  });
  const [syncState, setSyncState] = useState<OrderCountdownSyncState>('counting');

  const onExpireRef = useRef(onExpire);
  const controllerRef = useRef<ReturnType<typeof createOrderCountdownSyncController> | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    isMountedRef.current = true;
    const controller = createOrderCountdownSyncController({
      onStateChange: (nextState) => {
        if (isMountedRef.current) {
          setSyncState(nextState);
        }
      },
    });
    controllerRef.current = controller;

    const syncRemaining = () => {
      const next = getOrderRemainingMs(expiresAt) ?? 0;
      setRemainingMs(next);
      controller.handleTick(expiresAt, next, onExpireRef.current);
    };

    syncRemaining();

    const intervalId = window.setInterval(syncRemaining, 1000);
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncRemaining();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', syncRemaining);

    return () => {
      isMountedRef.current = false;
      controllerRef.current = null;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', syncRemaining);
    };
  }, [expiresAt]);

  const handleManualRetry = () => {
    const controller = controllerRef.current;
    if (!controller) {
      return;
    }

    void controller.retry(expiresAt, onExpireRef.current);
  };

  const isExpiredLocally = remainingMs <= 0;
  const formatted = formatOrderCountdown(remainingMs);
  const isUrgent = !isExpiredLocally && remainingMs <= 120_000;
  const isSyncing = isExpiredLocally && syncState === 'syncing';
  const isSyncError = isExpiredLocally && syncState === 'sync_error';

  if (compact) {
    return (
      <span
        role="timer"
        aria-live="off"
        className={`inline-flex flex-wrap items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium sm:text-xs ${
          isSyncError
            ? 'border-rose-500/35 bg-rose-500/10 text-rose-200'
            : isExpiredLocally
              ? 'border-amber-500/35 bg-amber-500/10 text-amber-200'
              : isUrgent
                ? 'border-rose-500/35 bg-rose-500/10 text-rose-200'
                : 'border-amber-500/25 bg-amber-500/10 text-amber-200'
        }`}
      >
        {isExpiredLocally ? (
          <>
            {isSyncing ? (
              <RefreshCw className="h-3 w-3 shrink-0 animate-spin" aria-hidden="true" />
            ) : isSyncError ? (
              <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
            ) : (
              <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span>
              {isSyncing
                ? 'Memeriksa status server...'
                : isSyncError
                  ? 'Gagal memeriksa status server'
                  : 'Waktu lokal habis — mengikuti status server'}
            </span>
            {!isSyncing && onExpire && (
              <button
                type="button"
                onClick={handleManualRetry}
                className="ml-1 rounded font-semibold underline underline-offset-2 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                {isSyncError ? 'Coba Lagi' : 'Periksa Status'}
              </button>
            )}
          </>
        ) : (
          <>
            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>
              Bayar dalam{' '}
              <strong className="font-mono font-bold tabular-nums">
                {formatted}
              </strong>
            </span>
          </>
        )}
      </span>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${
        isSyncError
          ? 'border-rose-500/35 bg-rose-500/10 text-rose-200'
          : isExpiredLocally
            ? 'border-amber-500/35 bg-amber-500/10 text-amber-200'
            : isUrgent
              ? 'border-rose-500/35 bg-rose-500/10 text-rose-200'
              : 'border-amber-500/25 bg-amber-500/10 text-amber-200'
      }`}
    >
      <span className="inline-flex items-center gap-2 font-medium">
        {isSyncing ? (
          <RefreshCw className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : isSyncError ? (
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>
          {isSyncing
            ? 'Perkiraan batas waktu tercapai. Memeriksa status terbaru dari server...'
            : isSyncError
              ? 'Gagal memeriksa status terbaru dari server. Status pesanan tetap mengikuti data server.'
              : isExpiredLocally
                ? 'Perkiraan batas waktu lokal telah tercapai. Status akhir tetap mengikuti verifikasi server.'
                : 'Sisa waktu pembayaran'}
        </span>
      </span>

      {!isExpiredLocally ? (
        <span className="font-mono text-sm font-extrabold tabular-nums text-foreground sm:text-base">
          {formatted}
        </span>
      ) : (
        !isSyncing &&
        onExpire && (
          <button
            type="button"
            onClick={handleManualRetry}
            className="inline-flex items-center gap-1.5 rounded-lg border border-current/30 bg-background/40 px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-background/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isSyncError ? 'Coba Lagi' : 'Periksa Status'}</span>
          </button>
        )
      )}
    </div>
  );
}
