'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Package, CalendarCheck, Users, BarChart3, MessageSquare, TrendingUp, ChevronRight, LogOut, Menu, X, PenSquare } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { signOut } from '@/lib/firebase/auth';
import { cn } from '@/lib/utils/cn';

const NAV = [
  { href: '/admin',           label: 'Dashboard',  icon: LayoutDashboard, exact: true },
  { href: '/admin/packages',  label: 'Packages',   icon: Package },
  { href: '/admin/bookings',  label: 'Bookings',   icon: CalendarCheck },
  { href: '/admin/leads',     label: 'Leads',      icon: TrendingUp },
  { href: '/admin/users',     label: 'Users',      icon: Users },
  { href: '/admin/analytics', label: 'Analytics',  icon: BarChart3 },
  { href: '/admin/chats',     label: 'Live Chats', icon: MessageSquare },
  { href: '/admin/content',   label: 'Content',    icon: PenSquare },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, isAdmin } = useAuth();
  const router   = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) router.push('/login?redirect=/admin');
  }, [user, profile, loading, isAdmin, router]);

  if (loading || !user || !isAdmin) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <div className="h-9 w-9 rounded-full border-2 border-forest-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  const Sidebar = () => (
    <aside className="w-60 shrink-0 bg-sand-950 flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center shadow-sm shrink-0">
            <span className="text-white font-extrabold text-sm leading-none">S</span>
          </div>
          <div className="leading-none">
            <p className="font-bold text-white text-sm leading-none">Serendib</p>
            <p className="text-[9px] font-semibold tracking-[0.18em] uppercase text-forest-400 leading-none mt-0.5">Admin</p>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                'flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150',
                active
                  ? 'bg-forest-600 text-white'
                  : 'text-white/50 hover:text-white hover:bg-white/8'
              )}
            >
              <div className="flex items-center gap-3">
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {label}
              </div>
              {active && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* User + sign out */}
      <div className="px-3 py-4 border-t border-white/8 space-y-0.5">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl">
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {profile?.displayName?.[0]?.toUpperCase() ?? 'A'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{profile?.displayName}</p>
            <p className="text-[10px] text-forest-400 capitalize">{profile?.role?.replace('_', ' ')}</p>
          </div>
        </div>
        <button
          onClick={async () => { await signOut(); router.push('/'); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/12 transition-all"
        >
          <LogOut className="h-[18px] w-[18px]" />
          Sign Out
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-sand-50 flex">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col fixed top-0 left-0 bottom-0 z-40 w-60">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
          <div className="fixed top-0 left-0 bottom-0 z-50 w-60 lg:hidden">
            <Sidebar />
          </div>
        </>
      )}

      {/* Main */}
      <div className="flex-1 lg:pl-60 flex flex-col min-h-screen">
        {/* Mobile topbar */}
        <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-sand-950 border-b border-white/8">
          <button onClick={() => setSidebarOpen(true)} className="text-white/70 hover:text-white">
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-white font-bold text-sm">Serendib Admin</span>
          <div className="w-5" />
        </div>

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
