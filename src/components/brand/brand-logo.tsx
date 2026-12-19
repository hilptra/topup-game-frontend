import { useId } from 'react';
import { cn } from '@/lib/utils';

export type BrandLogoSize = 'sm' | 'md' | 'lg';
export type BrandLogoVariant = 'store' | 'admin';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  const rawId = useId();
  const id = rawId.replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 128 104"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <defs>
        <linearGradient
          id={`${id}-orbit-top`}
          x1="12"
          y1="88"
          x2="118"
          y2="10"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.9" />
          <stop offset="48%" stopColor="#C026D3" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
        <linearGradient
          id={`${id}-orbit-bottom`}
          x1="4"
          y1="30"
          x2="96"
          y2="96"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#E879F9" />
          <stop offset="45%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
        <linearGradient
          id={`${id}-body-left`}
          x1="18"
          y1="84"
          x2="96"
          y2="16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="35%" stopColor="#D946EF" />
          <stop offset="72%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#C4B5FD" />
        </linearGradient>
        <linearGradient
          id={`${id}-top-bar`}
          x1="36"
          y1="14"
          x2="110"
          y2="26"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#E879F9" />
          <stop offset="55%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#C4B5FD" />
        </linearGradient>
        <linearGradient
          id={`${id}-body-right`}
          x1="36"
          y1="90"
          x2="118"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="52%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
        <linearGradient
          id={`${id}-rim`}
          x1="18"
          y1="54"
          x2="54"
          y2="16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#60A5FA" stopOpacity="0" />
          <stop offset="45%" stopColor="#E0F2FE" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient
          id={`${id}-screen`}
          x1="28"
          y1="26"
          x2="108"
          y2="80"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1E1042" />
          <stop offset="55%" stopColor="#09071C" />
          <stop offset="100%" stopColor="#062040" />
        </linearGradient>
      </defs>

      <path
        d="M44 16 C70 2 108 4 120 18 C126 25 123 36 112 43 C117 33 116 24 108 18 C95 9 69 9 44 16 Z"
        fill={`url(#${id}-orbit-top)`}
      />
      <path
        d="M44 26 L98 26 C112 26 116 40 112 60 C108 78 96 86 78 88 L46 88 C29 88 22 76 24 56 C26 37 33 26 44 26 Z"
        fill={`url(#${id}-screen)`}
      />
      <path
        d="M34 32 C10 56 2 76 10 89 C19 102 52 98 86 80 L76 74 C49 88 25 91 18 82 C13 75 18 59 38 38 Z"
        fill={`url(#${id}-orbit-bottom)`}
      />
      <path
        d="M52 14 L110 14 L98 30 L56 30 C44 30 37 37 35 50 C33 63 39 72 52 72 L66 72 L58 88 L44 88 C24 88 15 72 19 48 C22 27 34 14 52 14 Z"
        fill={`url(#${id}-body-left)`}
      />
      <path
        d="M52 14 L110 14 L100 27 L55 27 C46 27 41 29 37 33 C40 21 45 14 52 14 Z"
        fill={`url(#${id}-top-bar)`}
      />
      <path
        d="M21 49 C24 29 36 16 54 16 L82 16"
        stroke={`url(#${id}-rim)`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M66 51 L107 51 C116 51 119 57 116 68 C111 86 98 96 76 96 L38 96 L48 80 L76 80 C90 80 97 75 99 66 L76 66 L66 51 Z"
        fill={`url(#${id}-body-right)`}
      />
      <path
        d="M107 51 C114 51 118 56 116 65 C113 79 102 90 82 94 C98 86 106 75 107 62 C107 57 104 54 98 54 L107 51 Z"
        fill="#38BDF8"
        fillOpacity="0.7"
      />
      <path
        d="M51 42 H58 V49 H65 V56 H58 V63 H51 V56 H44 V49 H51 Z"
        fill="#F8FAFC"
      />
      <circle cx="96" cy="40" r="3.9" fill="#F8FAFC" />
      <circle cx="105" cy="48.5" r="3.9" fill="#F8FAFC" />
      <circle cx="87" cy="48.5" r="3.9" fill="#F8FAFC" />
      <circle cx="96" cy="57" r="3.9" fill="#F8FAFC" />
    </svg>
  );
}

interface BrandWordmarkProps {
  variant?: BrandLogoVariant;
  className?: string;
}

export function BrandWordmark({
  variant = 'store',
  className,
}: BrandWordmarkProps) {
  const rawId = useId();
  const id = rawId.replace(/:/g, '');
  const subLabel = variant === 'admin' ? 'A D M I N' : 'S T O R E';

  return (
    <svg
      viewBox="0 0 248 64"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <defs>
        <linearGradient
          id={`${id}-white`}
          x1="0"
          y1="0"
          x2="0"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient
          id={`${id}-v`}
          x1="150"
          y1="4"
          x2="196"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#C026D3" />
          <stop offset="52%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
      </defs>

      <text
        x="12"
        y="38"
        transform="skewX(-12)"
        fontFamily="var(--font-geist-sans), 'Segoe UI', system-ui, sans-serif"
        fontSize="43"
        fontWeight="900"
        letterSpacing="1.2"
        fill={`url(#${id}-white)`}
      >
        GAME
        <tspan fill={`url(#${id}-v)`}>V</tspan>
        <tspan fill={`url(#${id}-white)`}>O</tspan>
      </text>

      <text
        x="16"
        y="58"
        transform="skewX(-12)"
        textAnchor="start"
        fontFamily="var(--font-geist-sans), 'Segoe UI', system-ui, sans-serif"
        fontSize="16"
        fontWeight="700"
        letterSpacing="5.5"
        fill="#E2E8F0"
      >
        {subLabel}
      </text>
    </svg>
  );
}

const SIZE_CLASSES: Record<
  BrandLogoSize,
  { mark: string; wordmark: string; gap: string }
> = {
  sm: {
    mark: 'h-7 w-auto',
    wordmark: 'h-7 w-auto',
    gap: 'gap-2',
  },
  md: {
    mark: 'h-9 w-auto',
    wordmark: 'h-8 w-auto',
    gap: 'gap-2.5',
  },
  lg: {
    mark: 'h-10 w-auto',
    wordmark: 'h-9 w-auto',
    gap: 'gap-3',
  },
};

interface BrandLogoProps {
  size?: BrandLogoSize;
  variant?: BrandLogoVariant;
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({
  size = 'md',
  variant = 'store',
  showWordmark = true,
  className,
}: BrandLogoProps) {
  const styles = SIZE_CLASSES[size];
  const label = variant === 'admin' ? 'GAMEVO ADMIN' : 'GAMEVO STORE';

  return (
    <span className={cn('inline-flex shrink-0 items-center', styles.gap, className)}>
      <BrandMark
        className={cn(
          styles.mark,
          'drop-shadow-[0_0_12px_rgba(168,85,247,0.35)] transition-transform group-hover:scale-105'
        )}
      />
      {showWordmark && (
        <BrandWordmark variant={variant} className={styles.wordmark} />
      )}
      <span className="sr-only">{label}</span>
    </span>
  );
}
