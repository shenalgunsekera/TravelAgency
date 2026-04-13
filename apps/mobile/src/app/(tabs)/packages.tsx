import { useState, useMemo } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Search, SlidersHorizontal, Star, Clock, MapPin } from 'lucide-react-native';
import { useThemeStore } from '@/store/useThemeStore';
import { SEED_PACKAGES, PACKAGE_CATEGORIES } from '@serendib/shared';
import type { TravelPackage } from '@serendib/shared';
import { formatCurrency, formatDuration } from '@/lib/utils/formatters';

export default function PackagesScreen() {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const filtered = useMemo(() => {
    let pkgs = SEED_PACKAGES.filter(p => p.active) as unknown as TravelPackage[];
    if (search) {
      const q = search.toLowerCase();
      pkgs = pkgs.filter(p => p.title.toLowerCase().includes(q) || p.destinations.some(d => d.toLowerCase().includes(q)));
    }
    if (selectedCategory) pkgs = pkgs.filter(p => p.category.includes(selectedCategory as never));
    return pkgs;
  }, [search, selectedCategory]);

  return (
    <View className={`flex-1 ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
      <SafeAreaView edges={['top']}>
        <View className="px-5 pt-2 pb-4">
          <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 26, marginBottom: 16 }}>
            Explore Packages
          </Text>

          {/* Search */}
          <View className={`flex-row items-center gap-3 rounded-2xl px-4 py-3.5 mb-3 border ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-100'}`}>
            <Search size={18} color={isDark ? '#8892A4' : '#94A3B8'} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search packages, destinations..."
              placeholderTextColor={isDark ? '#8892A4' : '#94A3B8'}
              style={{ flex: 1, fontFamily: 'Inter_400Regular', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 14 }}
            />
          </View>

          {/* Categories */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {[{ value: '', label: 'All' }, ...PACKAGE_CATEGORIES].map(({ value, label }) => (
              <Pressable
                key={value}
                onPress={() => setSelectedCategory(value)}
                className={`px-4 py-2 rounded-full ${selectedCategory === value ? 'bg-[#0f5c5c]' : isDark ? 'bg-[#0F1626] border border-[#2A3347]' : 'bg-white border border-gray-100'}`}
              >
                <Text style={{
                  fontFamily: 'Inter_500Medium',
                  fontSize: 13,
                  color: selectedCategory === value ? 'white' : isDark ? '#8892A4' : '#64748B',
                }}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </SafeAreaView>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        numColumns={1}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, gap: 14 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item: pkg }) => (
          <Pressable onPress={() => router.push(`/packages/${pkg.slug}`)}>
            <View
              className={`rounded-2xl overflow-hidden border ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-100'}`}
              style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: isDark ? 0.3 : 0.06, shadowRadius: 12, elevation: 3 }}
            >
              <View style={{ height: 200, position: 'relative' }}>
                <Image source={{ uri: pkg.coverImageUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                <LinearGradient colors={['transparent', 'rgba(0,0,0,0.65)']} style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 100 }} />
                <View className="absolute top-3 left-3 flex-row gap-2">
                  {pkg.category.slice(0, 2).map(cat => (
                    <View key={cat} className="bg-black/40 rounded-full px-2.5 py-1">
                      <Text style={{ fontFamily: 'Inter_500Medium', color: 'white', fontSize: 10, textTransform: 'capitalize' }}>{cat}</Text>
                    </View>
                  ))}
                </View>
                <View className="absolute bottom-3 left-3 right-3 flex-row justify-between items-end">
                  <View className="flex-row items-center gap-1">
                    <MapPin size={11} color="rgba(255,255,255,0.7)" />
                    <Text style={{ fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.8)', fontSize: 11 }} numberOfLines={1}>
                      {pkg.destinations.slice(0, 2).join(' · ')}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1 bg-black/40 rounded-lg px-2 py-1">
                    <Star size={10} color="#c9974c" fill="#c9974c" />
                    <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 11 }}>{pkg.rating.toFixed(1)}</Text>
                  </View>
                </View>
              </View>

              <View className="p-4">
                <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 17, marginBottom: 4 }} numberOfLines={1}>
                  {pkg.title}
                </Text>
                <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 13, marginBottom: 12 }} numberOfLines={2}>
                  {pkg.tagline}
                </Text>
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-1">
                    <Clock size={13} color={isDark ? '#8892A4' : '#94A3B8'} />
                    <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 12 }}>
                      {formatDuration(pkg.durationDays)}
                    </Text>
                  </View>
                  <View>
                    <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 10 }}>From</Text>
                    <Text style={{ fontFamily: 'Inter_700Bold', color: '#0f5c5c', fontSize: 18 }}>
                      {formatCurrency(pkg.basePrice)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}
