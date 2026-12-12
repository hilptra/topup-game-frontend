import type { OrderStatus } from '@/types';

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'Menunggu Pembayaran',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  paid: {
    label: 'Sudah Dibayar',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-800',
  },
  processing: {
    label: 'Sedang Diproses',
    badgeClass: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  },
  success: {
    label: 'Berhasil',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  failed: {
    label: 'Gagal',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-800',
  },
  expired: {
    label: 'Kedaluwarsa',
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
  },
};

export function getOrderStatusMeta(status: OrderStatus): {
  label: string;
  badgeClass: string;
} {
  return (
    ORDER_STATUS_META[status] ?? {
      label: status,
      badgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
    }
  );
}

export function formatOrderTimestamp(raw: string | null): string | null {
  if (!raw) {
    return null;
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}
