'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Package, CalendarCheck, Users, DollarSign, TrendingUp, ArrowUpRight, Clock } from 'lucide-react';
import { getAllBookings, getPackages, getAllUsers } from '@/lib/firebase/firestore';
import { formatCurrency, formatShortDate } from '@/lib/utils/formatters';
import type { Booking, TravelPackage, UserProfile } from '@serendib/shared';
import { cn } from '@/lib/utils/cn';

const STATUS_STYLES: Record<string, string> = {
  pending:      'bg-amber-100 text-amber-700',
  confirmed:    'bg-green-100 text-green-700',
  deposit_paid: 'bg-blue-100 text-blue-700',
  fully_paid:   'bg-forest-50 text-forest-600',
  cancelled:    'bg-red-100 text-red-600',
  completed:    'bg-sand-100 text-sand-700',
  refunded:     'bg-purple-100 text-purple-700',
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize', STATUS_STYLES[status] ?? 'bg-sand-100 text-sand-700')}>
      {status?.replace('_', ' ')}
    </span>
  );
}

export default function AdminDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [users,    setUsers]    = useState<UserProfile[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [b, p, u] = await Promise.all([
          getAllBookings(),
          getPackages(),
          getAllUsers(200),
        ]);
        setBookings(b);
        setPackages(p);
        setUsers(u);
      } catch {
        // data stays empty
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totalRevenue   = bookings.reduce((s, b) => s + (b.priceBreakdown?.total ?? 0), 0);
  const pendingCount   = bookings.filter(b => b.status === 'pending').length;
  const confirmedCount = bookings.filter(b => b.status === 'confirmed').length;
  const activeCount    = packages.filter(p => p.active).length;

  const STATS = [
    {
      label: 'Total Revenue',
      value: formatCurrency(totalRevenue),
      icon: DollarSign,
      sub: `${confirmedCount} confirmed`,
      color: 'bg-forest-50 text-forest-600',
      trend: '+12%',
    },
    {
      label: 'Total Bookings',
      value: bookings.length.toString(),
      icon: CalendarCheck,
      sub: `${pendingCount} pending review`,
      color: 'bg-gold-50 text-gold-600',
      trend: '+8%',
    },
    {
      label: 'Active Packages',
      value: activeCount.toString(),
      icon: Package,
      sub: `${packages.length} total`,
      color: 'bg-forest-50 text-forest-600',
      trend: 'stable',
    },
    {
      label: 'Registered Users',
      value: users.length.toString(),
      icon: Users,
      sub: 'all time',
      color: 'bg-gold-50 text-gold-600',
      trend: '+24%',
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-[1400px]">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-sand-900">Dashboard</h1>
        <p className="text-sand-500 text-sm mt-0.5">Overview of Serendib Travel operations</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {STATS.map(({ label, value, icon: Icon, sub, color, trend }) => (
          <div key={label} className="bg-white rounded-2xl border border-sand-200 p-5 shadow-soft">
            <div className="flex items-start justify-between mb-4">
              <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', color)}>
                <Icon className="h-5 w-5" />
              </div>
              <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full',
                trend.startsWith('+') ? 'text-green-700 bg-green-50' : 'text-sand-500 bg-sand-100'
              )}>{trend}</span>
            </div>
            {loading
              ? <div className="h-8 w-24 bg-sand-100 rounded-lg animate-pulse mb-1" />
              : <p className="text-2xl font-bold text-sand-900 mb-0.5">{value}</p>
            }
            <p className="text-xs text-sand-500">{label}</p>
            <p className="text-xs text-sand-400 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Recent bookings — wider */}
        <div className="xl:col-span-3 bg-white rounded-2xl border border-sand-200 shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-sand-100 flex items-center justify-between">
            <h2 className="font-bold text-sand-900">Recent Bookings</h2>
            <Link href="/admin/bookings" className="text-xs font-semibold text-forest-600 hover:text-forest-700 flex items-center gap-1">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {loading ? (
            <div className="p-6 space-y-3">
              {[1,2,3,4].map(i => <div key={i} className="h-14 bg-sand-50 rounded-xl animate-pulse" />)}
            </div>
          ) : bookings.length === 0 ? (
            <div className="p-12 text-center text-sand-400 text-sm">No bookings yet</div>
          ) : (
            <div className="divide-y divide-sand-100">
              {bookings.slice(0, 6).map(b => (
                <div key={b.id} className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-sand-50 transition-colors">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-sand-900 truncate">
                      {b.contactDetails?.firstName} {b.contactDetails?.lastName}
                    </p>
                    <p className="text-xs text-sand-400 truncate">{b.packageTitle}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-bold text-sand-900 hidden sm:block">{formatCurrency(b.priceBreakdown?.total ?? 0)}</span>
                    <StatusBadge status={b.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top packages */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-sand-200 shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-sand-100 flex items-center justify-between">
            <h2 className="font-bold text-sand-900">Top Packages</h2>
            <Link href="/admin/packages" className="text-xs font-semibold text-forest-600 hover:text-forest-700 flex items-center gap-1">
              Manage <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-sand-100">
            {(loading ? Array(5).fill(null) : packages.slice(0, 5)).map((pkg, i) => (
              <div key={i} className="px-6 py-3.5 flex items-center gap-4">
                {loading ? (
                  <div className="flex-1 h-10 bg-sand-50 rounded-xl animate-pulse" />
                ) : (
                  <>
                    <div className="h-8 w-8 rounded-xl bg-forest-50 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-forest-600">{i + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-sand-900 truncate">{pkg.title}</p>
                      <p className="text-xs text-sand-400">★ {pkg.rating?.toFixed(1)} · {formatCurrency(pkg.basePrice)}</p>
                    </div>
                    <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', pkg.active ? 'bg-green-50 text-green-600' : 'bg-sand-100 text-sand-500')}>
                      {pkg.active ? 'Live' : 'Draft'}
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pending actions banner */}
      {pendingCount > 0 && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-2xl px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-amber-600 shrink-0" />
            <p className="text-sm font-semibold text-amber-800">
              {pendingCount} booking{pendingCount > 1 ? 's' : ''} waiting for confirmation
            </p>
          </div>
          <Link href="/admin/bookings" className="btn-primary btn-sm shrink-0">Review Now</Link>
        </div>
      )}
    </div>
  );
}
