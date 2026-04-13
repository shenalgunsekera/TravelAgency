'use client';
import { useState, useEffect } from 'react';
import { Download, TrendingUp, DollarSign, Star, CalendarCheck, Users, RefreshCw } from 'lucide-react';
import { getAllBookings, getPackages, getAllUsers } from '@/lib/firebase/firestore';
import { formatCurrency, formatShortDate } from '@/lib/utils/formatters';
import type { Booking, TravelPackage, UserProfile } from '@serendib/shared';
import { cn } from '@/lib/utils/cn';

function exportAnalyticsCSV(bookings: Booking[], packages: TravelPackage[]) {
  const packageCounts = bookings.reduce<Record<string, number>>((acc, b) => {
    acc[b.packageId] = (acc[b.packageId] ?? 0) + 1;
    return acc;
  }, {});
  const packageRevenue = bookings.reduce<Record<string, number>>((acc, b) => {
    acc[b.packageId] = (acc[b.packageId] ?? 0) + (b.priceBreakdown?.total ?? 0);
    return acc;
  }, {});

  const headers = ['Package', 'Category', 'Bookings', 'Revenue (USD)', 'Rating', 'Reviews', 'Avg Price', 'Status'];
  const rows = packages.map(p => [
    p.title,
    p.category?.join(', ') ?? '',
    packageCounts[p.id] ?? 0,
    (packageRevenue[p.id] ?? 0).toFixed(2),
    p.rating?.toFixed(1) ?? '',
    p.reviewCount ?? 0,
    p.basePrice ?? 0,
    p.active ? 'Active' : 'Draft',
  ]);
  const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `serendib-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const STATUS_BAR_COLORS: Record<string, string> = {
  pending:      'bg-amber-400',
  confirmed:    'bg-green-500',
  deposit_paid: 'bg-blue-500',
  fully_paid:   'bg-forest-500',
  completed:    'bg-sand-500',
  cancelled:    'bg-red-500',
  refunded:     'bg-purple-400',
};

export default function AdminAnalyticsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [users,    setUsers]    = useState<UserProfile[]>([]);
  const [loading,  setLoading]  = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [b, p, u] = await Promise.all([getAllBookings(), getPackages(), getAllUsers(200)]);
      setBookings(b);
      setPackages(p);
      setUsers(u);
    } catch {
      // data stays empty
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const totalRevenue   = bookings.reduce((s, b) => s + (b.priceBreakdown?.total ?? 0), 0);
  const avgBooking     = bookings.length > 0 ? totalRevenue / bookings.length : 0;
  const avgRating      = packages.length > 0 ? packages.reduce((s, p) => s + p.rating, 0) / packages.length : 0;
  const completedRev   = bookings.filter(b => ['completed','fully_paid'].includes(b.status)).reduce((s, b) => s + (b.priceBreakdown?.total ?? 0), 0);

  const statusBreakdown = bookings.reduce<Record<string, number>>((acc, b) => {
    acc[b.status] = (acc[b.status] ?? 0) + 1;
    return acc;
  }, {});

  const packageCounts = bookings.reduce<Record<string, number>>((acc, b) => {
    acc[b.packageId] = (acc[b.packageId] ?? 0) + 1;
    return acc;
  }, {});
  const packageRevenue = bookings.reduce<Record<string, number>>((acc, b) => {
    acc[b.packageId] = (acc[b.packageId] ?? 0) + (b.priceBreakdown?.total ?? 0);
    return acc;
  }, {});

  const topPackages = packages
    .map(p => ({ ...p, bookingCount: packageCounts[p.id] ?? 0, totalRevenue: packageRevenue[p.id] ?? 0 }))
    .sort((a, b) => b.bookingCount - a.bookingCount || b.rating - a.rating)
    .slice(0, 8);

  const STATS = [
    { label: 'Total Revenue',    value: formatCurrency(totalRevenue),  icon: DollarSign,    color: 'bg-forest-50 text-forest-600' },
    { label: 'Confirmed Revenue',value: formatCurrency(completedRev),  icon: TrendingUp,    color: 'bg-green-50 text-green-600'   },
    { label: 'Avg Booking Value',value: formatCurrency(avgBooking),    icon: CalendarCheck, color: 'bg-gold-50 text-gold-600'     },
    { label: 'Avg Package Rating',value: avgRating ? `${avgRating.toFixed(2)} ★` : '—', icon: Star, color: 'bg-amber-50 text-amber-600' },
    { label: 'Total Bookings',   value: bookings.length.toString(),    icon: CalendarCheck, color: 'bg-blue-50 text-blue-600'     },
    { label: 'Registered Users', value: users.length.toString(),       icon: Users,         color: 'bg-purple-50 text-purple-600' },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-[1400px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-sand-900">Analytics</h1>
          <p className="text-sand-500 text-sm mt-0.5">Performance overview and insights</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="h-9 w-9 flex items-center justify-center rounded-xl bg-white border border-sand-200 text-sand-500 hover:text-sand-900 transition-all">
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          </button>
          <button onClick={() => exportAnalyticsCSV(bookings, packages)} className="btn-primary btn-sm flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {STATS.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-sand-200 p-4 shadow-soft">
            <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center mb-3', color)}>
              <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
            </div>
            {loading
              ? <div className="h-7 w-20 bg-sand-100 rounded-lg animate-pulse mb-1" />
              : <p className="text-xl font-bold text-sand-900 mb-0.5">{value}</p>
            }
            <p className="text-xs text-sand-400 leading-tight">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Booking status breakdown */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6 shadow-soft">
          <h2 className="font-bold text-sand-900 mb-5">Booking Status Breakdown</h2>
          {bookings.length === 0 ? (
            <p className="text-sand-400 text-sm text-center py-8">No bookings data yet</p>
          ) : (
            <div className="space-y-4">
              {Object.entries(statusBreakdown)
                .sort((a, b) => b[1] - a[1])
                .map(([status, count]) => {
                  const pct = Math.round((count / bookings.length) * 100);
                  return (
                    <div key={status}>
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-sm font-semibold text-sand-700 capitalize">{status.replace('_', ' ')}</span>
                        <span className="text-sm font-bold text-sand-900">{count} <span className="text-xs font-normal text-sand-400">({pct}%)</span></span>
                      </div>
                      <div className="h-2 bg-sand-100 rounded-full overflow-hidden">
                        <div
                          className={cn('h-full rounded-full transition-all duration-700', STATUS_BAR_COLORS[status] ?? 'bg-sand-400')}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        {/* Top packages */}
        <div className="bg-white rounded-2xl border border-sand-200 shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-sand-100 flex items-center justify-between">
            <h2 className="font-bold text-sand-900">Top Packages by Bookings</h2>
          </div>
          <div className="divide-y divide-sand-100">
            {(loading ? Array(6).fill(null) : topPackages).map((pkg, i) => (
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
                      <p className="text-xs text-sand-400">★ {pkg.rating?.toFixed(1)} · {pkg.durationDays}d</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-sand-900">{pkg.bookingCount} bookings</p>
                      <p className="text-xs text-sand-400">{formatCurrency(pkg.totalRevenue)} rev</p>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monthly revenue trend — simple bar chart using CSS */}
      {bookings.length > 0 && (
        <div className="mt-6 bg-white rounded-2xl border border-sand-200 p-6 shadow-soft">
          <h2 className="font-bold text-sand-900 mb-5">Revenue by Month</h2>
          <MonthlyRevenueChart bookings={bookings} />
        </div>
      )}
    </div>
  );
}

function MonthlyRevenueChart({ bookings }: { bookings: Booking[] }) {
  const monthly = bookings.reduce<Record<string, number>>((acc, b) => {
    const ts = (b.createdAt as unknown as { seconds: number })?.seconds;
    if (!ts) return acc;
    const d   = new Date(ts * 1000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    acc[key]  = (acc[key] ?? 0) + (b.priceBreakdown?.total ?? 0);
    return acc;
  }, {});

  const sorted = Object.entries(monthly).sort(([a], [b]) => a.localeCompare(b)).slice(-12);
  if (sorted.length === 0) return <p className="text-sand-400 text-sm text-center py-6">No data yet</p>;

  const max = Math.max(...sorted.map(([, v]) => v), 1);

  return (
    <div className="flex items-end gap-2 h-40">
      {sorted.map(([month, rev]) => {
        const pct = (rev / max) * 100;
        const label = new Date(month + '-01').toLocaleDateString('en', { month: 'short', year: '2-digit' });
        return (
          <div key={month} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
            <span className="text-[10px] text-sand-500 font-semibold hidden sm:block">{formatCurrency(rev).replace('$', '$')}</span>
            <div className="w-full rounded-t-lg bg-gradient-to-t from-forest-600 to-forest-400 transition-all duration-700" style={{ height: `${Math.max(pct, 4)}%` }} />
            <span className="text-[10px] text-sand-400 whitespace-nowrap">{label}</span>
          </div>
        );
      })}
    </div>
  );
}
