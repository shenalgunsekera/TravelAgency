import { useState } from 'react';
import { View, Text, ScrollView, Pressable, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Star, Clock, Users, MapPin, Check, X, ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react-native';
import { SEED_PACKAGES } from '@serendib/shared';
import type { TravelPackage } from '@serendib/shared';
import { useThemeStore } from '@/store/useThemeStore';
import { useBookingStore } from '@/store/useBookingStore';
import { formatCurrency, formatDuration } from '@/lib/utils/formatters';
import { calculatePrice } from '@serendib/shared';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PackageDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const initBooking = useBookingStore(s => s.initBooking);

  const pkg = SEED_PACKAGES.find(p => p.slug === slug) as unknown as TravelPackage;
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'itinerary' | 'includes'>('overview');

  if (!pkg) {
    return (
      <View className={`flex-1 items-center justify-center ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
        <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#8892A4' : '#64748B', fontSize: 15 }}>Package not found</Text>
        <Pressable onPress={() => router.back()} className="mt-4 bg-[#0f5c5c] rounded-2xl px-6 py-3">
          <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 14 }}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const breakdown = calculatePrice(pkg.pricingTiers, { adults, children, infants: 0 }, []);

  const handleBookNow = () => {
    initBooking(pkg);
    router.push('/booking');
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Hero Image */}
        <View style={{ height: 320, position: 'relative' }}>
          <Image source={{ uri: pkg.coverImageUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
          <LinearGradient colors={['rgba(0,0,0,0.4)', 'transparent', 'rgba(0,0,0,0.7)']} style={{ position: 'absolute', inset: 0 }} />

          <SafeAreaView edges={['top']} className="absolute inset-0 px-5 pt-2 justify-between pb-5">
            <Pressable onPress={() => router.back()} className="h-10 w-10 rounded-xl bg-black/30 items-center justify-center">
              <ArrowLeft size={20} color="white" />
            </Pressable>
            <View>
              <View className="flex-row gap-2 mb-2">
                {pkg.category.slice(0, 2).map(cat => (
                  <View key={cat} className="bg-[#c9974c] rounded-full px-3 py-1">
                    <Text style={{ fontFamily: 'Inter_500Medium', color: 'white', fontSize: 11, textTransform: 'capitalize' }}>{cat}</Text>
                  </View>
                ))}
              </View>
              <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: 'white', fontSize: 26, lineHeight: 34 }}>{pkg.title}</Text>
              <View className="flex-row items-center gap-3 mt-2">
                <View className="flex-row items-center gap-1">
                  <Star size={13} color="#c9974c" fill="#c9974c" />
                  <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 13 }}>{pkg.rating.toFixed(1)}</Text>
                  <Text style={{ fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>({pkg.reviewCount})</Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <Clock size={13} color="rgba(255,255,255,0.7)" />
                  <Text style={{ fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>{formatDuration(pkg.durationDays)}</Text>
                </View>
              </View>
            </View>
          </SafeAreaView>
        </View>

        {/* Tabs */}
        <View className={`flex-row border-b ${isDark ? 'bg-[#080D19] border-[#2A3347]' : 'bg-[#F7F4EF] border-gray-100'}`}>
          {(['overview', 'itinerary', 'includes'] as const).map(tab => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              className={`flex-1 py-3.5 items-center border-b-2 ${activeTab === tab ? 'border-[#0f5c5c]' : 'border-transparent'}`}
            >
              <Text style={{
                fontFamily: activeTab === tab ? 'Inter_600SemiBold' : 'Inter_400Regular',
                color: activeTab === tab ? '#0f5c5c' : isDark ? '#8892A4' : '#94A3B8',
                fontSize: 13,
                textTransform: 'capitalize',
              }}>
                {tab}
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="px-5 pt-5">
          {activeTab === 'overview' && (
            <>
              <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 14, lineHeight: 24, marginBottom: 20 }}>
                {pkg.description}
              </Text>

              <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 16, marginBottom: 12 }}>Destinations</Text>
              <View className="flex-row flex-wrap gap-2 mb-6">
                {pkg.destinations.map(dest => (
                  <View key={dest} className={`flex-row items-center gap-1.5 px-3 py-2 rounded-full border ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-100'}`}>
                    <MapPin size={12} color="#0f5c5c" />
                    <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 12 }}>{dest}</Text>
                  </View>
                ))}
              </View>

              <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 16, marginBottom: 12 }}>Highlights</Text>
              <View className="gap-2.5 mb-6">
                {pkg.highlights.map((h, i) => (
                  <View key={i} className="flex-row items-start gap-3">
                    <View className="h-5 w-5 rounded-full bg-[#0f5c5c] items-center justify-center mt-0.5">
                      <Check size={11} color="white" strokeWidth={3} />
                    </View>
                    <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#475569', fontSize: 14, flex: 1 }}>{h}</Text>
                  </View>
                ))}
              </View>

              {/* Travelers calculator */}
              <View className={`rounded-2xl border p-5 mb-4 ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-100'}`}>
                <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 16, marginBottom: 16 }}>Calculate Price</Text>

                {[
                  { label: 'Adults', sub: 'Ages 13+', value: adults, set: setAdults, min: 1 },
                  { label: 'Children', sub: 'Ages 5-12 (50% off)', value: children, set: setChildren, min: 0 },
                ].map(({ label, sub, value, set, min }) => (
                  <View key={label} className={`flex-row items-center justify-between py-3.5 border-b ${isDark ? 'border-[#2A3347]' : 'border-gray-100'}`}>
                    <View>
                      <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 14 }}>{label}</Text>
                      <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 11, marginTop: 1 }}>{sub}</Text>
                    </View>
                    <View className="flex-row items-center gap-4">
                      <Pressable onPress={() => set(Math.max(min, value - 1))} disabled={value <= min} className={`h-8 w-8 rounded-xl border items-center justify-center ${isDark ? 'border-[#2A3347]' : 'border-gray-200'} ${value <= min ? 'opacity-30' : ''}`}>
                        <Minus size={14} color={isDark ? '#E8EDF5' : '#0F172A'} />
                      </Pressable>
                      <Text style={{ fontFamily: 'Inter_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 16, width: 20, textAlign: 'center' }}>{value}</Text>
                      <Pressable onPress={() => set(value + 1)} className={`h-8 w-8 rounded-xl border items-center justify-center ${isDark ? 'border-[#2A3347]' : 'border-gray-200'}`}>
                        <Plus size={14} color={isDark ? '#E8EDF5' : '#0F172A'} />
                      </Pressable>
                    </View>
                  </View>
                ))}

                <View className="mt-4 flex-row justify-between items-baseline">
                  <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 13 }}>Total (incl. VAT)</Text>
                  <Text style={{ fontFamily: 'Inter_700Bold', color: '#0f5c5c', fontSize: 24 }}>{formatCurrency(breakdown.total)}</Text>
                </View>
              </View>
            </>
          )}

          {activeTab === 'itinerary' && (
            pkg.itinerary.length > 0 ? (
              <View className="gap-3">
                {pkg.itinerary.map(day => (
                  <Pressable key={day.day} onPress={() => setExpandedDay(expandedDay === day.day ? null : day.day)}>
                    <View className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-100'}`}>
                      <View className="flex-row items-center gap-4 p-4">
                        <View className="h-10 w-10 rounded-xl bg-[#0f5c5c] items-center justify-center">
                          <Text style={{ fontFamily: 'Inter_700Bold', color: 'white', fontSize: 14 }}>{day.day}</Text>
                        </View>
                        <View className="flex-1">
                          <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 15 }}>{day.title}</Text>
                          <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 11, marginTop: 2 }}>
                            {day.meals.join(' · ')}
                          </Text>
                        </View>
                        {expandedDay === day.day ? <ChevronUp size={18} color={isDark ? '#8892A4' : '#94A3B8'} /> : <ChevronDown size={18} color={isDark ? '#8892A4' : '#94A3B8'} />}
                      </View>
                      {expandedDay === day.day && (
                        <View className={`px-4 pb-4 border-t ${isDark ? 'border-[#2A3347]' : 'border-gray-100'} pt-3`}>
                          <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#475569', fontSize: 13, lineHeight: 22, marginBottom: 10 }}>{day.description}</Text>
                          <View className="flex-row flex-wrap gap-2">
                            {day.highlights.map((h, i) => (
                              <View key={i} className="bg-[#0f5c5c]/10 rounded-full px-3 py-1">
                                <Text style={{ fontFamily: 'Inter_500Medium', color: '#0f5c5c', fontSize: 11 }}>{h}</Text>
                              </View>
                            ))}
                          </View>
                        </View>
                      )}
                    </View>
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 14, textAlign: 'center', marginTop: 20 }}>
                Detailed itinerary available upon booking
              </Text>
            )
          )}

          {activeTab === 'includes' && (
            <View className="gap-6">
              <View>
                <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 16, marginBottom: 12 }}>Included</Text>
                <View className="gap-3">
                  {pkg.includes.map((item, i) => (
                    <View key={i} className="flex-row items-start gap-3">
                      <View className="h-5 w-5 rounded-full bg-green-100 items-center justify-center mt-0.5">
                        <Check size={11} color="#16A34A" strokeWidth={3} />
                      </View>
                      <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#475569', fontSize: 14, flex: 1 }}>{item}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <View>
                <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 16, marginBottom: 12 }}>Not Included</Text>
                <View className="gap-3">
                  {pkg.excludes.map((item, i) => (
                    <View key={i} className="flex-row items-start gap-3">
                      <View className="h-5 w-5 rounded-full bg-red-100 items-center justify-center mt-0.5">
                        <X size={11} color="#DC2626" strokeWidth={3} />
                      </View>
                      <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#475569', fontSize: 14, flex: 1 }}>{item}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View className={`absolute bottom-0 left-0 right-0 px-5 pb-8 pt-4 border-t ${isDark ? 'bg-[#080D19] border-[#2A3347]' : 'bg-[#F7F4EF] border-gray-100'}`}>
        <View className="flex-row items-center justify-between">
          <View>
            <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 12 }}>From</Text>
            <Text style={{ fontFamily: 'Inter_700Bold', color: '#0f5c5c', fontSize: 22 }}>
              {formatCurrency(pkg.basePrice)}<Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 12 }}> / person</Text>
            </Text>
          </View>
          <Pressable onPress={handleBookNow} className="bg-[#0f5c5c] rounded-2xl px-8 py-4 active:opacity-90">
            <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 16 }}>Book Now</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
