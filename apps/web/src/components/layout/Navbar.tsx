'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, User, LogOut, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { signOut } from '@/lib/firebase/auth';
import { cn } from '@/lib/utils/cn';

const NAV_LINKS = [
  { href: '/packages',     label: 'Packages' },
  { href: '/destinations', label: 'Destinations' },
  { href: '/about',        label: 'About' },
  { href: '/contact',      label: 'Contact' },
];

export function Navbar() {
  const [scrolled, setScrolled]         = useState(false);
  const [mobileOpen, setMobileOpen]     = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const pathname = usePathname();
  const router   = useRouter();
  const { user, profile, isAdmin } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); setUserMenuOpen(false); }, [pathname]);

  const handleSignOut = async () => { await signOut(); router.push('/'); };

  const isHome   = pathname === '/';
  const showPill = scrolled || !isHome;

  return (
    <>
      <motion.div
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-4"
      >
        <div className={cn(
          'w-full max-w-6xl transition-all duration-500',
          showPill ? 'navbar-glass rounded-2xl px-5 py-2.5' : 'bg-transparent px-2 py-2.5'
        )}>
          <div className="flex items-center justify-between gap-4">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center shadow-sm group-hover:shadow-glow transition-all">
                <span className="text-white font-extrabold text-sm leading-none">S</span>
              </div>
              <div className="leading-none">
                <span className={cn('font-bold text-base leading-none block transition-colors', showPill ? 'text-sand-900' : 'text-white')}>
                  Serendib
                </span>
                <span className={cn('text-[9px] font-semibold tracking-[0.18em] uppercase leading-none transition-colors', showPill ? 'text-forest-500' : 'text-white/60')}>
                  Travel
                </span>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-0.5">
              {NAV_LINKS.map(({ href, label }) => {
                const active = pathname === href || pathname.startsWith(href + '/');
                return (
                  <Link key={href} href={href} className={cn(
                    'px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200',
                    active
                      ? showPill ? 'text-forest-600 bg-forest-50' : 'text-white bg-white/15'
                      : showPill ? 'text-sand-600 hover:text-sand-900 hover:bg-sand-100' : 'text-white/80 hover:text-white hover:bg-white/12'
                  )}>
                    {label}
                  </Link>
                );
              })}
            </nav>

            {/* Right */}
            <div className="flex items-center gap-2">
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className={cn('flex items-center gap-2 px-2.5 py-1.5 rounded-xl transition-all', showPill ? 'hover:bg-sand-100' : 'hover:bg-white/12')}
                  >
                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center text-white text-xs font-bold">
                      {profile?.displayName?.[0]?.toUpperCase() ?? 'T'}
                    </div>
                    <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', userMenuOpen && 'rotate-180', showPill ? 'text-sand-500' : 'text-white/60')} />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-lift border border-sand-200 overflow-hidden"
                      >
                        <div className="px-4 py-3 border-b border-sand-100">
                          <p className="text-sm font-bold text-sand-900">{profile?.displayName}</p>
                          <p className="text-xs text-muted-content truncate">{user.email}</p>
                        </div>
                        <div className="py-1">
                          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-2.5 text-sm text-sand-800 hover:bg-sand-50 transition-colors">
                            <User className="h-4 w-4 text-sand-400" />My Dashboard
                          </Link>
                          {isAdmin && (
                            <Link href="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm text-forest-600 hover:bg-forest-50 transition-colors">
                              <Shield className="h-4 w-4" />Admin Panel
                            </Link>
                          )}
                          <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
                            <LogOut className="h-4 w-4" />Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <Link href="/login" className={cn('px-4 py-1.5 rounded-lg text-sm font-semibold transition-all', showPill ? 'text-sand-600 hover:text-sand-900 hover:bg-sand-100' : 'text-white/80 hover:text-white hover:bg-white/12')}>
                    Sign In
                  </Link>
                  <Link href="/signup" className="btn-primary btn-sm">Get Started</Link>
                </div>
              )}

              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className={cn('md:hidden h-9 w-9 flex items-center justify-center rounded-xl transition-all', showPill ? 'text-sand-700 hover:bg-sand-100' : 'text-white hover:bg-white/12')}
                aria-label="Menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="fixed top-[76px] left-4 right-4 z-40 bg-white rounded-2xl shadow-lift border border-sand-100 overflow-hidden"
          >
            <div className="p-3 space-y-0.5">
              {NAV_LINKS.map(({ href, label }) => (
                <Link key={href} href={href} className={cn(
                  'block px-4 py-3 rounded-xl text-sm font-semibold transition-all',
                  pathname === href ? 'text-forest-600 bg-forest-50' : 'text-sand-700 hover:text-sand-900 hover:bg-sand-50'
                )}>
                  {label}
                </Link>
              ))}
              {!user && (
                <div className="pt-2 pb-1 flex flex-col gap-2 border-t border-sand-100 mt-2">
                  <Link href="/login"  className="btn-outline btn-md w-full justify-center">Sign In</Link>
                  <Link href="/signup" className="btn-primary btn-md w-full justify-center">Get Started</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(mobileOpen || userMenuOpen) && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-30 bg-black/10 md:hidden"
            onClick={() => { setMobileOpen(false); setUserMenuOpen(false); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
