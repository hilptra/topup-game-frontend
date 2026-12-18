import { Loader2 } from 'lucide-react';

export default function CustomerLoading() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-3 text-muted-foreground"
      >
        <Loader2 className="h-6 w-6 animate-spin text-indigo-400" aria-hidden="true" />
        <span className="sr-only">Memuat halaman...</span>
      </div>
    </main>
  );
}
