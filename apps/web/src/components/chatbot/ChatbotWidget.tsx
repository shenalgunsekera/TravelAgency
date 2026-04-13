'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, Minimize2, Shield } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { saveChatMessage, subscribeToChatSession } from '@/lib/firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'admin';
  content: string;
  timestamp: Date;
}

const QUICK_REPLIES = [
  'What packages do you offer?',
  'Best time to visit Sri Lanka?',
  'Custom tour pricing?',
  'How do I book?',
];

function getOrCreateSessionId(): string {
  const key = 'seren_session_id';
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem(key, id);
  }
  return id;
}

export function ChatbotWidget() {
  const [isOpen,    setIsOpen]    = useState(false);
  const [messages,  setMessages]  = useState<Message[]>([
    { id: '0', role: 'assistant', content: "Hi! I'm Seren, your Sri Lanka travel guide. How can I help you plan the perfect journey today?", timestamp: new Date() },
  ]);
  const [input,   setInput]   = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sessionIdRef   = useRef<string>('');
  const { user, profile } = useAuth();

  useEffect(() => {
    sessionIdRef.current = getOrCreateSessionId();
  }, []);

  // Subscribe to real-time updates so admin replies appear instantly
  useEffect(() => {
    if (!sessionIdRef.current) return;
    const unsub = subscribeToChatSession(sessionIdRef.current, session => {
      if (!session.messages) return;
      const msgs: Message[] = session.messages.map((m, i) => ({
        id: i.toString(),
        role: m.role as Message['role'],
        content: m.content,
        timestamp: m.timestamp ? new Date((m.timestamp as unknown as { seconds: number }).seconds * 1000) : new Date(),
      }));
      // Only update if there are new messages from admin/assistant (don't overwrite user's typed input state)
      setMessages(prev => {
        const hasNewAdminMsg = msgs.some(m => m.role === 'admin' && !prev.find(p => p.id === m.id && p.content === m.content));
        if (hasNewAdminMsg || msgs.length !== prev.length) return msgs;
        return prev;
      });
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || loading) return;
    const sid = sessionIdRef.current;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Save user message to Firestore so admin can see it
    try {
      await saveChatMessage(sid, {
        role: 'user',
        content,
        ...(user && { userId: user.uid, userEmail: user.email, userName: profile?.displayName }),
      } as Parameters<typeof saveChatMessage>[1]);
    } catch { /* non-blocking */ }

    try {
      const history = [...messages, userMsg].slice(-10).map(m => ({ role: m.role === 'admin' ? 'assistant' : m.role, content: m.content }));
      const res  = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });
      const data = await res.json();
      const reply = data.reply || "I'm having trouble connecting. Please try again.";

      setMessages(prev => [...prev, { id: Date.now().toString() + 'a', role: 'assistant', content: reply, timestamp: new Date() }]);

      // Save AI reply to Firestore
      await saveChatMessage(sid, { role: 'assistant', content: reply });
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now().toString() + 'e',
        role: 'assistant',
        content: 'Connection error. Please email hello@serendibtravel.com for immediate help.',
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
    }
  }, [loading, messages, user, profile]);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-96 h-[520px] bg-white rounded-3xl shadow-lift border border-sand-200 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-forest-600 to-forest-500 px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-white text-sm">Seren</p>
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-green-300 animate-pulse" />
                    <p className="text-white/70 text-xs">Online · Sri Lanka Expert</p>
                  </div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="h-8 w-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all">
                <Minimize2 className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-sand-50">
              {messages.map((msg, i) => (
                <div key={msg.id ?? i} className={cn('flex gap-2.5', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
                  {msg.role !== 'user' && (
                    <div className={cn(
                      'h-7 w-7 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                      msg.role === 'admin' ? 'bg-forest-600' : 'bg-gold-100'
                    )}>
                      {msg.role === 'admin'
                        ? <Shield className="h-3.5 w-3.5 text-white" />
                        : <Bot className="h-3.5 w-3.5 text-gold-600" />}
                    </div>
                  )}
                  <div className={cn(
                    'max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed',
                    msg.role === 'user'
                      ? 'bg-forest-600 text-white rounded-tr-sm'
                      : msg.role === 'admin'
                        ? 'bg-white border border-forest-200 text-sand-900 rounded-tl-sm'
                        : 'bg-white border border-sand-200 text-sand-800 rounded-tl-sm'
                  )}>
                    {msg.role === 'admin' && (
                      <p className="text-[10px] font-bold text-forest-500 mb-1 uppercase tracking-wide">Team Serendib</p>
                    )}
                    {msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex gap-2.5">
                  <div className="h-7 w-7 rounded-full bg-gold-100 flex items-center justify-center shrink-0">
                    <Bot className="h-3.5 w-3.5 text-gold-600" />
                  </div>
                  <div className="bg-white border border-sand-200 px-4 py-3 rounded-2xl rounded-tl-sm">
                    <div className="flex gap-1.5">
                      {[0,1,2].map(i => (
                        <div key={i} className="h-2 w-2 rounded-full bg-sand-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick replies */}
            {messages.length === 1 && (
              <div className="px-4 py-2 flex flex-wrap gap-2 shrink-0 bg-sand-50 border-t border-sand-100">
                {QUICK_REPLIES.map(qr => (
                  <button
                    key={qr}
                    onClick={() => sendMessage(qr)}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-sand-200 text-sand-700 hover:bg-forest-600 hover:text-white hover:border-forest-600 transition-all"
                  >
                    {qr}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="px-4 pb-4 pt-2.5 border-t border-sand-200 bg-white shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
                  placeholder="Ask about Sri Lanka..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-sand-50 border border-sand-200 text-sm text-sand-900 placeholder:text-sand-400 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || loading}
                  className="h-10 w-10 rounded-xl bg-forest-600 hover:bg-forest-700 flex items-center justify-center text-white transition-all disabled:opacity-40 shrink-0"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.5, type: 'spring', stiffness: 200 }}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'fixed bottom-6 right-4 sm:right-6 z-50 h-14 w-14 rounded-2xl shadow-lift flex items-center justify-center transition-all duration-300',
          isOpen ? 'bg-red-500 hover:bg-red-600' : 'bg-forest-600 hover:bg-forest-700'
        )}
      >
        <AnimatePresence mode="wait">
          {isOpen
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><X className="h-6 w-6 text-white" /></motion.div>
            : <motion.div key="o" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}><MessageCircle className="h-6 w-6 text-white" /></motion.div>
          }
        </AnimatePresence>
        {!isOpen && (
          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-gold-400 border-2 border-white animate-pulse" />
        )}
      </motion.button>
    </>
  );
}
