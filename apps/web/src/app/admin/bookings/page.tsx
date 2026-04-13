'use client';
import { useState, useEffect, useCallback } from 'react';
import { Download, Search, Filter, RefreshCw } from 'lucide-react';
import { getAllBookings, updateBookingStatus } from '@/lib/firebase/firestore';
import { formatCurrency, formatShortDate } from '@/lib/utils/formatters';
import type { Booking } from '@serendib/shared';
import { cn } from '@/lib/utils/cn';

const STATUSES = ['all', 'pending', 'confirmed', 'deposit_paid', 'fully_paid', 'completed', 'cancelled'] as const;
type StatusFilter = typeof STATUSES[number];

const STATUS_STYLES: Record<string, string> = {
  pending:      'bg-amber-100 text-amber-700',
  confirmed:    'bg-green-100 text-green-700',
  deposit_paid: 'bg-blue-100 text-blue-700',
  fully_paid:   'bg-forest-50 text-forest-600',
  cancelled:    'bg-red-100 text-red-600',
  completed:    'bg-sand-100 text-sand-700',
  refunded:     'bg-purple-100 text-purple-700',
};

function exportCSV(bookings: Booking[]) {
  const headers = ['Ref', 'First Name', 'Last Name', 'Email', 'Phone', 'Package', 'Travel Date', 'Adults', 'Children', 'Total (USD)', 'Status', 'Created'];
  const rows = bookings.map(b => [
    b.bookingRef ?? '',
    b.contactDetails?.firstName ?? '',
    b.contactDetails?.lastName ?? '',
    b.contactDetails?.email ?? '',
    b.contactDetails?.phone ?? '',
    b.packageTitle ?? '',
    b.travelDate ? formatShortDate(new Date(((b.travelDate as unknown as { seconds: number })?.seconds ?? 0) * 1000)) : '',
    b.travelers?.adults ?? 0,
    b.travelers?.children ?? 0,
    (b.priceBreakdown?.total ?? 0).toFixed(2),
    b.status ?? '',
    b.createdAt ? formatShortDate(new Date(((b.createdAt as unknown as { seconds: number })?.seconds ?? 0) * 1000)) : '',
  ]);

  const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `serendib-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState<StatusFilter>('all');
  const [search,   setSearch]   = useState('');
  const [updating, setUpdating] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const b = await getAllBookings();
      setBookings(b);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = bookings
    .filter(b => filter === 'all' || b.status === filter)
    .filter(b => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        b.bookingRef?.toLowerCase().includes(q) ||
        b.contactDetails?.firstName?.toLowerCase().includes(q) ||
        b.contactDetails?.lastName?.toLowerCase().includes(q) ||
        b.contactDetails?.email?.toLowerCase().includes(q) ||
        b.packageTitle?.toLowerCase().includes(q)
      );
    });

  async function changeStatus(id: string, status: string) {
    setUpdating(id);
    try {
      await updateBookingStatus(id, status);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: status as Booking['status'] } : b));
    } catch {
      alert('Failed to update status');
    } finally {
      setUpdating(null);
    }
  }

  const counts = STATUSES.reduce<Record<string, number>>((acc, s) => {
    acc[s] = s === 'all' ? bookings.length : bookings.filter(b => b.status === s).length;
    return acc;
  }, {});

  return (
    <div className="p-6 lg:p-8 max-w-[1400px]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-sand-900">Bookings</h1>
          <p className="text-sand-500 text-sm mt-0.5">{bookings.length} total bookings</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="h-9 w-9 flex items-center justify-center rounded-xl bg-white border border-sand-200 text-sand-500 hover:text-sand-900 hover:border-sand-300 transition-all">
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          </button>
          <button
            onClick={() => exportCSV(filtered)}
            className="btn-primary btn-sm flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-sand-400" />
        <input
          type="text"
          placeholder="Search by name, email, ref, package..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sand-200 bg-white text-sm text-sand-900 placeholder:text-sand-400 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
        />
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 mb-6 bg-white rounded-xl p-1 border border-sand-200 overflow-x-auto scrollbar-hide">
        {STATUSES.map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={cn(
              'flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition-all',
              filter === status
                ? 'bg-forest-600 text-white shadow-sm'
                : 'text-sand-500 hover:text-sand-900 hover:bg-sand-50'
            )}
          >
            {status.replace('_', ' ')}
            <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-bold',
              filter === status ? 'bg-white/20 text-white' : 'bg-sand-100 text-sand-500'
            )}>
              {counts[status] ?? 0}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1,2,3,4,5].map(i => <div key={i} className="h-16 bg-white rounded-xl border border-sand-200 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-sand-200 py-16 text-center">
          <Filter className="h-10 w-10 mx-auto mb-3 text-sand-300" />
          <p className="text-sand-500 font-medium">No bookings found</p>
          <p className="text-sand-400 text-sm mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-sand-200 overflow-hidden shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-sand-50 border-b border-sand-200">
                  {['Ref', 'Guest', 'Package', 'Travel Date', 'Pax', 'Total', 'Status', 'Update Status'].map(h => (
                    <th key={h} className="text-left px-5 py-3.5 text-xs font-bold text-sand-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {filtered.map(booking => (
                  <tr key={booking.id} className="hover:bg-sand-50 transition-colors">
                    <td className="px-5 py-4">
                      <span className="text-xs font-mono font-bold text-forest-600">{booking.bookingRef}</span>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-sand-900">{booking.contactDetails?.firstName} {booking.contactDetails?.lastName}</p>
                      <p className="text-xs text-sand-400">{booking.contactDetails?.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-sand-800 max-w-[200px] truncate">{booking.packageTitle}</p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="text-sm text-sand-500">
                        {booking.travelDate
                          ? formatShortDate(new Date(((booking.travelDate as unknown as { seconds: number })?.seconds ?? 0) * 1000))
                          : '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-sand-600">
                        {(booking.travelers?.adults ?? 0) + (booking.travelers?.children ?? 0)}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="text-sm font-bold text-sand-900">{formatCurrency(booking.priceBreakdown?.total ?? 0)}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={cn('px-2.5 py-1 rounded-full text-xs font-semibold capitalize whitespace-nowrap', STATUS_STYLES[booking.status] ?? 'bg-sand-100 text-sand-600')}>
                        {booking.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={booking.status}
                        disabled={updating === booking.id}
                        onChange={e => changeStatus(booking.id, e.target.value)}
                        className="text-xs rounded-lg border border-sand-200 bg-white text-sand-800 px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-forest-400 disabled:opacity-50"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="deposit_paid">Deposit Paid</option>
                        <option value="fully_paid">Fully Paid</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 border-t border-sand-100 bg-sand-50 text-xs text-sand-400">
            Showing {filtered.length} of {bookings.length} bookings
          </div>
        </div>
      )}
    </div>
  );
}
