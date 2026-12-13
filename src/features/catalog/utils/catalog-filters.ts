import type {
  GameDetailQueryParams,
  GamesQueryParams,
  ProductSortOption,
  ProductType,
  ProductTypeOption,
} from '@/types';

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  currency: 'In-Game Currency',
  membership: 'Membership & Pass',
  wallet_balance: 'Wallet Balance',
};

export const PRODUCT_TYPE_OPTIONS: readonly ProductTypeOption[] = [
  { value: 'currency', label: PRODUCT_TYPE_LABELS.currency },
  { value: 'membership', label: PRODUCT_TYPE_LABELS.membership },
  { value: 'wallet_balance', label: PRODUCT_TYPE_LABELS.wallet_balance },
];

export function isProductType(value: unknown): value is ProductType {
  return value === 'currency' || value === 'membership' || value === 'wallet_balance';
}

export function isProductSortOption(value: unknown): value is ProductSortOption {
  return value === 'default' || value === 'price_asc' || value === 'price_desc';
}

export function getProductTypeLabel(productType?: ProductType): string | null {
  if (!productType || !isProductType(productType)) {
    return null;
  }

  return PRODUCT_TYPE_LABELS[productType];
}

export function normalizeFilterText(value?: string): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function hasActiveGamesFilters(params?: GamesQueryParams): boolean {
  if (!params) {
    return false;
  }

  return Boolean(
    normalizeFilterText(params.q) ||
      normalizeFilterText(params.platform) ||
      normalizeFilterText(params.genre) ||
      normalizeFilterText(params.tag)
  );
}

export function hasActiveGameDetailFilters(params?: GameDetailQueryParams): boolean {
  if (!params) {
    return false;
  }

  return Boolean(
    normalizeFilterText(params.q) ||
      isProductType(params.product_type) ||
      (params.sort && params.sort !== 'default')
  );
}
