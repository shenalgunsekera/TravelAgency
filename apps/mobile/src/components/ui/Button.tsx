import { Pressable, Text, ActivityIndicator, View } from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const VARIANT: Record<ButtonVariant, { bg: string; text: string; border?: string }> = {
  primary:     { bg: '#0f5c5c', text: '#FFFFFF' },
  secondary:   { bg: 'rgba(15,92,92,0.1)', text: '#0f5c5c' },
  outline:     { bg: 'transparent', text: '#0f5c5c', border: '#0f5c5c' },
  ghost:       { bg: 'transparent', text: '#64748B' },
  destructive: { bg: '#dc2626', text: '#FFFFFF' },
};

const SIZE: Record<ButtonSize, { height: number; px: number; fontSize: number; radius: number }> = {
  sm:  { height: 36, px: 14, fontSize: 13, radius: 10 },
  md:  { height: 44, px: 20, fontSize: 14, radius: 12 },
  lg:  { height: 52, px: 24, fontSize: 15, radius: 14 },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
}: ButtonProps) {
  const v = VARIANT[variant];
  const s = SIZE[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => ({
        backgroundColor: v.bg,
        borderRadius: s.radius,
        height: s.height,
        paddingHorizontal: s.px,
        borderWidth: v.border ? 1 : 0,
        borderColor: v.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        opacity: isDisabled ? 0.6 : pressed ? 0.85 : 1,
        alignSelf: fullWidth ? 'stretch' : 'flex-start',
      })}
    >
      {loading ? (
        <ActivityIndicator size="small" color={v.text} />
      ) : (
        <>
          {leftIcon && <View>{leftIcon}</View>}
          <Text style={{ fontFamily: 'Inter_600SemiBold', color: v.text, fontSize: s.fontSize }}>{label}</Text>
          {rightIcon && <View>{rightIcon}</View>}
        </>
      )}
    </Pressable>
  );
}
