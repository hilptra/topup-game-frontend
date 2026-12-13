'use client';

import { CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getProductTypeLabel } from '@/features/catalog/utils/catalog-filters';
import { formatRupiah, parsePrice } from '@/features/catalog/utils/format-currency';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  isSelected: boolean;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, isSelected, onSelect }: ProductCardProps) {
  const isPriceValid = parsePrice(product.price) !== null;
  const formattedPrice = formatRupiah(product.price);
  const showTypeBadge =
    product.product_type === 'membership' || product.product_type === 'wallet_balance';
  const productTypeLabel = showTypeBadge
    ? getProductTypeLabel(product.product_type)
    : null;

  const handleClick = () => {
    if (!isPriceValid) {
      return;
    }

    onSelect(product);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!isPriceValid}
      aria-pressed={isPriceValid ? isSelected : undefined}
      aria-disabled={!isPriceValid}
      className={`group flex h-full min-w-0 w-full flex-col justify-between rounded-2xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:p-4 ${
        !isPriceValid
          ? 'cursor-not-allowed border-amber-500/35 bg-amber-500/8 opacity-85'
          : isSelected
            ? 'cursor-pointer border-cyan-400 bg-indigo-500/15 ring-2 ring-cyan-400/25 shadow-[0_8px_24px_-10px_rgba(6,182,212,0.4)]'
            : 'cursor-pointer border-border bg-surface hover:border-indigo-400/60 hover:bg-surface-elevated'
      }`}
    >
      <div className="w-full space-y-1.5">
        <div className="flex w-full items-start justify-between gap-1.5 sm:gap-2">
          <span className="min-w-0 line-clamp-2 wrap-break-word text-xs font-bold leading-snug text-foreground sm:text-sm md:text-base">
            {product.name}
          </span>

          {isPriceValid && isSelected && (
            <Badge variant="cyan" className="shrink-0 px-1.5 py-0.5 text-[10px] sm:px-2.5 sm:text-xs">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">Dipilih</span>
            </Badge>
          )}
        </div>

        {productTypeLabel && (
          <Badge
            variant={product.product_type === 'membership' ? 'primary' : 'cyan'}
            className="px-2 py-0 text-[10px] leading-4 sm:text-[11px]"
          >
            {productTypeLabel}
          </Badge>
        )}
      </div>

      <div className="mt-3 flex w-full flex-col gap-1 border-t border-border/80 pt-2.5 sm:mt-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2 sm:pt-3">
        <span
          className={`text-sm font-extrabold sm:text-base ${
            isPriceValid ? 'text-cyan-400' : 'text-amber-300'
          }`}
        >
          {formattedPrice}
        </span>
        {!isPriceValid && (
          <span className="text-[10px] font-medium leading-tight text-amber-300 sm:text-[11px]">
            Tidak tersedia untuk checkout
          </span>
        )}
      </div>
    </button>
  );
}
