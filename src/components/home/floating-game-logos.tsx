import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

interface HeroLogoItem {
  name: string;
  src: string;
  /** CSS sizing classes preserving natural aspect ratio. */
  sizeClass: string;
  /** True for dark/monochrome SVG marks that should be inverted to crisp white. */
  invertToWhite?: boolean;
  /** Optional subtle depth blur per logo for organic visual hierarchy. */
  depthClass?: string;
}

interface HeroLogoRow {
  id: string;
  direction: 'ltr' | 'rtl';
  durationDesktop: string;
  durationMobile: string;
  opacityClass: string;
  visibilityClass: string;
  items: HeroLogoItem[];
}

const HERO_LOGO_ROWS: HeroLogoRow[] = [
  {
    id: 'row-1',
    direction: 'ltr',
    durationDesktop: '58s',
    durationMobile: '40s',
    opacityClass: 'opacity-[0.42]',
    visibilityClass: 'flex',
    items: [
      {
        name: 'Mobile Legends: Bang Bang',
        src: '/images/hero-logos/mobile-legends.svg',
        sizeClass: 'h-7 sm:h-11 lg:h-14 max-w-[115px] sm:max-w-[140px] lg:max-w-[190px]',
      },
      {
        name: 'Valorant',
        src: '/images/hero-logos/valorant.svg',
        sizeClass: 'h-4 sm:h-6 lg:h-7 max-w-[105px] sm:max-w-[130px] lg:max-w-[180px]',
        invertToWhite: true,
        depthClass: 'blur-[0.25px]',
      },
      {
        name: 'Genshin Impact',
        src: '/images/hero-logos/genshin-impact.svg',
        sizeClass: 'h-7 sm:h-10 lg:h-12 max-w-[110px] sm:max-w-[130px] lg:max-w-[175px]',
        invertToWhite: true,
      },
      {
        name: 'Free Fire',
        src: '/images/hero-logos/free-fire.svg',
        sizeClass: 'h-3.5 sm:h-5 lg:h-6 max-w-[110px] sm:max-w-[130px] lg:max-w-[185px]',
        invertToWhite: true,
        depthClass: 'blur-[0.2px]',
      },
      {
        name: 'Roblox',
        src: '/images/hero-logos/roblox.svg',
        sizeClass: 'h-6 sm:h-10 lg:h-12 max-w-[38px] sm:max-w-[48px] lg:max-w-[60px]',
      },
      {
        name: 'PUBG Mobile',
        src: '/images/hero-logos/pubg-mobile.svg',
        sizeClass: 'h-7 sm:h-11 lg:h-14 max-w-[70px] sm:max-w-[85px] lg:max-w-[115px]',
        invertToWhite: true,
      },
      {
        name: 'Honkai: Star Rail',
        src: '/images/hero-logos/honkai-star-rail.png',
        sizeClass: 'h-8 sm:h-12 lg:h-16 max-w-[80px] sm:max-w-[95px] lg:max-w-[125px]',
      },
      {
        name: 'Call of Duty: Mobile',
        src: '/images/hero-logos/call-of-duty-mobile.svg',
        sizeClass: 'h-6 sm:h-10 lg:h-12 max-w-[100px] sm:max-w-[120px] lg:max-w-[165px]',
        invertToWhite: true,
      },
    ],
  },
  {
    id: 'row-2',
    direction: 'rtl',
    durationDesktop: '48s',
    durationMobile: '34s',
    opacityClass: 'opacity-[0.48]',
    visibilityClass: 'flex',
    items: [
      {
        name: 'Call of Duty: Mobile',
        src: '/images/hero-logos/call-of-duty-mobile.svg',
        sizeClass: 'h-7 sm:h-11 lg:h-13 max-w-[105px] sm:max-w-[130px] lg:max-w-[175px]',
        invertToWhite: true,
      },
      {
        name: 'Steam',
        src: '/images/hero-logos/steam.svg',
        sizeClass: 'h-6 sm:h-9 lg:h-10 max-w-[105px] sm:max-w-[125px] lg:max-w-[170px]',
        invertToWhite: true,
      },
      {
        name: 'Honkai: Star Rail',
        src: '/images/hero-logos/honkai-star-rail.png',
        sizeClass: 'h-8 sm:h-14 lg:h-16 max-w-[82px] sm:max-w-[105px] lg:max-w-[130px]',
      },
      {
        name: 'League of Legends',
        src: '/images/hero-logos/league-of-legends.svg',
        sizeClass: 'h-7 sm:h-11 lg:h-13 max-w-[100px] sm:max-w-[125px] lg:max-w-[165px]',
      },
      {
        name: 'Valorant',
        src: '/images/hero-logos/valorant.svg',
        sizeClass: 'h-4 sm:h-6 lg:h-8 max-w-[110px] sm:max-w-[135px] lg:max-w-[190px]',
        invertToWhite: true,
      },
      {
        name: 'Minecraft',
        src: '/images/hero-logos/minecraft.svg',
        sizeClass: 'h-4 sm:h-6 lg:h-7 max-w-[115px] sm:max-w-[145px] lg:max-w-[205px]',
        invertToWhite: true,
      },
      {
        name: 'Mobile Legends: Bang Bang',
        src: '/images/hero-logos/mobile-legends.svg',
        sizeClass: 'h-7 sm:h-12 lg:h-14 max-w-[115px] sm:max-w-[145px] lg:max-w-[195px]',
      },
      {
        name: 'PUBG Mobile',
        src: '/images/hero-logos/pubg-mobile.svg',
        sizeClass: 'h-7 sm:h-12 lg:h-14 max-w-[72px] sm:max-w-[95px] lg:max-w-[120px]',
        invertToWhite: true,
      },
    ],
  },
  {
    id: 'row-3',
    direction: 'ltr',
    durationDesktop: '54s',
    durationMobile: '42s',
    opacityClass: 'opacity-[0.38]',
    visibilityClass: 'flex',
    items: [
      {
        name: 'Genshin Impact',
        src: '/images/hero-logos/genshin-impact.svg',
        sizeClass: 'h-7 sm:h-10 lg:h-12 max-w-[110px] sm:max-w-[145px] lg:max-w-[180px]',
        invertToWhite: true,
        depthClass: 'blur-[0.4px]',
      },
      {
        name: 'Roblox',
        src: '/images/hero-logos/roblox.svg',
        sizeClass: 'h-6 sm:h-9 lg:h-11 max-w-[38px] sm:max-w-[52px]',
      },
      {
        name: 'Free Fire',
        src: '/images/hero-logos/free-fire.svg',
        sizeClass: 'h-3.5 sm:h-5 lg:h-6 max-w-[110px] sm:max-w-[155px] lg:max-w-[195px]',
        invertToWhite: true,
        depthClass: 'blur-[0.35px]',
      },
      {
        name: 'Steam',
        src: '/images/hero-logos/steam.svg',
        sizeClass: 'h-6 sm:h-8 lg:h-10 max-w-[105px] sm:max-w-[140px] lg:max-w-[175px]',
        invertToWhite: true,
      },
      {
        name: 'PUBG Mobile',
        src: '/images/hero-logos/pubg-mobile.svg',
        sizeClass: 'h-7 sm:h-11 lg:h-14 max-w-[72px] sm:max-w-[100px] lg:max-w-[120px]',
        invertToWhite: true,
        depthClass: 'blur-[0.3px]',
      },
      {
        name: 'League of Legends',
        src: '/images/hero-logos/league-of-legends.svg',
        sizeClass: 'h-7 sm:h-10 lg:h-12 max-w-[100px] sm:max-w-[130px] lg:max-w-[160px]',
      },
      {
        name: 'Mobile Legends: Bang Bang',
        src: '/images/hero-logos/mobile-legends.svg',
        sizeClass: 'h-7 sm:h-10 lg:h-13 max-w-[115px] sm:max-w-[150px] lg:max-w-[185px]',
        depthClass: 'blur-[0.35px]',
      },
      {
        name: 'Minecraft',
        src: '/images/hero-logos/minecraft.svg',
        sizeClass: 'h-4 sm:h-6 lg:h-7 max-w-[115px] sm:max-w-[160px] lg:max-w-[205px]',
        invertToWhite: true,
      },
    ],
  },
  {
    id: 'row-4',
    direction: 'rtl',
    durationDesktop: '66s',
    durationMobile: '48s',
    opacityClass: 'opacity-[0.32]',
    visibilityClass: 'flex',
    items: [
      {
        name: 'Valorant',
        src: '/images/hero-logos/valorant.svg',
        sizeClass: 'h-4 sm:h-5 lg:h-6 max-w-[105px] sm:max-w-[140px] lg:max-w-[170px]',
        invertToWhite: true,
        depthClass: 'blur-[0.6px]',
      },
      {
        name: 'Honkai: Star Rail',
        src: '/images/hero-logos/honkai-star-rail.png',
        sizeClass: 'h-8 sm:h-11 lg:h-14 max-w-[80px] sm:max-w-[95px] lg:max-w-[115px]',
        depthClass: 'blur-[0.5px]',
      },
      {
        name: 'Call of Duty: Mobile',
        src: '/images/hero-logos/call-of-duty-mobile.svg',
        sizeClass: 'h-6 sm:h-8 lg:h-10 max-w-[100px] sm:max-w-[125px] lg:max-w-[150px]',
        invertToWhite: true,
        depthClass: 'blur-[0.6px]',
      },
      {
        name: 'Genshin Impact',
        src: '/images/hero-logos/genshin-impact.svg',
        sizeClass: 'h-7 sm:h-9 lg:h-11 max-w-[105px] sm:max-w-[135px] lg:max-w-[165px]',
        invertToWhite: true,
        depthClass: 'blur-[0.5px]',
      },
      {
        name: 'Free Fire',
        src: '/images/hero-logos/free-fire.svg',
        sizeClass: 'h-3.5 sm:h-4.5 lg:h-5 max-w-[110px] sm:max-w-[145px] lg:max-w-[175px]',
        invertToWhite: true,
        depthClass: 'blur-[0.5px]',
      },
      {
        name: 'Steam',
        src: '/images/hero-logos/steam.svg',
        sizeClass: 'h-6 sm:h-8 lg:h-9 max-w-[105px] sm:max-w-[130px] lg:max-w-[155px]',
        invertToWhite: true,
        depthClass: 'blur-[0.6px]',
      },
      {
        name: 'Roblox',
        src: '/images/hero-logos/roblox.svg',
        sizeClass: 'h-6 sm:h-8 lg:h-10 max-w-[36px] sm:max-w-[44px] lg:max-w-[48px]',
        depthClass: 'blur-[0.5px]',
      },
      {
        name: 'League of Legends',
        src: '/images/hero-logos/league-of-legends.svg',
        sizeClass: 'h-7 sm:h-9 lg:h-11 max-w-[100px] sm:max-w-[125px] lg:max-w-[150px]',
        depthClass: 'blur-[0.6px]',
      },
    ],
  },
];

