import { View, ActivityIndicator, Text } from 'react-native';
import { useThemeStore } from '@/store/useThemeStore';

export function LoadingSpinner({ label }: { label?: string }) {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <ActivityIndicator size="large" color="#0f5c5c" />
      {label && (
        <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 14 }}>
          {label}
        </Text>
      )}
    </View>
  );
}
