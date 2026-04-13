import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useThemeStore } from '@/store/useThemeStore';

export default function NotFoundScreen() {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

  return (
    <View className={`flex-1 items-center justify-center px-8 ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
      <Text style={{ fontFamily: 'Inter_700Bold', fontSize: 64, color: '#0f5c5c', marginBottom: 8 }}>404</Text>
      <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 20, marginBottom: 8 }}>Page Not Found</Text>
      <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 14, textAlign: 'center', marginBottom: 24 }}>
        This page does not exist.
      </Text>
      <Pressable onPress={() => router.replace('/(tabs)/')} className="bg-[#0f5c5c] rounded-2xl px-8 py-4">
        <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 15 }}>Go Home</Text>
      </Pressable>
    </View>
  );
}
