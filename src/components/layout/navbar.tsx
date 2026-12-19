'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Loader2,
  LogOut,
  Menu,
  Receipt,
  Shield,
  User as UserIcon,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand/brand-logo';
import { useAuth, useLogoutAction } from '@/features/auth/hooks/use-auth';

export function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);

  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);
  const { isLoggingOut, handleLogout } = useLogoutAction(closeMobileMenu);

  useEffect(() => {
    const updateScrollState = () => {
      setIsScrolled(window.scrollY > 8);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
    };
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        mobileToggleRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        headerRef.current &&
        target instanceof Node &&
        !headerRef.current.contains(target)
      ) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isMobileMenuOpen]);

  const isCatalogActive = pathname === '/' || pathname.startsWith('/games');
  const isOrdersActive = pathname.startsWith('/orders');
  const isProfileActive = pathname === '/profile';

  const showSolidHeader = isScrolled || isMobileMenuOpen;

  return (
    <header
      ref={headerRef}
      data-scrolled={isScrolled ? 'true' : 'false'}
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter,box-shadow] duration-300 ${
        showSolidHeader
          ? 'border-border/90 bg-background/88 backdrop-blur-md shadow-[0_8px_24px_-12px_rgba(2,6,23,0.75)]'
          : 'border-transparent bg-transparent backdrop-blur-none shadow-none'
      }`}
    >
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <div className="flex items-center gap-7">
          <Link
            href="/"
            onClick={closeMobileMenu}
            className="group flex items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <BrandLogo size="md" />
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            <Link
              href="/"
              aria-current={isCatalogActive ? 'page' : undefined}
              className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                isCatalogActive
                  ? 'bg-surface-elevated text-white border border-border-strong/70'
                  : 'text-muted-foreground hover:bg-surface hover:text-foreground'
              }`}
            >
              Katalog Game
            </Link>

            {isAuthenticated && user && (
              <Link
                href="/orders"
                aria-current={isOrdersActive ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  isOrdersActive
                    ? 'bg-surface-elevated text-white border border-border-strong/70'
                    : 'text-muted-foreground hover:bg-surface hover:text-foreground'
                }`}
              >
                <Receipt className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                <span>Pesanan Saya</span>
              </Link>
            )}

            {isAuthenticated && user?.role === 'admin' && (
              <Link
                href="/admin"
                aria-current={pathname.startsWith('/admin') ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  pathname.startsWith('/admin')
                    ? 'bg-surface-elevated text-white border border-border-strong/70'
                    : 'text-muted-foreground hover:bg-surface hover:text-foreground'
                }`}
              >
                <Shield className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                <span>Admin Panel</span>
              </Link>
            )}
          </div>
        </div>

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {isLoading ? (
            <div
              aria-hidden="true"
              className="h-9 w-40 animate-pulse rounded-xl bg-surface-elevated"
            />
          ) : isAuthenticated && user ? (
            <>
              <Link
                href="/profile"
                aria-current={isProfileActive ? 'page' : undefined}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  isProfileActive
                    ? 'border-indigo-400/60 bg-indigo-500/15 text-white'
                    : 'border-border-strong/80 bg-surface text-slate-100 hover:border-indigo-400/50 hover:bg-surface-elevated'
                }`}
              >
                <UserIcon className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                <span className="max-w-36 truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                aria-busy={isLoggingOut}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-strong/80 bg-surface px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoggingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-surface-elevated hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-[0_6px_18px_-4px_rgba(99,102,241,0.45)] transition-all hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                Daftar
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          ref={mobileToggleRef}
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-haspopup="true"
          aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-slate-200 transition-colors hover:bg-surface-elevated hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 md:hidden"
        >
          {isMobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-surface px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={closeMobileMenu}
              aria-current={isCatalogActive ? 'page' : undefined}
              className={`flex min-h-11 items-center rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                isCatalogActive
                  ? 'bg-surface-elevated text-white border border-border-strong/70'
                  : 'text-muted-foreground hover:bg-surface-elevated hover:text-white'
              }`}
            >
              Katalog Game
            </Link>

            {isAuthenticated && user && (
              <Link
                href="/orders"
                onClick={closeMobileMenu}
                aria-current={isOrdersActive ? 'page' : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  isOrdersActive
                    ? 'bg-surface-elevated text-white border border-border-strong/70'
                    : 'text-muted-foreground hover:bg-surface-elevated hover:text-white'
                }`}
              >
                <Receipt className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                <span>Pesanan Saya</span>
              </Link>
            )}

            {isAuthenticated && user?.role === 'admin' && (
              <Link
                href="/admin"
                onClick={closeMobileMenu}
                aria-current={pathname.startsWith('/admin') ? 'page' : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  pathname.startsWith('/admin')
                    ? 'bg-surface-elevated text-white border border-border-strong/70'
                    : 'text-muted-foreground hover:bg-surface-elevated hover:text-white'
                }`}
              >
                <Shield className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                <span>Admin Panel</span>
              </Link>
            )}

            {isLoading ? (
              <div
                aria-hidden="true"
                className="mt-2 h-11 w-full animate-pulse rounded-xl bg-surface-elevated"
              />
            ) : isAuthenticated && user ? (
              <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
                <Link
                  href="/profile"
                  onClick={closeMobileMenu}
                  aria-current={isProfileActive ? 'page' : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                    isProfileActive
                      ? 'border-indigo-400/60 bg-indigo-500/15 text-white'
                      : 'border-border-strong/80 bg-background/60 text-slate-100'
                  }`}
                >
                  <UserIcon className="h-4 w-4 shrink-0 text-indigo-400" aria-hidden="true" />
                  <span className="truncate">{user.name} (Profil)</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  aria-busy={isLoggingOut}
                  className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-strong/80 bg-background/40 px-3.5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoggingOut ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2.5 border-t border-border pt-3">
                <Link
                  href="/login"
                  onClick={closeMobileMenu}
                  className="flex min-h-11 items-center justify-center rounded-xl border border-border-strong bg-background/50 px-3 py-2.5 text-center text-sm font-medium text-slate-200 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={closeMobileMenu}
                  className="flex min-h-11 items-center justify-center rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 px-3 py-2.5 text-center text-sm font-semibold text-white hover:from-indigo-400 hover:to-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
