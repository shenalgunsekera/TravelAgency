import { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView,
  Modal, KeyboardAvoidingView, Platform, Dimensions,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { MessageCircle, X, Send, Bot, Minimize2 } from 'lucide-react-native';
import { useThemeStore } from '@/store/useThemeStore';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const CHATBOT_API = process.env.EXPO_PUBLIC_CHATBOT_API_URL || 'https://your-deployed-site.vercel.app/api/chatbot';

const QUICK_REPLIES = ['What packages do you offer?', 'Best time to visit?', 'Custom pricing?'];

export function ChatbotFAB() {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', role: 'assistant', content: "Hi! I'm Seren, your Sri Lanka travel guide. How can I help you plan the perfect journey?" },
  ]);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (open) setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages, open]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(CHATBOT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].slice(-10).map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, {
        id: Date.now().toString() + 'a',
        role: 'assistant',
        content: data.reply || 'I\'m having trouble connecting. Please email hello@serendibtravel.com',
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now().toString() + 'e',
        role: 'assistant',
        content: 'Connection error. Please email hello@serendibtravel.com or call +94 11 200 0000.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* FAB */}
      <Pressable
        onPress={() => setOpen(true)}
        style={{
          position: 'absolute',
          bottom: 100,
          right: 20,
          height: 56,
          width: 56,
          borderRadius: 18,
          backgroundColor: '#0f5c5c',
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: '#0f5c5c',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.4,
          shadowRadius: 16,
          elevation: 8,
        }}
      >
        <MessageCircle size={24} color="white" />
        <View style={{ position: 'absolute', top: -4, right: -4, height: 14, width: 14, borderRadius: 7, backgroundColor: '#c9974c', borderWidth: 2, borderColor: isDark ? '#080D19' : '#F7F4EF' }} />
      </Pressable>

      {/* Chat Modal */}
      <Modal visible={open} animationType="slide" transparent presentationStyle="overCurrentContext">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
          <View style={{
            height: Dimensions.get('window').height * 0.75,
            backgroundColor: isDark ? '#0F1626' : '#FFFFFF',
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            overflow: 'hidden',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -8 },
            shadowOpacity: 0.2,
            shadowRadius: 24,
            elevation: 20,
          }}>
            {/* Header */}
            <View style={{ backgroundColor: '#0f5c5c', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={{ height: 40, width: 40, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={20} color="white" />
                  </View>
                  <View>
                    <Text style={{ fontFamily: 'Inter_600SemiBold', color: 'white', fontSize: 15 }}>Seren</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                      <View style={{ height: 7, width: 7, borderRadius: 3.5, backgroundColor: '#4ADE80' }} />
                      <Text style={{ fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.65)', fontSize: 11 }}>Sri Lanka Expert</Text>
                    </View>
                  </View>
                </View>
                <Pressable onPress={() => setOpen(false)} style={{ height: 36, width: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' }}>
                  <Minimize2 size={16} color="white" />
                </Pressable>
              </View>
            </View>

            {/* Messages */}
            <ScrollView
              ref={scrollRef}
              style={{ flex: 1 }}
              contentContainerStyle={{ padding: 16, gap: 10 }}
              showsVerticalScrollIndicator={false}
            >
              {messages.map(msg => (
                <View key={msg.id} style={{ flexDirection: msg.role === 'user' ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8 }}>
                  {msg.role === 'assistant' && (
                    <View style={{ height: 28, width: 28, borderRadius: 10, backgroundColor: '#0f5c5c', alignItems: 'center', justifyContent: 'center', marginBottom: 2 }}>
                      <Bot size={14} color="white" />
                    </View>
                  )}
                  <View style={{
                    maxWidth: '78%',
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: 18,
                    borderBottomLeftRadius: msg.role === 'assistant' ? 4 : 18,
                    borderBottomRightRadius: msg.role === 'user' ? 4 : 18,
                    backgroundColor: msg.role === 'user' ? '#0f5c5c' : isDark ? '#182035' : '#F1F5F9',
                  }}>
                    <Text style={{ fontFamily: 'Inter_400Regular', color: msg.role === 'user' ? 'white' : isDark ? '#E8EDF5' : '#0F172A', fontSize: 14, lineHeight: 21 }}>
                      {msg.content}
                    </Text>
                  </View>
                </View>
              ))}

              {loading && (
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
                  <View style={{ height: 28, width: 28, borderRadius: 10, backgroundColor: '#0f5c5c', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={14} color="white" />
                  </View>
                  <View style={{ paddingHorizontal: 14, paddingVertical: 12, borderRadius: 18, borderBottomLeftRadius: 4, backgroundColor: isDark ? '#182035' : '#F1F5F9', flexDirection: 'row', gap: 5 }}>
                    {[0, 1, 2].map(i => (
                      <View key={i} style={{ height: 8, width: 8, borderRadius: 4, backgroundColor: isDark ? '#8892A4' : '#94A3B8' }} />
                    ))}
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Quick replies */}
            {messages.length === 1 && (
              <View style={{ paddingHorizontal: 16, paddingBottom: 8, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {QUICK_REPLIES.map(qr => (
                  <Pressable key={qr} onPress={() => sendMessage(qr)} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, backgroundColor: isDark ? '#182035' : '#EFF6FF', borderWidth: 1, borderColor: isDark ? '#2A3347' : '#BFDBFE' }}>
                    <Text style={{ fontFamily: 'Inter_500Medium', color: '#0f5c5c', fontSize: 12 }}>{qr}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {/* Input */}
            <View style={{ paddingHorizontal: 16, paddingBottom: Platform.OS === 'ios' ? 24 : 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: isDark ? '#2A3347' : '#F1F5F9', flexDirection: 'row', gap: 10 }}>
              <TextInput
                value={input}
                onChangeText={setInput}
                onSubmitEditing={() => sendMessage(input)}
                placeholder="Ask about Sri Lanka..."
                placeholderTextColor={isDark ? '#8892A4' : '#94A3B8'}
                style={{ flex: 1, backgroundColor: isDark ? '#182035' : '#F8FAFC', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, fontFamily: 'Inter_400Regular', color: isDark ? '#E8EDF5' : '#0F172A', fontSize: 14 }}
                returnKeyType="send"
              />
              <Pressable
                onPress={() => sendMessage(input)}
                disabled={!input.trim() || loading}
                style={{ height: 48, width: 48, borderRadius: 16, backgroundColor: !input.trim() || loading ? '#9CA3AF' : '#0f5c5c', alignItems: 'center', justifyContent: 'center' }}
              >
                <Send size={18} color="white" />
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
