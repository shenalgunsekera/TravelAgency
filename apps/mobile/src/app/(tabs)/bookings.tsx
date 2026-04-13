import { useState, useEffect } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { CalendarCheck, MapPin, Clock, ArrowRight } from 'lucide-react-native';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';
import { getUserBookings } from '@/lib/firebase/firestore';
import { formatCurrency, formatShortDate } from '@/lib/utils/formatters';
import type { Booking } from '@serendib/shared';
import { cn } from '@/lib/utils/cn';

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  pending: { bg: '#FEF9C3', text: '#92400E', label: 'Pending' },
  confirmed: { bg: '#D1FAE5', text: '#065F46', label: 'Confirmed' },
  deposit_paid: { bg: '#DBEAFE', text: '#1E40AF', label: 'Deposit Paid' },
  fully_paid: { bg: '#E0E7FF', text: '#3730A3', label: 'Fully Paid' },
  completed: { bg: '#F1F5F9', text: '#475569', label: 'Completed' },
  cancelled: { bg: '#FEE2E2', text: '#991B1B', label: 'Cancelled' },
};

export default function BookingsScreen() {
  const { user } = useAuthStore();
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    getUserBookings(user.uid).then(b => { setBookings(b); setLoading(false); }).catch(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <View className={`flex-1 items-center justify-center px-8 ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
        <SafeAreaView>
          <CalendarCheck size={56} color="#0f5c5c" />
          <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 22, textAlign: 'center', marginTop: 16, marginBottom: 8 }}>
            Track Your Journeys
          </Text>
          <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 14, textAlign: 'center', marginBottom: 24, lineHeight: 22 }}>
            Sign in to view and manage all your booked packages in one place.
          </Text>
          <Pressable onPress={() => router.push('/login')} className="bg-[#0f5c5c] rounded-2xl px-8 py-4 items-center">
            <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 15 }}>Sign In</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View className={`flex-1 ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
      <SafeAreaView edges={['top']}>
        <View className="px-5 pt-2 pb-4">
          <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 26 }}>My Bookings</Text>
          <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 14, marginTop: 2 }}>
            {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'} total
          </Text>
        </View>
      </SafeAreaView>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <View className="h-8 w-8 rounded-full border-2 border-[#0f5c5c] border-t-transparent" />
        </View>
      ) : bookings.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <CalendarCheck size={48} color={isDark ? '#2A3347' : '#E2E8F0'} />
          <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 15, marginTop: 12, textAlign: 'center' }}>
            No bookings yet. Time to plan your first Sri Lanka adventure!
          </Text>
          <Pressable onPress={() => router.push('/packages')} className="mt-5 bg-[#0f5c5c] rounded-2xl px-6 py-3.5">
            <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 14 }}>Browse Packages</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={b => b.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, gap: 12 }}
          renderItem={({ item: booking }) => {
            const status = STATUS_STYLES[booking.status] || STATUS_STYLES.pending;
            return (
              <View
                className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-100'}`}
                style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: isDark ? 0.2 : 0.05, shadowRadius: 8 }}
              >
                <View className="p-4">
                  <View className="flex-row justify-between items-start mb-3">
                    <Text style={{ fontFamily: 'Inter_500Medium', color: '#0f5c5c', fontSize: 11, letterSpacing: 1 }}>
                      {booking.bookingRef}
                    </Text>
                    <View style={{ backgroundColor: status.bg, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}>
                      <Text style={{ fontFamily: 'Inter_600SemiBold', color: status.text, fontSize: 11 }}>{status.label}</Text>
                    </View>
                  </View>

                  <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 17, marginBottom: 8 }} numberOfLines={1}>
                    {booking.packageTitle}
                  </Text>

                  <View className="flex-row gap-4">
                    <View className="flex-row items-center gap-1.5">
                      <Clock size={13} color={isDark ? '#8892A4' : '#94A3B8'} />
                      <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 12 }}>
                        {booking.travelDate ? formatShortDate(new Date(((booking.travelDate as unknown as { seconds: number })?.seconds || 0) * 1000)) : 'Date TBC'}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-1.5">
                      <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 12 }}>
                        {(booking.travelers?.adults || 0) + (booking.travelers?.children || 0)} travelers
                      </Text>
                    </View>
                  </View>

                  <View className={`mt-3 pt-3 border-t ${isDark ? 'border-[#2A3347]' : 'border-gray-100'} flex-row justify-between items-center`}>
                    <Text style={{ fontFamily: 'Inter_700Bold', color: '#0f5c5c', fontSize: 18 }}>
                      {formatCurrency(booking.priceBreakdown?.total || 0)}
                    </Text>
                    <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 11 }}>
                      incl. taxes
                    </Text>
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}