function LogoSequence({
  items,
  rowId,
  copyIndex,
}: {
  items: HeroLogoItem[];
  rowId: string;
  copyIndex: number;
}) {
  return (
    <div className="flex shrink-0 items-center gap-7 pr-7 sm:gap-11 sm:pr-11 lg:gap-14 lg:pr-14">
      {items.map((logo) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={`${rowId}-${copyIndex}-${logo.src}`}
          src={logo.src}
          alt=""
          loading="eager"
          decoding="async"
          draggable={false}
          className={cn(
            'w-auto shrink-0 object-contain',
            logo.sizeClass,
            logo.invertToWhite
              ? 'brightness-0 invert drop-shadow-[0_0_12px_rgba(148,163,184,0.22)]'
              : 'brightness-125 saturate-110',
            logo.depthClass
          )}
        />
      ))}
    </div>
  );
}

interface FloatingGameLogosProps {
  className?: string;
}

export function FloatingGameLogos({ className }: FloatingGameLogosProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'hero-marquee-mask pointer-events-none absolute inset-0 z-0 flex flex-col justify-between overflow-hidden py-5 select-none sm:py-10 lg:py-14',
        className
      )}
    >
      {HERO_LOGO_ROWS.map((row) => (
        <div
          key={row.id}
          className={cn(
            'w-full overflow-hidden',
            row.visibilityClass,
            row.opacityClass
          )}
        >
          <div
            style={
              {
                '--marquee-duration': row.durationDesktop,
                '--marquee-duration-mobile': row.durationMobile,
              } as CSSProperties
            }
            className={cn(
              'hero-marquee-track items-center',
              row.direction === 'ltr' ? 'hero-marquee-ltr' : 'hero-marquee-rtl'
            )}
          >
            <LogoSequence items={row.items} rowId={row.id} copyIndex={0} />
            <LogoSequence items={row.items} rowId={row.id} copyIndex={1} />
          </div>
        </div>
      ))}
    </div>
  );
}
