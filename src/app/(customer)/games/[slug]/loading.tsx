import { GameDetailSkeleton } from '@/features/catalog/components/catalog-states';

export default function GameDetailLoading() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <GameDetailSkeleton />
    </main>
  );
}
