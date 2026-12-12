'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight, Gamepad2 } from 'lucide-react';
import type { Game } from '@/types';

interface GameCardProps {
  game: Game;
}

function getThumbnailInfo(thumbnail: string | null): {
  type: 'local' | 'external' | 'none';
  src?: string;
} {
  if (!thumbnail) {
    return { type: 'none' };
  }

  const trimmed = thumbnail.trim();
  if (!trimmed) {
    return { type: 'none' };
  }

  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.includes('\\')) {
    return { type: 'local', src: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return { type: 'external', src: parsed.toString() };
    }
  } catch {
    return { type: 'none' };
  }

  return { type: 'none' };
}

function getGameInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return 'GM';
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function GameCard({ game }: GameCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const thumbnailInfo = getThumbnailInfo(game.thumbnail);
  const showImage = thumbnailInfo.type !== 'none' && !imageFailed && thumbnailInfo.src;

  return (
    <Link
      href={`/games/${encodeURIComponent(game.slug)}`}
      className="group block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs transition-colors hover:border-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
    >
      <article className="flex h-full flex-col">
        <div className="relative aspect-16/10 w-full overflow-hidden bg-[#0B1736]">
          {showImage && thumbnailInfo.type === 'local' ? (
            <Image
              src={thumbnailInfo.src!}
              alt={game.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              onError={() => setImageFailed(true)}
              className="object-cover"
            />
          ) : showImage && thumbnailInfo.type === 'external' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnailInfo.src}
              alt={game.name}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-linear-to-br from-[#0B1736] to-[#162958] text-white">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                <Gamepad2 className="h-6 w-6 text-orange-400" aria-hidden="true" />
              </div>
              <span className="text-xs font-bold tracking-wider text-slate-300">
                {getGameInitials(game.name)}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <h2 className="text-base font-bold text-[#0B1736] group-hover:text-orange-600 transition-colors line-clamp-1">
              {game.name}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {game.requires_server_id
                ? 'Menggunakan User ID & Server ID'
                : 'Menggunakan User ID'}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-xs font-semibold text-orange-600">
              Top Up Sekarang
            </span>
            <ChevronRight
              className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-orange-600"
              aria-hidden="true"
            />
          </div>
        </div>
      </article>
    </Link>
  );
}
