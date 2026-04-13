import { View, Text, Pressable } from 'react-native';
import { useThemeStore } from '@/store/useThemeStore';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

  return (
    <View style={{ alignItems: 'center', paddingVertical: 60, paddingHorizontal: 32 }}>
      <View style={{ opacity: 0.4, marginBottom: 16 }}>{icon}</View>
      <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 20, textAlign: 'center', marginBottom: 8 }}>
        {title}
      </Text>
      {description && (
        <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 14, textAlign: 'center', lineHeight: 21 }}>
          {description}
        </Text>
      )}
      {actionLabel && onAction && (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => ({ marginTop: 24, backgroundColor: '#0f5c5c', borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12, opacity: pressed ? 0.85 : 1 })}
        >
          <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 14 }}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}
