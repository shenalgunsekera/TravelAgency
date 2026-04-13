import { View, Text } from 'react-native';
import { useThemeStore } from '@/store/useThemeStore';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'accent';

const VARIANT_STYLES: Record<BadgeVariant, { bg: string; bgDark: string; text: string; textDark: string }> = {
  default:  { bg: 'rgba(15,92,92,0.12)',  bgDark: 'rgba(15,92,92,0.25)',  text: '#0f5c5c',  textDark: '#4db8b8' },
  success:  { bg: 'rgba(34,197,94,0.12)', bgDark: 'rgba(34,197,94,0.2)',  text: '#16a34a',  textDark: '#4ade80' },
  warning:  { bg: 'rgba(245,158,11,0.12)',bgDark: 'rgba(245,158,11,0.2)', text: '#d97706',  textDark: '#fbbf24' },
  error:    { bg: 'rgba(239,68,68,0.12)', bgDark: 'rgba(239,68,68,0.2)',  text: '#dc2626',  textDark: '#f87171' },
  accent:   { bg: 'rgba(201,151,76,0.15)',bgDark: 'rgba(201,151,76,0.25)',text: '#c9974c',  textDark: '#c9974c' },
};

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

export function Badge({ label, variant = 'default' }: BadgeProps) {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const s = VARIANT_STYLES[variant];

  return (
    <View style={{ backgroundColor: isDark ? s.bgDark : s.bg, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? s.textDark : s.text, fontSize: 11, textTransform: 'capitalize' }}>
        {label}
      </Text>
    </View>
  );
}
