import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatePanelProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  tone?: 'default' | 'error' | 'warning';
  role?: 'alert' | 'status';
  className?: string;
  headingAs?: 'h1' | 'h2';
}

const TONE_CLASSES: Record<NonNullable<StatePanelProps['tone']>, { border: string; iconBg: string }> = {
  default: {
    border: 'border-border bg-surface',
    iconBg: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-400',
  },
  error: {
    border: 'border-rose-500/30 bg-surface',
    iconBg: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
  },
  warning: {
    border: 'border-amber-500/30 bg-surface',
    iconBg: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  },
};

export function StatePanel({
  icon,
  title,
  description,
  action,
  tone = 'default',
  role,
  className,
  headingAs = 'h2',
}: StatePanelProps) {
  const styles = TONE_CLASSES[tone];
  const Heading = headingAs;

  return (
    <div
      role={role}
      className={cn(
        'mx-auto max-w-lg rounded-2xl border p-8 text-center shadow-[var(--shadow-card)]',
        styles.border,
        className
      )}
    >
      <div
        className={cn(
          'mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border',
          styles.iconBg
        )}
      >
        {icon}
      </div>
      <Heading className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
        {title}
      </Heading>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {action}
        </div>
      )}
    </div>
  );
}
