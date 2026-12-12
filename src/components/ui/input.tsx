import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        'min-h-11 w-full rounded-xl border border-border-strong/80 bg-background/80 px-3.5 py-2.5 text-sm text-foreground placeholder:text-slate-500 transition-colors focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-rose-500/70 aria-[invalid=true]:focus:ring-rose-500/25',
        className
      )}
      {...props}
    />
  );
}
