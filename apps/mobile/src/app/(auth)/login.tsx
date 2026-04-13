import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Eye, EyeOff, Mail, Lock, ArrowLeft } from 'lucide-react-native';
import { signInWithEmail, signInWithGoogle } from '@/lib/firebase/auth';
import { useThemeStore } from '@/store/useThemeStore';

export default function LoginScreen() {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill in all fields'); return; }
    setError(''); setLoading(true);
    try {
      await signInWithEmail(email, password);
      router.replace('/(tabs)/');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(code === 'auth/invalid-credential' ? 'Invalid email or password' : 'Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(''); setLoading(true);
    try {
      await signInWithGoogle();
      router.replace('/(tabs)/');
    } catch {
      setError('Google sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
      <View className={`flex-1 ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
        {/* Header bg */}
        <View style={{ height: 240, position: 'relative' }}>
          <Image source={{ uri: 'https://images.unsplash.com/photo-1586810724476-c294fb7ac01b?w=800&q=80' }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
          <LinearGradient colors={['rgba(8,13,25,0.4)', 'rgba(8,13,25,0.9)']} style={{ position: 'absolute', inset: 0 }} />
          <SafeAreaView edges={['top']} className="flex-1 px-5 justify-between pb-6">
            <Pressable onPress={() => router.back()} className="h-10 w-10 rounded-xl bg-white/15 items-center justify-center mt-2">
              <ArrowLeft size={20} color="white" />
            </Pressable>
            <View>
              <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: 'white', fontSize: 28, marginBottom: 4 }}>Welcome back</Text>
              <Text style={{ fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.65)', fontSize: 14 }}>Sign in to continue your journey</Text>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView
          className={`flex-1 -mt-4 rounded-t-3xl ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}
          contentContainerStyle={{ padding: 24, paddingTop: 28 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Google */}
          <Pressable onPress={handleGoogle} disabled={loading} className={`flex-row items-center justify-center gap-3 py-4 rounded-2xl mb-5 border ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-200'}`}>
            <View style={{ width: 20, height: 20 }}>
              <Text style={{ fontSize: 18 }}>G</Text>
            </View>
            <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 15 }}>Continue with Google</Text>
          </Pressable>

          <View className="flex-row items-center gap-4 mb-5">
            <View className={`flex-1 h-px ${isDark ? 'bg-[#2A3347]' : 'bg-gray-200'}`} />
            <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#94A3B8', fontSize: 12 }}>or</Text>
            <View className={`flex-1 h-px ${isDark ? 'bg-[#2A3347]' : 'bg-gray-200'}`} />
          </View>

          {error ? (
            <View className="p-3 rounded-xl bg-red-100 border border-red-200 mb-4">
              <Text style={{ fontFamily: 'Inter_400Regular', color: '#991B1B', fontSize: 13 }}>{error}</Text>
            </View>
          ) : null}

          <View className="gap-4 mb-6">
            <View>
              <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 14, marginBottom: 8 }}>Email</Text>
              <View className={`flex-row items-center gap-3 px-4 py-4 rounded-2xl border ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-200'}`}>
                <Mail size={18} color={isDark ? '#8892A4' : '#94A3B8'} />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={isDark ? '#8892A4' : '#94A3B8'}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={{ flex: 1, fontFamily: 'Inter_400Regular', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 15 }}
                />
              </View>
            </View>

            <View>
              <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 14, marginBottom: 8 }}>Password</Text>
              <View className={`flex-row items-center gap-3 px-4 py-4 rounded-2xl border ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-200'}`}>
                <Lock size={18} color={isDark ? '#8892A4' : '#94A3B8'} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={isDark ? '#8892A4' : '#94A3B8'}
                  secureTextEntry={!showPassword}
                  style={{ flex: 1, fontFamily: 'Inter_400Regular', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 15 }}
                />
                <Pressable onPress={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} color={isDark ? '#8892A4' : '#94A3B8'} /> : <Eye size={18} color={isDark ? '#8892A4' : '#94A3B8'} />}
                </Pressable>
              </View>
            </View>
          </View>

          <Pressable onPress={handleLogin} disabled={loading} className="bg-[#0f5c5c] rounded-2xl py-4.5 items-center mb-4 active:opacity-90" style={{ paddingVertical: 18 }}>
            {loading ? (
              <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: 'white', borderTopColor: 'transparent' }} />
            ) : (
              <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 16 }}>Sign In</Text>
            )}
          </Pressable>

          <Pressable onPress={() => router.push('/forgot-password')} style={{ alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#8892A4' : '#64748B', fontSize: 13 }}>Forgot your password?</Text>
          </Pressable>

          <View className="flex-row justify-center gap-1">
            <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 14 }}>{"Don't have an account?"}</Text>
            <Pressable onPress={() => router.push('/signup')}>
              <Text style={{ fontFamily: 'Inter_600SemiBold', color: '#0f5c5c', fontSize: 14 }}>Sign up</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}
