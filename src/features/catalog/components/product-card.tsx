'use client';

import { CheckCircle2 } from 'lucide-react';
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
      className={`group flex w-full flex-col justify-between rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
        !isPriceValid
          ? 'border-amber-200 bg-amber-50/40 opacity-80 cursor-not-allowed'
          : isSelected
            ? 'border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/20 cursor-pointer'
            : 'border-slate-200 bg-white hover:border-orange-300 hover:bg-slate-50/60 cursor-pointer'
      }`}
    >
      <div className="flex w-full items-start justify-between gap-2">
        <span className="text-sm font-bold text-[#0B1736] sm:text-base">
          {product.name}
        </span>

        {isPriceValid && isSelected && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-semibold text-white">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            <span>Dipilih</span>
          </span>
        )}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2 border-t border-slate-100 pt-3">
        <span
          className={`text-sm font-extrabold sm:text-base ${
            isPriceValid ? 'text-orange-600' : 'text-amber-700'
          }`}
        >
          {formattedPrice}
        </span>
        {!isPriceValid && (
          <span className="text-[11px] font-medium text-amber-700">
            Tidak tersedia untuk checkout
          </span>
        )}
      </div>
    </button>
  );
}
