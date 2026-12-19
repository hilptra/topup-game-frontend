export function buildPostOrderPaymentUrl(orderId: number, gameSlug?: string): string {
  const basePath = `/payment/${encodeURIComponent(String(orderId))}`;
  const trimmedSlug = gameSlug?.trim();

  if (!trimmedSlug) {
    return basePath;
  }

  return `${basePath}?game=${encodeURIComponent(trimmedSlug)}`;
}

export function buildOrderDetailUrl(orderId: number, gameSlug?: string): string {
  const basePath = `/orders/${encodeURIComponent(String(orderId))}`;
  const trimmedSlug = gameSlug?.trim();

  if (!trimmedSlug) {
    return basePath;
  }

  return `${basePath}?game=${encodeURIComponent(trimmedSlug)}`;
}
