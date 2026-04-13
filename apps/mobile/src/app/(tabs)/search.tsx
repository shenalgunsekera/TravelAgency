import { useState, useMemo } from 'react';
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Search, SlidersHorizontal, X, MapPin, Star, Clock } from 'lucide-react-native';
import { useThemeStore } from '@/store/useThemeStore';
import { SEED_PACKAGES, PACKAGE_CATEGORIES } from '@serendib/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import type { TravelPackage } from '@serendib/shared';

const ALL_PACKAGES = SEED_PACKAGES as unknown as TravelPackage[];

const DIFFICULTY_OPTIONS = ['Easy', 'Moderate', 'Challenging'] as const;
const DURATION_OPTIONS = [
  { label: 'Any', min: 0, max: 999 },
  { label: '1–5 days', min: 1, max: 5 },
  { label: '6–10 days', min: 6, max: 10 },
  { label: '11+ days', min: 11, max: 999 },
];

export default function SearchScreen() {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [durationIdx, setDurationIdx] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const bg = isDark ? '#080D19' : '#F7F4EF';
  const surface = isDark ? '#0F1626' : '#FFFFFF';
  const border = isDark ? '#2A3347' : '#E2E8F0';
  const text = isDark ? '#E8EDF5' : '#0F172A';
  const muted = isDark ? '#8892A4' : '#64748B';
  const inputBg = isDark ? '#1A2335' : '#F1F5F9';

  const filtered = useMemo(() => {
    const dur = DURATION_OPTIONS[durationIdx];
    return ALL_PACKAGES.filter(pkg => {
      const matchesQuery = !query || pkg.title.toLowerCase().includes(query.toLowerCase()) || pkg.destinations.some(d => d.toLowerCase().includes(query.toLowerCase()));
      const matchesCategory = !selectedCategory || pkg.category.includes(selectedCategory as TravelPackage['category'][0]);
      const matchesDifficulty = !selectedDifficulty || pkg.difficulty === selectedDifficulty.toLowerCase();
      const matchesDuration = pkg.durationDays >= dur.min && pkg.durationDays <= dur.max;
      return matchesQuery && matchesCategory && matchesDifficulty && matchesDuration;
    });
  }, [query, selectedCategory, selectedDifficulty, durationIdx]);

  const activeFilterCount = [selectedCategory, selectedDifficulty, durationIdx > 0].filter(Boolean).length;

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
          <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: text, fontSize: 26, marginBottom: 16 }}>
            Find Your Journey
          </Text>

          {/* Search bar */}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: inputBg, borderRadius: 14, paddingHorizontal: 14, height: 48, borderWidth: 1, borderColor: border }}>
              <Search size={18} color={muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search packages, destinations..."
                placeholderTextColor={muted}
                style={{ flex: 1, marginLeft: 10, fontFamily: 'Inter_400Regular', color: text, fontSize: 14 }}
              />
              {query.length > 0 && (
                <Pressable onPress={() => setQuery('')}>
                  <X size={16} color={muted} />
                </Pressable>
              )}
            </View>
            <Pressable
              onPress={() => setShowFilters(v => !v)}
              style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: showFilters ? '#0f5c5c' : inputBg, borderWidth: 1, borderColor: showFilters ? '#0f5c5c' : border, alignItems: 'center', justifyContent: 'center' }}
            >
              <SlidersHorizontal size={20} color={showFilters ? 'white' : muted} />
              {activeFilterCount > 0 && (
                <View style={{ position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: '#c9974c' }} />
              )}
            </Pressable>
          </View>

          {/* Filter panel */}
          {showFilters && (
            <View style={{ marginTop: 14, backgroundColor: surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: border }}>
              {/* Categories */}
              <Text style={{ fontFamily: 'Inter_600SemiBold', color: text, fontSize: 13, marginBottom: 10 }}>Category</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                {['cultural', 'wildlife', 'beach', 'adventure', 'honeymoon', 'family'].map(cat => (
                  <Pressable
                    key={cat}
                    onPress={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                    style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: selectedCategory === cat ? '#0f5c5c' : isDark ? '#1A2335' : '#F1F5F9', borderWidth: 1, borderColor: selectedCategory === cat ? '#0f5c5c' : border }}
                  >
                    <Text style={{ fontFamily: 'Inter_500Medium', color: selectedCategory === cat ? 'white' : muted, fontSize: 13, textTransform: 'capitalize' }}>{cat}</Text>
                  </Pressable>
                ))}
              </View>

              {/* Duration */}
              <Text style={{ fontFamily: 'Inter_600SemiBold', color: text, fontSize: 13, marginBottom: 10 }}>Duration</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                {DURATION_OPTIONS.map((opt, i) => (
                  <Pressable
                    key={opt.label}
                    onPress={() => setDurationIdx(i)}
                    style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: durationIdx === i ? '#0f5c5c' : isDark ? '#1A2335' : '#F1F5F9', borderWidth: 1, borderColor: durationIdx === i ? '#0f5c5c' : border }}
                  >
                    <Text style={{ fontFamily: 'Inter_500Medium', color: durationIdx === i ? 'white' : muted, fontSize: 13 }}>{opt.label}</Text>
                  </Pressable>
                ))}
              </View>

              {/* Difficulty */}
              <Text style={{ fontFamily: 'Inter_600SemiBold', color: text, fontSize: 13, marginBottom: 10 }}>Difficulty</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {DIFFICULTY_OPTIONS.map(d => (
                  <Pressable
                    key={d}
                    onPress={() => setSelectedDifficulty(selectedDifficulty === d ? null : d)}
                    style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: selectedDifficulty === d ? '#0f5c5c' : isDark ? '#1A2335' : '#F1F5F9', borderWidth: 1, borderColor: selectedDifficulty === d ? '#0f5c5c' : border }}
                  >
                    <Text style={{ fontFamily: 'Inter_500Medium', color: selectedDifficulty === d ? 'white' : muted, fontSize: 13 }}>{d}</Text>
                  </Pressable>
                ))}
              </View>

              {activeFilterCount > 0 && (
                <Pressable
                  onPress={() => { setSelectedCategory(null); setSelectedDifficulty(null); setDurationIdx(0); }}
                  style={{ marginTop: 14, alignItems: 'center' }}
                >
                  <Text style={{ fontFamily: 'Inter_500Medium', color: '#ef4444', fontSize: 13 }}>Clear all filters</Text>
                </Pressable>
              )}
            </View>
          )}

          {/* Results count */}
          <Text style={{ fontFamily: 'Inter_400Regular', color: muted, fontSize: 13, marginTop: 14 }}>
            {filtered.length} {filtered.length === 1 ? 'package' : 'packages'} found
          </Text>
        </View>

        {/* Results */}
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, gap: 14 }}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingTop: 60 }}>
              <Search size={48} color={isDark ? '#2A3347' : '#CBD5E1'} />
              <Text style={{ fontFamily: 'Inter_600SemiBold', color: text, fontSize: 17, marginTop: 16, marginBottom: 8 }}>No packages found</Text>
              <Text style={{ fontFamily: 'Inter_400Regular', color: muted, fontSize: 14, textAlign: 'center' }}>Try adjusting your filters or search term</Text>
            </View>
          }
          renderItem={({ item: pkg }) => (
            <Pressable onPress={() => router.push(`/packages/${pkg.slug}`)}>
              <View style={{ backgroundColor: surface, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: border }}>
                <View style={{ height: 180 }}>
                  <Image source={{ uri: pkg.coverImageUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.55)']}
                    style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 80 }}
                  />
                  <View style={{ position: 'absolute', top: 12, left: 12 }}>
                    <View style={{ backgroundColor: '#c9974c', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}>
                      <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 11, textTransform: 'capitalize' }}>
                        {pkg.category[0]}
                      </Text>
                    </View>
                  </View>
                  <View style={{ position: 'absolute', bottom: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
                    <Star size={11} color="#c9974c" fill="#c9974c" />
                    <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 12 }}>{pkg.rating.toFixed(1)}</Text>
                  </View>
                </View>

                <View style={{ padding: 16 }}>
                  <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: text, fontSize: 17, marginBottom: 6 }} numberOfLines={1}>
                    {pkg.title}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 16, marginBottom: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <MapPin size={13} color={muted} />
                      <Text style={{ fontFamily: 'Inter_400Regular', color: muted, fontSize: 13 }} numberOfLines={1}>
                        {pkg.destinations.slice(0, 2).join(' · ')}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Clock size={13} color={muted} />
                      <Text style={{ fontFamily: 'Inter_400Regular', color: muted, fontSize: 13 }}>
                        {pkg.durationDays} days
                      </Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={{ fontFamily: 'Inter_400Regular', color: muted, fontSize: 12 }}>From</Text>
                    <Text style={{ fontFamily: 'Inter_700Bold', color: '#0f5c5c', fontSize: 18 }}>
                      {formatCurrency(pkg.basePrice)}
                      <Text style={{ fontFamily: 'Inter_400Regular', color: muted, fontSize: 12 }}> /person</Text>
                    </Text>
                  </View>
                </View>
              </View>
            </Pressable>
          )}
        />
      </SafeAreaView>
    </View>
  );
}
