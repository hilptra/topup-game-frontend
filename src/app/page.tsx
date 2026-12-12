'use client';

import { useQuery } from '@tanstack/react-query';
import api, { getApiErrorMessage } from '@/lib/axios';
import { queryKeys } from '@/lib/query-keys';
import type { ApiResponse, Game } from '@/types';

export default function Home() {
  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.public.games(),
    queryFn: async () => {
      const response = await api.get<ApiResponse<Game[]>>('/games');
      return response.data.data;
    },
  });

  if (isLoading) return <p className="p-8">Loading...</p>;
  if (error) {
    return (
      <p className="p-8 text-red-500">
        {getApiErrorMessage(error, 'Gagal memuat daftar game.')}
      </p>
    );
  }

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-4">Daftar Game</h1>
      <ul className="space-y-2">
        {data?.map((game) => (
          <li key={game.id} className="border p-3 rounded">
            {game.name} ({game.slug})
          </li>
        ))}
      </ul>
    </main>
  );
}