import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Eye, EyeOff, Mail, Lock, User, ArrowLeft } from 'lucide-react-native';
import { signUpWithEmail } from '@/lib/firebase/auth';
import { useThemeStore } from '@/store/useThemeStore';

export default function SignupScreen() {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async () => {
    if (!name || !email || !password) { setError('Please fill in all fields'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setError(''); setLoading(true);
    try {
      await signUpWithEmail(email, password, name);
      router.replace('/(tabs)/');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(code === 'auth/email-already-in-use' ? 'An account with this email already exists' : 'Sign up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
      <View className={`flex-1 ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}>
        <View style={{ height: 220, position: 'relative' }}>
          <Image source={{ uri: 'https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?w=800&q=80' }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
          <LinearGradient colors={['rgba(8,13,25,0.3)', 'rgba(8,13,25,0.9)']} style={{ position: 'absolute', inset: 0 }} />
          <SafeAreaView edges={['top']} className="flex-1 px-5 justify-between pb-5">
            <Pressable onPress={() => router.back()} className="h-10 w-10 rounded-xl bg-white/15 items-center justify-center mt-2">
              <ArrowLeft size={20} color="white" />
            </Pressable>
            <View>
              <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: 'white', fontSize: 26, marginBottom: 4 }}>Join Serendib</Text>
              <Text style={{ fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.65)', fontSize: 14 }}>Create your free account</Text>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView
          className={`flex-1 -mt-4 rounded-t-3xl ${isDark ? 'bg-[#080D19]' : 'bg-[#F7F4EF]'}`}
          contentContainerStyle={{ padding: 24, paddingTop: 28 }}
          keyboardShouldPersistTaps="handled"
        >
          {error ? (
            <View className="p-3 rounded-xl bg-red-100 border border-red-200 mb-4">
              <Text style={{ fontFamily: 'Inter_400Regular', color: '#991B1B', fontSize: 13 }}>{error}</Text>
            </View>
          ) : null}

          <View className="gap-4 mb-6">
            {[
              { label: 'Full Name', value: name, setter: setName, placeholder: 'Jane Smith', icon: User, type: 'default', secure: false },
              { label: 'Email', value: email, setter: setEmail, placeholder: 'you@example.com', icon: Mail, type: 'email-address', secure: false },
            ].map(({ label, value, setter, placeholder, icon: Icon, type, secure }) => (
              <View key={label}>
                <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 14, marginBottom: 8 }}>{label}</Text>
                <View className={`flex-row items-center gap-3 px-4 py-4 rounded-2xl border ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-200'}`}>
                  <Icon size={18} color={isDark ? '#8892A4' : '#94A3B8'} />
                  <TextInput
                    value={value}
                    onChangeText={setter}
                    placeholder={placeholder}
                    placeholderTextColor={isDark ? '#8892A4' : '#94A3B8'}
                    keyboardType={type as never}
                    autoCapitalize={label === 'Email' ? 'none' : 'words'}
                    secureTextEntry={secure}
                    style={{ flex: 1, fontFamily: 'Inter_400Regular', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 15 }}
                  />
                </View>
              </View>
            ))}

            <View>
              <Text style={{ fontFamily: 'Inter_500Medium', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 14, marginBottom: 8 }}>Password</Text>
              <View className={`flex-row items-center gap-3 px-4 py-4 rounded-2xl border ${isDark ? 'bg-[#0F1626] border-[#2A3347]' : 'bg-white border-gray-200'}`}>
                <Lock size={18} color={isDark ? '#8892A4' : '#94A3B8'} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Min. 8 characters"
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

          <Pressable onPress={handleSignup} disabled={loading} className="bg-[#0f5c5c] rounded-2xl items-center mb-4 active:opacity-90" style={{ paddingVertical: 18 }}>
            {loading ? (
              <View className="h-5 w-5 rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 16 }}>Create Account</Text>
            )}
          </Pressable>

          <View className="flex-row justify-center gap-1">
            <Text style={{ fontFamily: 'Inter_400Regular', color: isDark ? '#8892A4' : '#64748B', fontSize: 14 }}>Already have an account?</Text>
            <Pressable onPress={() => router.push('/login')}>
              <Text style={{ fontFamily: 'Inter_600SemiBold', color: '#0f5c5c', fontSize: 14 }}>Sign in</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}
