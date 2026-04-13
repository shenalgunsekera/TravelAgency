import { View } from 'react-native';
import { useThemeStore } from '@/store/useThemeStore';

export function Divider({ spacing = 16 }: { spacing?: number }) {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  return (
    <View style={{ height: 1, backgroundColor: isDark ? '#2A3347' : '#E2E8F0', marginVertical: spacing }} />
  );
}
