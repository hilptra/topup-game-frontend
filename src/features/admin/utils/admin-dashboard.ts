import type { AdminDashboardGroupBy, AdminDashboardQueryParams, UserRole } from '@/types';

export type AdminGuardDecision =
  | 'loading'
  | 'redirect_login'
  | 'redirect_customer'
  | 'allow';

export function resolveAdminGuardDecision(params: {
  isLoading: boolean;
  isAuthenticated: boolean;
  role?: UserRole | null;
}): AdminGuardDecision {
  if (params.isLoading) {
    return 'loading';
  }

  if (!params.isAuthenticated) {
    return 'redirect_login';
  }

  if (!params.role) {
    return 'loading';
  }

  if (params.role !== 'admin') {
    return 'redirect_customer';
  }

  return 'allow';
}

export type AdminDatePreset = '7d' | '30d' | '90d' | '12m' | 'custom';

function formatYmd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(ymd: string, deltaDays: number): string {
  const [year, month, day] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

export function diffDaysInclusive(from: string, to: string): number {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  const start = Date.UTC(fy, fm - 1, fd);
  const end = Date.UTC(ty, tm - 1, td);
  return Math.floor((end - start) / 86_400_000) + 1;
}

export function buildPresetRange(
  preset: Exclude<AdminDatePreset, 'custom'>,
  referenceDate = new Date()
): {
  from: string;
  to: string;
  compare_from: string;
  compare_to: string;
  group_by: AdminDashboardGroupBy;
} {
  const to = formatYmd(referenceDate);
  const spanDays =
    preset === '7d' ? 7 : preset === '30d' ? 30 : preset === '90d' ? 90 : 365;
  const from = addDays(to, -(spanDays - 1));
  const compare_to = addDays(from, -1);
  const compare_from = addDays(compare_to, -(spanDays - 1));
  const group_by: AdminDashboardGroupBy =
    preset === '7d' || preset === '30d'
      ? 'day'
      : preset === '90d'
        ? 'week'
        : 'month';

  return { from, to, compare_from, compare_to, group_by };
}

export function computePreviousComparisonRange(
  from: string,
  to: string
): { compare_from: string; compare_to: string } {
  const spanDays = Math.max(1, diffDaysInclusive(from, to));
  const compare_to = addDays(from, -1);
  const compare_from = addDays(compare_to, -(spanDays - 1));
  return { compare_from, compare_to };
}

export function buildAdminDashboardQueryParams(
  params?: AdminDashboardQueryParams
): Record<string, string> {
  const clean: Record<string, string> = {};
  if (!params) {
    return clean;
  }

  if (params.from?.trim()) {
    clean.from = params.from.trim();
  }
  if (params.to?.trim()) {
    clean.to = params.to.trim();
  }
  if (params.compare_from?.trim() && params.compare_to?.trim()) {
    clean.compare_from = params.compare_from.trim();
    clean.compare_to = params.compare_to.trim();
  }
  if (params.group_by) {
    clean.group_by = params.group_by;
  }

  return clean;
}
