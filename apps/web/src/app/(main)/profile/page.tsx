'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getUserBookings } from '@/lib/firebase/firestore';
import { formatCurrency } from '@/lib/utils/formatters';
import { CalendarCheck, MapPin, Star, Package, ChevronRight, Clock, CheckCircle2, XCircle, Loader2, LogOut } from 'lucide-react';
import type { Booking } from '@serendib/shared';
import { cn } from '@/lib/utils/cn';
import Link from 'next/link';
import { signOut } from '@/lib/firebase/auth';

const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; classes: string }> = {
  pending:   { label: 'Pending',   icon: Clock,        classes: 'bg-amber-50 text-amber-700 border-amber-200' },
  confirmed: { label: 'Confirmed', icon: CheckCircle2, classes: 'bg-green-50 text-green-700 border-green-200' },
  completed: { label: 'Completed', icon: Star,         classes: 'bg-blue-50 text-blue-700 border-blue-200' },
  cancelled: { label: 'Cancelled', icon: XCircle,      classes: 'bg-red-50 text-red-600 border-red-200' },
};

export default function ProfilePage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push('/login?redirect=/dashboard');
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    getUserBookings(user.uid).then(b => { setBookings(b); setBookingsLoading(false); });
  }, [user]);

  if (loading || !user) return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="h-7 w-7 text-sand-400 animate-spin" />
    </div>
  );

  const totalSpent = bookings.reduce((s, b) => s + (b.priceBreakdown?.total || 0), 0);
  const initials = profile?.displayName?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'T';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      {/* Profile header */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-forest-600 flex items-center justify-center text-white text-xl font-bold shrink-0">
            {initials}
          </div>
          <div>
            <h1 className="text-xl font-bold text-sand-900">{profile?.displayName || 'Traveler'}</h1>
            <p className="text-sm text-sand-400">{user.email}</p>
          </div>
        </div>
        <button
          onClick={async () => { await signOut(); router.push('/'); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-sand-200 text-sand-500 text-sm font-medium hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-all"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { label: 'Total Bookings', value: profile?.totalBookings ?? bookings.length },
          { label: 'Total Spent',    value: formatCurrency(totalSpent) },
          { label: 'Countries',      value: '1' },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-2xl border border-sand-200 p-5 text-center">
            <p className="text-2xl font-bold text-sand-900">{value}</p>
            <p className="text-xs text-sand-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Bookings */}
      <div className="bg-white rounded-2xl border border-sand-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-sand-100">
          <h2 className="font-bold text-sand-900">My Bookings</h2>
          <Link href="/packages" className="flex items-center gap-1 text-sm font-semibold text-forest-600 hover:text-forest-700">
            Explore more <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {bookingsLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 text-sand-300 animate-spin" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="flex flex-col items-center py-16 px-6 text-center">
            <CalendarCheck className="h-10 w-10 text-sand-300 mb-3" />
            <p className="font-medium text-sand-600 mb-1">No bookings yet</p>
            <p className="text-sm text-sand-400 mb-5">Start your Sri Lanka adventure today</p>
            <Link href="/packages" className="btn-primary btn-sm">Explore Packages</Link>
          </div>
        ) : (
          <div className="divide-y divide-sand-100">
            {bookings.map(booking => {
              const status = STATUS_CONFIG[booking.status] || STATUS_CONFIG.pending;
              const StatusIcon = status.icon;
              return (
                <div key={booking.id} className="px-6 py-4 flex items-center gap-4 hover:bg-sand-50 transition-colors">
                  <div className="h-10 w-10 rounded-xl bg-forest-50 flex items-center justify-center shrink-0">
                    <Package className="h-5 w-5 text-forest-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sand-900 truncate">{booking.packageTitle}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border', status.classes)}>
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </span>
                      <span className="text-xs text-sand-400 font-mono">{booking.bookingRef}</span>
                    </div>
                  </div>
                  <p className="font-bold text-sand-900 shrink-0">{formatCurrency(booking.priceBreakdown?.total || 0)}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
