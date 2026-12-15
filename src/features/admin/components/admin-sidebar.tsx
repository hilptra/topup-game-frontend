'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Gamepad2,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  Receipt,
  ScrollText,
  Store,
  Users,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useAuth, useLogoutAction } from '@/features/auth/hooks/use-auth';

interface NavItem {
  key: string;
  label: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  comingSoon?: boolean;
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { key: 'games', label: 'Games', href: '/admin/games', icon: Gamepad2 },
  { key: 'products', label: 'Products', href: '/admin/products', icon: Package },
  { key: 'orders', label: 'Orders', href: '/admin/orders', icon: Receipt },
  { key: 'payments', label: 'Payments', href: '/admin/payments', icon: CreditCard },
  { key: 'top-ups', label: 'Top-Up Transactions', href: '/admin/top-ups', icon: Activity },
  { key: 'users', label: 'Users', href: '/admin/users', icon: Users },
  { key: 'audit-logs', label: 'Audit Logs', href: '/admin/audit-logs', icon: ScrollText },
];

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile?: () => void;
  isMobile?: boolean;
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  onCloseMobile,
  isMobile = false,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { isLoggingOut, handleLogout } = useLogoutAction(onCloseMobile);

  return (
    <aside
      aria-label="Navigasi Admin"
      className={`flex h-full flex-col border-r border-border bg-surface/95 transition-[width] duration-200 ${
        isMobile ? 'w-72' : collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        <Link
          href="/admin"
          onClick={onCloseMobile}
          className="flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-glow-primary">
            <Gamepad2 className="h-5 w-5" aria-hidden="true" />
          </span>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-foreground">
                Topup<span className="text-cyan-400">Admin</span>
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                Control Center
              </p>
            </div>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup menu admin"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface-elevated text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface-elevated text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.href
            ? pathname === item.href ||
              (item.href !== '/admin' && pathname.startsWith(item.href))
            : false;

          if (item.comingSoon || !item.href) {
            return (
              <div
                key={item.key}
                title={collapsed && !isMobile ? `${item.label} (Coming Soon)` : undefined}
                aria-disabled="true"
                className={`flex min-h-10 items-center justify-between rounded-xl px-3 py-2 text-sm text-muted-foreground/75 ${
                  collapsed && !isMobile ? 'justify-center px-2' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 text-slate-500" />
                  {(!collapsed || isMobile) && (
                    <span className="truncate font-medium">{item.label}</span>
                  )}
                </div>
                {(!collapsed || isMobile) && (
                  <Badge variant="neutral" className="shrink-0 px-2 py-0.5 text-[10px]">
                    Soon
                  </Badge>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.key}
              href={item.href}
              onClick={onCloseMobile}
              aria-current={isActive ? 'page' : undefined}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`flex min-h-10 items-center gap-3 rounded-xl border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                collapsed && !isMobile ? 'justify-center px-2' : ''
              } ${
                isActive
                  ? 'border-indigo-400/50 bg-indigo-500/15 text-white'
                  : 'border-transparent text-slate-300 hover:bg-surface-elevated hover:text-white'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
              {(!collapsed || isMobile) && (
                <span className="truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-border p-3">
        {(!collapsed || isMobile) && user && (
          <div className="rounded-xl border border-border/80 bg-background/60 px-3 py-2">
            <p className="truncate text-xs font-semibold text-foreground">
              {user.name}
            </p>
            <p className="truncate text-[11px] text-cyan-400">
              Administrator
            </p>
          </div>
        )}

        <Link
          href="/"
          onClick={onCloseMobile}
          title={collapsed && !isMobile ? 'Kembali ke Katalog' : undefined}
          className={`flex min-h-10 items-center gap-2.5 rounded-xl border border-border-strong/80 bg-surface-elevated px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
            collapsed && !isMobile ? 'justify-center px-2' : ''
          }`}
        >
          <Store className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
          {(!collapsed || isMobile) && <span>Kembali ke Katalog</span>}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          aria-busy={isLoggingOut}
          title={collapsed && !isMobile ? 'Logout' : undefined}
          className={`flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-border-strong/80 bg-background/50 px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-50 ${
            collapsed && !isMobile ? 'justify-center px-2' : ''
          }`}
        >
          {isLoggingOut ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
