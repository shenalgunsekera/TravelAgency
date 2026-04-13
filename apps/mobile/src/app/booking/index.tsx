import { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react-native';
import { useBookingStore } from '@/store/useBookingStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';
import { createBooking } from '@/lib/firebase/firestore';
import { generateBookingRef, formatCurrency } from '@serendib/shared';
import { formatShortDate } from '@/lib/utils/formatters';

const STEPS = ['Travelers', 'Add-ons', 'Contact', 'Review'];

export default function BookingScreen() {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const { user, profile } = useAuthStore();
  const store = useBookingStore();
  const [submitting, setSubmitting] = useState(false);

  const currentStepIndex = ['travelers', 'addons', 'contact', 'review'].indexOf(store.step);

  if (!store.package) {
    return (
      <View className={`flex-1 items-center justify-center ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
        <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#8892A4' : '#64748B', fontSize: 15 }}>No package selected</Text>
        <Pressable onPress={() => router.push('/packages')} className="mt-4 bg-[#0f5c5c] rounded-2xl px-6 py-3">
          <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 14 }}>Browse Packages</Text>
        </Pressable>
      </View>
    );
  }

  const handleSubmitBooking = async () => {
    if (!user || !store.contactDetails || !store.priceBreakdown) return;
    setSubmitting(true);
    try {
      const now = new Date();
      const travelDate = store.travelDate || new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const returnDate = store.returnDate || new Date(travelDate.getTime() + store.package!.durationDays * 24 * 60 * 60 * 1000);

      await createBooking({
        bookingRef: generateBookingRef(),
        userId: user.uid,
        packageId: store.package!.id,
        packageTitle: store.package!.title,
        packageSlug: store.package!.slug,
        coverImageUrl: store.package!.coverImageUrl,
        travelDate,
        returnDate,
        travelers: store.travelers,
        selectedAddons: store.selectedAddons,
        contactDetails: store.contactDetails,
        priceBreakdown: store.priceBreakdown,
        status: 'pending',
        paymentStatus: 'unpaid',
        promoCode: store.promoCode ?? undefined,
      });
      store.setStep('confirmed');
    } catch {
      alert('Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (store.step === 'confirmed') {
    return (
      <View className={`flex-1 items-center justify-center px-8 ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
        <View className="h-20 w-20 rounded-full bg-green-100 items-center justify-center mb-6">
          <Check size={40} color="#16A34A" />
        </View>
        <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 26, textAlign: 'center', marginBottom: 8 }}>
          Booking Confirmed!
        </Text>
        <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 8 }}>
          Your Sri Lanka journey is now pending review. You'll receive a confirmation email within 24 hours.
        </Text>
        <Text style={{ fontFamily: 'Inter_600SemiBold', color: '#0f5c5c', fontSize: 15, marginBottom: 24 }}>
          Package: {store.package?.title}
        </Text>
        <Pressable
          onPress={() => { store.resetBooking(); router.replace('/(tabs)/bookings'); }}
          className="w-full bg-[#0f5c5c] rounded-2xl py-4 items-center mb-3"
        >
          <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 15 }}>View My Bookings</Text>
        </Pressable>
        <Pressable onPress={() => { store.resetBooking(); router.replace('/(tabs)/'); }} className="w-full py-4 items-center">
          <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#8892A4' : '#64748B', fontSize: 14 }}>Back to Home</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className={`flex-1 ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
      <SafeAreaView edges={['top']}>
        <View className="px-5 pt-2 pb-4">
          <View className="flex-row items-center gap-4 mb-6">
            <Pressable onPress={() => router.back()} className={`h-10 w-10 rounded-xl border items-center justify-center ${isDark ? 'border-[#2A3347]' : 'border-gray-200'}`}>
              <ArrowLeft size={20} color={isDark ? '#E8EDF5' : '#0F172A'} />
            </Pressable>
            <View className="flex-1">
              <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 16 }}>Book Package</Text>
              <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 12 }} numberOfLines={1}>
                {store.package?.title}
              </Text>
            </View>
          </View>

          {/* Progress */}
          <View className="flex-row items-center gap-2">
            {STEPS.map((step, i) => (
              <View key={step} className="flex-1 flex-row items-center">
                <View
                  className={`h-8 w-8 rounded-full items-center justify-center border-2 ${i <= currentStepIndex ? 'bg-[#0f5c5c] border-[#0f5c5c]' : isDark ? 'border-[#2A3347]' : 'border-gray-200'}`}
                >
                  {i < currentStepIndex ? (
                    <Check size={14} color="white" strokeWidth={3} />
                  ) : (
                    <Text style={{ fontFamily: 'Inter_600SemiBold', color: i <= currentStepIndex ? 'white' : isDark ? '#8892A4' : '#94A3B8', fontSize: 12 }}>{i + 1}</Text>
                  )}
                </View>
                {i < STEPS.length - 1 && (
                  <View className={`flex-1 h-0.5 mx-1 ${i < currentStepIndex ? 'bg-[#0f5c5c]' : isDark ? 'bg-[#2A3347]' : 'bg-gray-100'}`} />
                )}
              </View>
            ))}
          </View>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}>
        {store.step === 'review' && (
          <View className="gap-4">
            <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 22, marginBottom: 4 }}>Booking Summary</Text>

            <View className={`rounded-2xl border p-5 gap-4 ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-100'}`}>
              <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 15 }}>{store.package?.title}</Text>

              <View className="gap-2">
                {[
                  ['Adults', `${store.travelers.adults}`],
                  ['Children', `${store.travelers.children}`],
                  ['Base Price/Person', `$${store.priceBreakdown?.basePricePerPerson || 0}`],
                  ['Subtotal', `$${store.priceBreakdown?.subtotal || 0}`],
                  ['VAT (15%)', `$${store.priceBreakdown?.taxes || 0}`],
                ].map(([label, value]) => (
                  <View key={label} className="flex-row justify-between">
                    <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 13 }}>{label}</Text>
                    <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 13 }}>{value}</Text>
                  </View>
                ))}
                <View className={`pt-3 mt-1 border-t flex-row justify-between ${isDark ? 'border-[#2A3347]' : 'border-gray-100'}`}>
                  <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 15 }}>Total</Text>
                  <Text style={{ fontFamily: 'Inter_700Bold', color: '#0f5c5c', fontSize: 20 }}>{formatCurrency(store.priceBreakdown?.total || 0)}</Text>
                </View>
              </View>
            </View>

            {store.contactDetails && (
              <View className={`rounded-2xl border p-5 ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-100'}`}>
                <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 15, marginBottom: 12 }}>Contact Details</Text>
                <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 14 }}>
                  {store.contactDetails.firstName} {store.contactDetails.lastName}
                </Text>
                <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 13, marginTop: 2 }}>{store.contactDetails.email}</Text>
                <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 13 }}>{store.contactDetails.phone}</Text>
                <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 13 }}>{store.contactDetails.country}</Text>
              </View>
            )}
          </View>
        )}

        {store.step === 'travelers' && (
          <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 14, textAlign: 'center', marginTop: 40 }}>
            Select number of travelers
          </Text>
        )}
      </ScrollView>

      {/* Bottom nav */}
      <View className={`absolute bottom-0 left-0 right-0 px-5 pb-8 pt-4 border-t ${isDark ? 'bg-[#080D19] border-[#2A3347]' : 'bg-[#F7F4EF] border-gray-100'}`}>
        {store.step === 'review' ? (
          <Pressable onPress={handleSubmitBooking} disabled={submitting} className="bg-[#0f5c5c] rounded-2xl py-4 items-center flex-row justify-center gap-2 active:opacity-90">
            {submitting ? (
              <View className="h-5 w-5 rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 16 }}>Confirm Booking</Text>
                <Check size={18} color="white" />
              </>
            )}
          </Pressable>
        ) : (
          <Pressable
            onPress={() => {
              const steps = ['travelers', 'addons', 'contact', 'review'] as const;
              const nextStep = steps[currentStepIndex + 1];
              if (nextStep) store.setStep(nextStep);
            }}
            className="bg-[#0f5c5c] rounded-2xl py-4 items-center flex-row justify-center gap-2 active:opacity-90"
          >
            <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 16 }}>Continue</Text>
            <ArrowRight size={18} color="white" />
          </Pressable>
        )}
      </View>
    </View>
  );
}
