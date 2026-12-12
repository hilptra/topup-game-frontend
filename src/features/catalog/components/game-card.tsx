'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { GameThumbnail } from '@/features/catalog/components/game-thumbnail';
import type { Game } from '@/types';

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  return (
    <Link
      href={`/games/${encodeURIComponent(game.slug)}`}
      className="group block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs transition-colors hover:border-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
    >
      <article className="flex h-full flex-col">
        <div className="relative aspect-16/10 w-full overflow-hidden bg-[#0B1736]">
          <GameThumbnail name={game.name} thumbnail={game.thumbnail} />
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
