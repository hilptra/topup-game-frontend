'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Gamepad2 } from 'lucide-react';

interface GameThumbnailProps {
  name: string;
  thumbnail: string | null;
  sizes?: string;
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

export function GameThumbnail({
  name,
  thumbnail,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw',
}: GameThumbnailProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const thumbnailInfo = getThumbnailInfo(thumbnail);
  const currentSrc = thumbnailInfo.src ?? null;
  const showImage =
    thumbnailInfo.type !== 'none' &&
    currentSrc !== null &&
    failedSrc !== currentSrc;

  if (showImage && thumbnailInfo.type === 'local' && currentSrc) {
    return (
      <Image
        key={currentSrc}
        src={currentSrc}
        alt={name}
        fill
        sizes={sizes}
        onError={() => setFailedSrc(currentSrc)}
        className="object-contain"
      />
    );
  }

  if (showImage && thumbnailInfo.type === 'external' && currentSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={currentSrc}
        src={currentSrc}
        alt={name}
        loading="lazy"
        onError={() => setFailedSrc(currentSrc)}
        className="h-full w-full object-contain"
      />
    );
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-linear-to-br from-[#0D1428] via-[#131C3A] to-[#1D1844] text-foreground">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/15 shadow-inner">
        <Gamepad2 className="h-6 w-6 text-cyan-400" aria-hidden="true" />
      </div>
      <span className="text-xs font-bold tracking-wider text-slate-200">
        {getGameInitials(name)}
      </span>
    </div>
  );
}
