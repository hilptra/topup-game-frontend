import type { BadgeProps } from '@/components/ui/badge';
import { formatOrderDateTime } from '@/features/admin/orders/utils/admin-orders';
import type { UserRole } from '@/types';

type BadgeVariant = NonNullable<BadgeProps['variant']>;

const DECIMAL_STRING_REGEX = /^(-?)(\d+)(?:\.(\d+))?$/;

export function formatDecimalIdr(raw: string | null | undefined): string {
  if (typeof raw !== 'string') {
    return 'Rp 0';
  }

  const trimmed = raw.trim();
  const match = DECIMAL_STRING_REGEX.exec(trimmed);
  if (!match) {
    return trimmed || 'Rp 0';
  }

  const sign = match[1];
  const wholeRaw = match[2].replace(/^0+(?=\d)/, '');
  const wholeFormatted = wholeRaw.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const fractionRaw = match[3] ?? '';
  const fractionTrimmed = fractionRaw.replace(/0+$/, '');

  if (fractionTrimmed.length > 0) {
    return `${sign}Rp ${wholeFormatted},${fractionTrimmed.slice(0, 2).padEnd(2, '0')}`;
  }

  return `${sign}Rp ${wholeFormatted}`;
}

export function getUserRoleMeta(role: UserRole): {
  label: string;
  badgeVariant: BadgeVariant;
} {
  if (role === 'admin') {
    return { label: 'Admin', badgeVariant: 'primary' };
  }

  return { label: 'Customer', badgeVariant: 'neutral' };
}

export function getUserVerificationMeta(isVerified: boolean): {
  label: string;
  badgeVariant: BadgeVariant;
} {
  if (isVerified) {
    return { label: 'Terverifikasi', badgeVariant: 'success' };
  }

  return { label: 'Belum Verifikasi', badgeVariant: 'warning' };
}

export function safeCount(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : 0;
}

export { formatOrderDateTime as formatUserDateTime };
