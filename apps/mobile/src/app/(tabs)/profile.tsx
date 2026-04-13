import { View, Text, Pressable, ScrollView, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { User, Moon, Sun, Monitor, ChevronRight, LogOut, Shield, Settings, HelpCircle, Star } from 'lucide-react-native';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';
import { signOut } from '@/lib/firebase/auth';

export default function ProfileScreen() {
  const { user, profile } = useAuthStore();
  const { theme, setTheme, resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

  const handleSignOut = async () => {
    await signOut();
    router.replace('/login');
  };

  if (!user) {
    return (
      <View className={`flex-1 items-center justify-center px-8 ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
        <SafeAreaView className="items-center">
          <View className="h-20 w-20 rounded-full bg-[#0f5c5c]/20 items-center justify-center mb-5">
            <User size={36} color="#0f5c5c" />
          </View>
          <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 22, marginBottom: 8, textAlign: 'center' }}>
            Welcome to Serendib
          </Text>
          <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', textAlign: 'center', fontSize: 14, lineHeight: 22, marginBottom: 24 }}>
            Sign in or create an account to manage your bookings and preferences.
          </Text>
          <Pressable onPress={() => router.push('/login')} className="w-full bg-[#0f5c5c] rounded-2xl py-4 items-center mb-3">
            <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 15 }}>Sign In</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/signup')} className={`w-full rounded-2xl py-4 items-center border-2 border-[#0f5c5c]`}>
            <Text style={{ fontFamily: 'Inter_600SemiBold', color: '#0f5c5c', fontSize: 15 }}>Create Account</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    );
  }

  const themeOptions = [
    { value: 'light' as const, label: 'Light', icon: Sun },
    { value: 'dark' as const, label: 'Dark', icon: Moon },
    { value: 'system' as const, label: 'System', icon: Monitor },
  ];

  return (
    <View className={`flex-1 ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
      <SafeAreaView edges={['top']}>
        <View className="px-5 pt-2 pb-4">
          <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 26 }}>Profile</Text>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}>
        {/* Avatar card */}
        <View
          className={`rounded-2xl p-5 mb-5 border ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-100'}`}
          style={{ shadowColor: '#000', shadowOpacity: isDark ? 0.2 : 0.05, shadowRadius: 8, elevation: 2 }}
        >
          <View className="flex-row items-center gap-4">
            <View className="h-16 w-16 rounded-2xl bg-[#0f5c5c] items-center justify-center">
              <Text style={{ fontFamily: 'Inter_700Bold', color: 'white', fontSize: 24 }}>
                {profile?.displayName?.[0]?.toUpperCase() || 'T'}
              </Text>
            </View>
            <View className="flex-1">
              <Text style={{ fontFamily: 'Inter_700Bold', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 18 }}>
                {profile?.displayName}
              </Text>
              <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 13, marginTop: 2 }}>
                {user.email}
              </Text>
              {profile?.role !== 'user' && (
                <View className="flex-row items-center gap-1 mt-1.5">
                  <Shield size={12} color="#0f5c5c" />
                  <Text style={{ fontFamily: 'Inter_500Medium', color: '#0f5c5c', fontSize: 11, textTransform: 'capitalize' }}>
                    {profile?.role?.replace('_', ' ')}
                  </Text>
                </View>
              )}
            </View>
          </View>
          <View className={`flex-row gap-4 mt-5 pt-5 border-t ${isDark ? 'border-[#2A3347]' : 'border-gray-100'}`}>
            <View className="flex-1 items-center">
              <Text style={{ fontFamily: 'Inter_700Bold', color: '#0f5c5c', fontSize: 20 }}>{profile?.totalBookings || 0}</Text>
              <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 11, marginTop: 2 }}>Bookings</Text>
            </View>
            <View className={`w-px ${isDark ? 'bg-[#2A3347]' : 'bg-gray-100'}`} />
            <View className="flex-1 items-center">
              <Text style={{ fontFamily: 'Inter_700Bold', color: '#0f5c5c', fontSize: 20 }}>0</Text>
              <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 11, marginTop: 2 }}>Reviews</Text>
            </View>
            <View className={`w-px ${isDark ? 'bg-[#2A3347]' : 'bg-gray-100'}`} />
            <View className="flex-1 items-center">
              <Text style={{ fontFamily: 'Inter_700Bold', color: '#0f5c5c', fontSize: 20 }}>
                {profile?.preferredCurrency || 'USD'}
              </Text>
              <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 11, marginTop: 2 }}>Currency</Text>
            </View>
          </View>
        </View>

        {/* Theme selector */}
        <View className={`rounded-2xl border mb-4 overflow-hidden ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-100'}`}>
          <View className={`px-5 py-4 border-b ${isDark ? 'border-[#2A3347]' : 'border-gray-100'}`}>
            <Text style={{ fontFamily: 'Inter_600SemiBold', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>
              Appearance
            </Text>
          </View>
          <View className="flex-row p-4 gap-3">
            {themeOptions.map(({ value, label, icon: Icon }) => (
              <Pressable
                key={value}
                onPress={() => setTheme(value)}
                className={`flex-1 items-center py-3 rounded-xl border ${theme === value ? 'bg-[#0f5c5c] border-[#0f5c5c]' : isDark ? 'border-[#2A3347]' : 'border-gray-100'}`}
              >
                <Icon size={18} color={theme === value ? 'white' : isDark ? '#8892A4' : '#94A3B8'} />
                <Text style={{ fontFamily: 'Inter_500Medium', color: theme === value ? 'white' : isDark ? '#8892A4' : '#94A3B8', fontSize: 11, marginTop: 4 }}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Menu items */}
        <View className={`rounded-2xl border overflow-hidden mb-4 ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-100'}`}>
          {[
            { icon: Settings, label: 'Account Settings', onPress: () => {} },
            { icon: Star, label: 'My Reviews', onPress: () => {} },
            { icon: HelpCircle, label: 'Help & Support', onPress: () => {} },
          ].map(({ icon: Icon, label, onPress }, i) => (
            <Pressable
              key={label}
              onPress={onPress}
              className={`flex-row items-center gap-4 px-5 py-4 ${i < 2 ? `border-b ${isDark ? 'border-[#2A3347]' : 'border-gray-100'}` : ''}`}
            >
              <View className={`h-9 w-9 rounded-xl items-center justify-center ${isDark ? 'bg-[#182035]' : 'bg-gray-50'}`}>
                <Icon size={18} color={isDark ? '#8892A4' : '#94A3B8'} />
              </View>
              <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 15, flex: 1 }}>{label}</Text>
              <ChevronRight size={16} color={isDark ? '#2A3347' : '#E2E8F0'} />
            </Pressable>
          ))}
        </View>

        {/* Admin link */}
        {profile?.role !== 'user' && (
          <Pressable
            onPress={() => router.push('/admin')}
            className={`flex-row items-center gap-4 px-5 py-4 rounded-2xl border mb-4 ${isDark ? 'bg-primary-900/20 border-[#0f5c5c]/30' : 'bg-primary-50 border-primary-100'}`}
          >
            <View className="h-9 w-9 rounded-xl bg-[#0f5c5c] items-center justify-center">
              <Shield size={18} color="white" />
            </View>
            <Text style={{ fontFamily: 'Inter_500Medium', color: '#0f5c5c', fontSize: 15, flex: 1 }}>Admin Panel</Text>
            <ChevronRight size={16} color="#0f5c5c" />
          </Pressable>
        )}

        {/* Sign out */}
        <Pressable
          onPress={handleSignOut}
          className={`flex-row items-center gap-4 px-5 py-4 rounded-2xl border ${isDark ? 'bg-red-900/10 border-red-900/30' : 'bg-red-50 border-red-100'}`}
        >
          <View className="h-9 w-9 rounded-xl bg-red-100 dark:bg-red-900/30 items-center justify-center">
            <LogOut size={18} color="#DC2626" />
          </View>
          <Text style={{ fontFamily: 'Inter_500Medium', color: '#DC2626', fontSize: 15 }}>Sign Out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
