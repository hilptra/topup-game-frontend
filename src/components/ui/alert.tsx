import type { ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

const ALERT_STYLES: Record<
  AlertVariant,
  { container: string; iconColor: string; Icon: typeof Info }
> = {
  info: {
    container: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-100',
    iconColor: 'text-cyan-400',
    Icon: Info,
  },
  success: {
    container: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100',
    iconColor: 'text-emerald-400',
    Icon: CheckCircle2,
  },
  warning: {
    container: 'border-amber-500/35 bg-amber-500/10 text-amber-100',
    iconColor: 'text-amber-400',
    Icon: AlertTriangle,
  },
  error: {
    container: 'border-rose-500/35 bg-rose-500/10 text-rose-100',
    iconColor: 'text-rose-400',
    Icon: AlertCircle,
  },
};

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
  role?: 'alert' | 'status';
}

export function Alert({
  variant = 'info',
  title,
  children,
  className,
  icon,
  role,
}: AlertProps) {
  const style = ALERT_STYLES[variant];
  const DefaultIcon = style.Icon;
  const resolvedRole =
    role ?? (variant === 'error' || variant === 'warning' ? 'alert' : 'status');

  return (
    <div
      role={resolvedRole}
      className={cn(
        'flex items-start gap-3 rounded-xl border p-3.5 text-sm leading-relaxed',
        style.container,
        className
      )}
    >
      <span className={cn('mt-0.5 shrink-0', style.iconColor)} aria-hidden="true">
        {icon ?? <DefaultIcon className="h-4 w-4" />}
      </span>
      <div className="min-w-0 flex-1 space-y-1 wrap-break-word">
        {title && <p className="font-semibold text-white">{title}</p>}
        <div className="text-xs sm:text-sm opacity-95">{children}</div>
      </div>
    </div>
  );
}
