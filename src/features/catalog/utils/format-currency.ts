const VALID_PRICE_REGEX = /^\d+(?:\.\d+)?$/;

const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/**
 * Safely parse a backend decimal price string into a finite non-negative number.
 * Returns null for empty, malformed, or negative values instead of silently coercing to 0.
 */
export function parsePrice(price: string | null | undefined): number | null {
  if (typeof price !== 'string') {
    return null;
  }

  const trimmed = price.trim();
  if (!trimmed || !VALID_PRICE_REGEX.test(trimmed)) {
    return null;
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
}

/**
 * Format a backend decimal price string into Indonesian Rupiah.
 * Returns an explicit fallback label if the price value is invalid.
 */
export function formatRupiah(
  price: string | null | undefined,
  invalidFallback = 'Harga tidak valid'
): string {
  const parsed = parsePrice(price);
  if (parsed === null) {
    return invalidFallback;
  }

  return idrFormatter.format(parsed);
}
