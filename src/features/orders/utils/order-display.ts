import type { BadgeProps } from '@/components/ui/badge';
import type { OrderStatus } from '@/types';

type BadgeVariant = NonNullable<BadgeProps['variant']>;

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeVariant: BadgeVariant }
> = {
  pending: {
    label: 'Menunggu Pembayaran',
    badgeVariant: 'warning',
  },
  paid: {
    label: 'Sudah Dibayar',
    badgeVariant: 'cyan',
  },
  processing: {
    label: 'Sedang Diproses',
    badgeVariant: 'primary',
  },
  success: {
    label: 'Berhasil',
    badgeVariant: 'success',
  },
  failed: {
    label: 'Gagal',
    badgeVariant: 'error',
  },
  expired: {
    label: 'Kedaluwarsa',
    badgeVariant: 'neutral',
  },
};

export function getOrderStatusMeta(status: OrderStatus): {
  label: string;
  badgeVariant: BadgeVariant;
} {
  return (
    ORDER_STATUS_META[status] ?? {
      label: status,
      badgeVariant: 'neutral',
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
