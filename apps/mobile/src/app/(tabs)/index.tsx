import { useState, useEffect } from 'react';
import { ScrollView, View, Text, Pressable, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Search, Bell, MapPin, Star, ArrowRight } from 'lucide-react-native';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';
import { SEED_PACKAGES, DESTINATIONS } from '@serendib/shared';
import { ChatbotFAB } from '@/components/chatbot/ChatbotFAB';
import type { TravelPackage } from '@serendib/shared';
import { formatCurrency } from '@/lib/utils/formatters';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800&q=80',
  'https://images.unsplash.com/photo-1586810724476-c294fb7ac01b?w=800&q=80',
  'https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&q=80',
];

export default function HomeScreen() {
  const { profile } = useAuthStore();
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const [heroIndex, setHeroIndex] = useState(0);
  const featuredPackages = SEED_PACKAGES.filter(p => p.featured).slice(0, 4) as unknown as TravelPackage[];

  useEffect(() => {
    const timer = setInterval(() => setHeroIndex(i => (i + 1) % HERO_IMAGES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const greetingHour = new Date().getHours();
  const greeting = greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <View className={`flex-1 ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero */}
        <View style={{ height: 420 }}>
          <Image
            source={{ uri: HERO_IMAGES[heroIndex] }}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            contentFit="cover"
            transition={1000}
          />
          <LinearGradient
            colors={['rgba(8,13,25,0.3)', 'rgba(8,13,25,0.7)', 'rgba(8,13,25,0.95)']}
            style={{ position: 'absolute', inset: 0 }}
          />

          <SafeAreaView className="flex-1">
            {/* Header */}
            <View className="flex-row items-center justify-between px-5 pt-2">
              <View>
                <Text style={{ fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>
                  {greeting}
                </Text>
                <Text style={{ fontFamily: 'Inter_700Bold', color: 'white', fontSize: 18 }}>
                  {profile?.displayName?.split(' ')[0] || 'Traveler'}
                </Text>
              </View>
              <Pressable
                onPress={() => router.push('/profile')}
                className="h-10 w-10 rounded-2xl bg-white/20 items-center justify-center"
              >
                <Bell size={18} color="white" />
              </Pressable>
            </View>

            {/* Hero content */}
            <View className="flex-1 justify-end px-5 pb-6">
              <Text style={{ fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)', fontSize: 13, marginBottom: 6 }}>
                Featured Destination
              </Text>
              <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: 'white', fontSize: 30, lineHeight: 38, marginBottom: 12 }}>
                Discover the Pearl of{'\n'}the Indian Ocean
              </Text>

              {/* Hero dots */}
              <View className="flex-row gap-1.5 mb-4">
                {HERO_IMAGES.map((_, i) => (
                  <View key={i} style={{ height: 6, width: i === heroIndex ? 24 : 6, borderRadius: 99, backgroundColor: i === heroIndex ? '#c9974c' : 'rgba(255,255,255,0.4)' }} />
                ))}
              </View>

              {/* Search bar */}
              <Pressable
                onPress={() => router.push('/packages')}
                className="flex-row items-center gap-3 bg-white/15 backdrop-blur-xl rounded-2xl px-4 py-3.5 border border-white/20"
              >
                <Search size={18} color="rgba(255,255,255,0.6)" />
                <Text style={{ fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.5)', fontSize: 14, flex: 1 }}>
                  Search destinations, packages...
                </Text>
              </Pressable>
            </View>
          </SafeAreaView>
        </View>

        {/* Quick stats */}
        <View className={`flex-row mx-5 -mt-6 z-10 rounded-2xl overflow-hidden border ${isDark ? 'border-[#2A3347] bg-[#0F1626]' : 'border-gray-100 bg-white'}`}
          style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 8 }}
        >
          {[{ label: 'Packages', value: '24+' }, { label: 'Destinations', value: '15+' }, { label: 'Travelers', value: '2.4K+' }].map((stat, i) => (
            <View key={stat.label} className={`flex-1 items-center py-4 ${i < 2 ? `border-r ${isDark ? 'border-[#2A3347]' : 'border-gray-100'}` : ''}`}>
              <Text style={{ fontFamily: 'Inter_700Bold', color: '#0f5c5c', fontSize: 18 }}>{stat.value}</Text>
              <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 11, marginTop: 2 }}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Featured Packages */}
        <View className="mt-8">
          <View className="flex-row items-center justify-between px-5 mb-4">
            <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 20 }}>
              Featured Journeys
            </Text>
            <Pressable onPress={() => router.push('/packages')} className="flex-row items-center gap-1">
              <Text style={{ fontFamily: 'Inter_500Medium', color: '#0f5c5c', fontSize: 13 }}>See all</Text>
              <ArrowRight size={14} color="#0f5c5c" />
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
            {featuredPackages.map(pkg => (
              <Pressable
                key={pkg.id}
                onPress={() => router.push(`/packages/${pkg.slug}`)}
                style={{ width: SCREEN_WIDTH * 0.7 }}
              >
                <View
                  className={`rounded-2xl overflow-hidden border ${isDark ? 'border-[#2A3347] bg-[#0F1626]' : 'border-gray-100 bg-white'}`}
                  style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: isDark ? 0.3 : 0.08, shadowRadius: 16, elevation: 4 }}
                >
                  <View style={{ height: 180, position: 'relative' }}>
                    <Image source={{ uri: pkg.coverImageUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.6)']}
                      style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 80 }}
                    />
                    <View className="absolute top-3 left-3">
                      <View className="bg-[#c9974c] rounded-full px-2.5 py-1">
                        <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 10, textTransform: 'capitalize' }}>
                          {pkg.category[0]}
                        </Text>
                      </View>
                    </View>
                    <View className="absolute bottom-3 right-3 flex-row items-center gap-1 bg-black/50 rounded-lg px-2 py-1">
                      <Star size={11} color="#c9974c" fill="#c9974c" />
                      <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 11 }}>{pkg.rating.toFixed(1)}</Text>
                    </View>
                  </View>

                  <View className="p-4">
                    <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 16, marginBottom: 4 }} numberOfLines={1}>
                      {pkg.title}
                    </Text>
                    <View className="flex-row items-center gap-1.5 mb-3">
                      <MapPin size={12} color={isDark ? '#8892A4' : '#64748B'} />
                      <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 12 }} numberOfLines={1}>
                        {pkg.destinations.slice(0, 2).join(' · ')}
                      </Text>
                    </View>
                    <View className="flex-row items-baseline justify-between">
                      <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 11 }}>From</Text>
                      <Text style={{ fontFamily: 'Inter_700Bold', color: '#0f5c5c', fontSize: 17 }}>
                        {formatCurrency(pkg.basePrice)}<Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 11 }}> /person</Text>
                      </Text>
                    </View>
                  </View>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Destinations */}
        <View className="mt-8 px-5">
          <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 20, marginBottom: 14 }}>
            Iconic Destinations
          </Text>
          <View className="flex-row flex-wrap gap-3">
            {DESTINATIONS.slice(0, 6).map(dest => (
              <Pressable
                key={dest.id}
                onPress={() => router.push(`/packages?destination=${dest.id}` as never)}
                style={{ width: (SCREEN_WIDTH - 20 * 2 - 12) / 2 }}
              >
                <View className="rounded-2xl overflow-hidden" style={{ height: 120 }}>
                  <Image source={{ uri: dest.imageUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.7)']}
                    style={{ position: 'absolute', inset: 0 }}
                  />
                  <View className="absolute bottom-3 left-3">
                    <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: 'white', fontSize: 15 }}>{dest.name}</Text>
                    <Text style={{ fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)', fontSize: 10 }}>{dest.region}</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
      <ChatbotFAB />
    </View>
  );
}
