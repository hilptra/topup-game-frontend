import type { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5',
  {
    variants: {
      variant: {
        neutral: 'border-slate-700 bg-slate-800/80 text-slate-300',
        primary: 'border-indigo-500/35 bg-indigo-500/15 text-indigo-300',
        cyan: 'border-cyan-500/35 bg-cyan-500/15 text-cyan-300',
        success: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
        warning: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
        error: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
