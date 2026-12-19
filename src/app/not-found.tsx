import Link from 'next/link';
import { Compass, Home, Receipt } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { StatePanel } from '@/components/ui/state-panel';

export default function NotFoundPage() {
  return (
    <AppShell>
      <main className="mx-auto flex min-h-[70vh] max-w-4xl items-center px-4 py-12 sm:px-6 lg:px-8">
        <StatePanel
          headingAs="h1"
          icon={<Compass className="h-6 w-6" aria-hidden="true" />}
          title="Halaman Tidak Ditemukan (404)"
          description="Maaf, halaman yang Anda tuju tidak tersedia, sudah dipindahkan, atau alamat URL tidak sesuai."
          action={
            <>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-5 text-sm font-semibold text-white shadow-glow-primary transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>Kembali ke Halaman Utama</span>
              </Link>
              <Link
                href="/orders"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-strong bg-surface-elevated px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <Receipt className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                <span>Daftar Pesanan</span>
              </Link>
            </>
          }
        />
      </main>
    </AppShell>
  );
}
