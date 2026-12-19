import type { BadgeProps } from '@/components/ui/badge';
import { formatOrderDateTime } from '@/features/admin/orders/utils/admin-orders';
import type { AdminAuditLogMetadata } from '@/types';

type BadgeVariant = NonNullable<BadgeProps['variant']>;

export function getAuditActionMeta(action: string): {
  label: string;
  badgeVariant: BadgeVariant;
} {
  const normalized = action.trim().toLowerCase();

  if (normalized.endsWith('.created') || normalized.includes('create')) {
    return { label: action, badgeVariant: 'success' };
  }

  if (normalized.endsWith('.deleted') || normalized.includes('delete')) {
    return { label: action, badgeVariant: 'error' };
  }

  if (normalized.includes('status')) {
    return { label: action, badgeVariant: 'warning' };
  }

  if (normalized.endsWith('.updated') || normalized.includes('update')) {
    return { label: action, badgeVariant: 'primary' };
  }

  return { label: action || '-', badgeVariant: 'neutral' };
}

export function formatAuditTarget(
  targetType: string | null | undefined,
  targetId: number | null | undefined,
): string {
  const type = targetType?.trim();
  const hasId = typeof targetId === 'number' && Number.isFinite(targetId);

  if (type && hasId) {
    return `${type} #${targetId}`;
  }

  if (type) {
    return type;
  }

  if (hasId) {
    return `#${targetId}`;
  }

  return '-';
}

export function hasDisplayableMetadata(
  metadata: AdminAuditLogMetadata | null | undefined,
): boolean {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
    return false;
  }

  return Object.keys(metadata).length > 0;
}

export function formatMetadataValue(value: unknown): string {
  if (value === null) return 'null';
  if (value === undefined) return '-';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number' || typeof value === 'string') {
    return String(value);
  }

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export { formatOrderDateTime as formatAuditDateTime };
