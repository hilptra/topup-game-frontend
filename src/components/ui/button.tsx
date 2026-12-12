import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-transparent text-sm font-semibold whitespace-nowrap transition-all outline-none select-none cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          'bg-linear-to-r from-indigo-500 to-violet-600 text-white shadow-[0_8px_24px_-6px_rgba(99,102,241,0.45)] hover:from-indigo-400 hover:to-violet-500',
        cyan:
          'bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-[0_8px_20px_-6px_rgba(6,182,212,0.4)]',
        outline:
          'border-slate-700 bg-surface-elevated text-slate-100 hover:border-indigo-400/60 hover:bg-surface-subtle hover:text-white',
        secondary:
          'border-slate-700/80 bg-surface-subtle text-slate-100 hover:bg-slate-800 hover:text-white',
        ghost:
          'text-slate-300 hover:bg-white/5 hover:text-white',
        destructive:
          'border-rose-500/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20 hover:border-rose-400/50 focus-visible:ring-rose-400',
        link: 'text-indigo-400 underline-offset-4 hover:text-indigo-300 hover:underline',
      },
      size: {
        default: 'min-h-[44px] px-4 py-2',
        xs: 'min-h-[32px] rounded-lg px-2.5 text-xs',
        sm: 'min-h-[40px] rounded-xl px-3.5 text-xs',
        lg: 'min-h-[44px] rounded-xl px-5 text-sm',
        icon: 'size-11 rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
