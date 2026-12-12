import Link from 'next/link';
import { Gamepad2, ShieldCheck, Zap, Sparkles } from 'lucide-react';

interface AuthShellProps {
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
}

export default function AuthShell({
  title,
  subtitle,
  badge = "Platform Top-Up Game Terpercaya",
  children,
}: AuthShellProps) {
  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col lg:flex-row overflow-hidden font-sans selection:bg-indigo-500 selection:text-white">
      {/* Left Column - Gaming Branding & Atmosphere */}
      <div className="relative lg:w-[48%] xl:w-[50%] p-8 lg:p-14 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800/80 bg-linear-to-br from-[#0D1322] via-[#090D16] to-[#12102B] overflow-hidden">
        {/* Glow ambient background elements */}
        <div className="pointer-events-none absolute -top-20 -left-20 h-96 w-96 rounded-full bg-indigo-600/15 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-10 right-10 h-80 w-80 rounded-full bg-violet-600/15 blur-[100px]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-size-[3rem_3rem]" />

        {/* Brand Logo */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl bg-linear-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
              <Gamepad2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">
              Topup<span className="text-indigo-400">Game</span>
            </span>
          </Link>
          
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>{badge}</span>
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 my-12 lg:my-0 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-800/70 border border-slate-700/60 text-slate-300 text-xs font-medium mb-6">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Proses Otomatis 24/7</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
            {title}
          </h1>
          <p className="mt-4 text-slate-400 text-base leading-relaxed">
            {subtitle}
          </p>

          {/* Value Props */}
          <div className="mt-10 grid sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-sm flex items-start gap-3">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 mt-0.5">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-200">Kilat & Otomatis</h4>
                <p className="text-xs text-slate-400 mt-0.5">Item langsung masuk ke ID game setelah pembayaran sukses.</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-sm flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 mt-0.5">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-200">100% Legal & Safe</h4>
                <p className="text-xs text-slate-400 mt-0.5">Transaksi resmi & terenkripsi tanpa risiko banned akun.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500 border-t border-slate-800/60 pt-6">
          <p>© {new Date().getFullYear()} TopupGame. Hak cipta dilindungi.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <Link href="/" className="hover:text-indigo-400 transition-colors">Beranda</Link>
            <span>•</span>
            <span className="text-emerald-400 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
              Server Normal
            </span>
          </div>
        </div>
      </div>

      {/* Right Column - Form Container */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16 relative bg-[#090D16]">
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-112.5 w-112.5 rounded-full bg-indigo-500/5 blur-[120px]" />
        
        <div className="w-full max-w-md relative z-10">
          {children}
        </div>
      </div>
    </div>
  );
}