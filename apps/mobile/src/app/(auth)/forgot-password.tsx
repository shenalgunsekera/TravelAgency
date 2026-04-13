import { useState } from 'react';
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Mail, CheckCircle } from 'lucide-react-native';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { useThemeStore } from '@/store/useThemeStore';

export default function ForgotPasswordScreen() {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleReset = async () => {
    if (!email.trim()) { setError('Please enter your email address.'); return; }
    setError('');
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch (e: unknown) {
      const msg = (e as { code?: string })?.code;
      if (msg === 'auth/user-not-found') setError('No account found with this email.');
      else if (msg === 'auth/invalid-email') setError('Invalid email address.');
      else setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const bg = isDark ? '#080D19' : '#F7F4EF';
  const surface = isDark ? '#0F1626' : '#FFFFFF';
  const border = isDark ? '#2A3347' : '#E2E8F0';
  const text = isDark ? '#E8EDF5' : '#0F172A';
  const muted = isDark ? '#8892A4' : '#64748B';

  if (sent) {
    return (
      <View style={{ flex: 1, backgroundColor: bg }}>
        <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }}>
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: isDark ? 'rgba(15,92,92,0.2)' : 'rgba(15,92,92,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
            <CheckCircle size={36} color="#0f5c5c" />
          </View>
          <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: text, fontSize: 26, textAlign: 'center', marginBottom: 12 }}>
            Check Your Email
          </Text>
          <Text style={{ fontFamily: 'Inter_400Regular', color: muted, fontSize: 15, textAlign: 'center', lineHeight: 23, marginBottom: 32 }}>
            We've sent a password reset link to{'\n'}
            <Text style={{ color: '#0f5c5c', fontFamily: 'Inter_600SemiBold' }}>{email}</Text>
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={{ backgroundColor: '#0f5c5c', borderRadius: 14, paddingVertical: 15, paddingHorizontal: 40 }}
          >
            <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 15 }}>Back to Login</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 }}>
            <Pressable
              onPress={() => router.back()}
              style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: isDark ? '#1A2335' : '#F1F5F9', alignItems: 'center', justifyContent: 'center', marginRight: 16 }}
            >
              <ArrowLeft size={20} color={text} />
            </Pressable>
            <Text style={{ fontFamily: 'PlayfairDisplay_700Bold', color: text, fontSize: 22 }}>Reset Password</Text>
          </View>

          <View style={{ flex: 1, paddingHorizontal: 24 }}>
            <Text style={{ fontFamily: 'Inter_400Regular', color: muted, fontSize: 15, lineHeight: 23, marginBottom: 32 }}>
              Enter your email address and we'll send you a link to reset your password.
            </Text>

            {/* Email field */}
            <View style={{ marginBottom: 16 }}>
              <Text style={{ fontFamily: 'Inter_500Medium', color: text, fontSize: 13, marginBottom: 8 }}>Email Address</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: surface, borderWidth: 1, borderColor: error ? '#ef4444' : border, borderRadius: 14, paddingHorizontal: 16, height: 52 }}>
                <Mail size={18} color={muted} style={{ marginRight: 12 }} />
                <TextInput
                  value={email}
                  onChangeText={t => { setEmail(t); setError(''); }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  placeholder="you@example.com"
                  placeholderTextColor={muted}
                  style={{ flex: 1, fontFamily: 'Inter_400Regular', color: text, fontSize: 15 }}
                />
              </View>
              {error ? <Text style={{ fontFamily: 'Inter_400Regular', color: '#ef4444', fontSize: 12, marginTop: 6 }}>{error}</Text> : null}
            </View>

            <Pressable
              onPress={handleReset}
              disabled={loading}
              style={{ backgroundColor: '#0f5c5c', borderRadius: 14, height: 52, alignItems: 'center', justifyContent: 'center', opacity: loading ? 0.7 : 1 }}
            >
              {loading
                ? <ActivityIndicator color="white" />
                : <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 15 }}>Send Reset Link</Text>
              }
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
