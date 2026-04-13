'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { MessageSquare, Send, CheckCircle, Circle, User, Bot, Shield, Search, RefreshCw } from 'lucide-react';
import {
  subscribeToChatSessions,
  subscribeToChatSession,
  sendAdminChatReply,
  resolveChatSession,
  type ChatSession,
  type ChatMessage,
} from '@/lib/firebase/firestore';
import { cn } from '@/lib/utils/cn';

function timeAgo(ts?: { seconds: number }): string {
  if (!ts?.seconds) return '';
  const diff = Math.floor(Date.now() / 1000) - ts.seconds;
  if (diff < 60)    return 'just now';
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(ts.seconds * 1000).toLocaleDateString();
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser  = msg.role === 'user';
  const isAdmin = msg.role === 'admin';
  const isBot   = msg.role === 'assistant';

  return (
    <div className={cn('flex gap-2.5 mb-3', isUser ? 'flex-row' : 'flex-row-reverse')}>
      {/* Avatar */}
      <div className={cn(
        'h-7 w-7 rounded-full flex items-center justify-center shrink-0 mt-0.5',
        isUser ? 'bg-sand-200' : isAdmin ? 'bg-forest-600' : 'bg-gold-100'
      )}>
        {isUser ? <User className="h-3.5 w-3.5 text-sand-600" />
         : isAdmin ? <Shield className="h-3.5 w-3.5 text-white" />
         : <Bot className="h-3.5 w-3.5 text-gold-600" />}
      </div>

      <div className={cn('max-w-[75%] flex flex-col gap-0.5', isUser ? 'items-start' : 'items-end')}>
        <div className={cn(
          'px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed',
          isUser
            ? 'bg-white border border-sand-200 text-sand-800 rounded-tl-sm'
            : isAdmin
              ? 'bg-forest-600 text-white rounded-tr-sm'
              : 'bg-gold-50 border border-gold-100 text-sand-800 rounded-tr-sm'
        )}>
          {msg.content}
        </div>
        <span className="text-[10px] text-sand-400 px-1">
          {isAdmin ? 'Admin · ' : isBot ? 'AI · ' : ''}{timeAgo(msg.timestamp as unknown as { seconds: number })}
        </span>
      </div>
    </div>
  );
}

export default function AdminChatsPage() {
  const [sessions,     setSessions]     = useState<ChatSession[]>([]);
  const [activeId,     setActiveId]     = useState<string | null>(null);
  const [activeSession,setActiveSession]= useState<ChatSession | null>(null);
  const [reply,        setReply]        = useState('');
  const [sending,      setSending]      = useState(false);
  const [search,       setSearch]       = useState('');
  const [filter,       setFilter]       = useState<'all' | 'open' | 'resolved'>('all');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Subscribe to all sessions list
  useEffect(() => {
    const unsub = subscribeToChatSessions(setSessions);
    return unsub;
  }, []);

  // Subscribe to active session in real time
  useEffect(() => {
    if (!activeId) return;
    const unsub = subscribeToChatSession(activeId, setActiveSession);
    return unsub;
  }, [activeId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages]);

  const handleSend = async () => {
    if (!reply.trim() || !activeId || sending) return;
    setSending(true);
    try {
      await sendAdminChatReply(activeId, reply.trim());
      setReply('');
    } catch {
      alert('Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  const handleResolve = async (id: string) => {
    try {
      await resolveChatSession(id);
      if (activeId === id) setActiveSession(prev => prev ? { ...prev, resolved: true } : prev);
    } catch {
      alert('Failed to resolve');
    }
  };

  const filteredSessions = sessions
    .filter(s => filter === 'all' || (filter === 'open' ? !s.resolved : s.resolved))
    .filter(s => {
      if (!search) return true;
      const q = search.toLowerCase();
      const lastMsg = s.messages?.[s.messages.length - 1]?.content ?? '';
      return s.id.toLowerCase().includes(q) || lastMsg.toLowerCase().includes(q) ||
        s.userEmail?.toLowerCase().includes(q) || s.userName?.toLowerCase().includes(q);
    });

  const unreadCount = sessions.filter(s => s.unreadByAdmin && !s.resolved).length;

  return (
    <div className="flex h-[calc(100vh-0px)] lg:h-screen overflow-hidden">

      {/* Sidebar — sessions list */}
      <div className="w-80 shrink-0 bg-white border-r border-sand-200 flex flex-col">
        {/* Header */}
        <div className="px-4 py-4 border-b border-sand-200">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="font-bold text-sand-900 text-base">Live Chats</h1>
              {unreadCount > 0 && (
                <span className="text-xs text-forest-600 font-semibold">{unreadCount} unread</span>
              )}
            </div>
            <div className="flex gap-1 bg-sand-50 rounded-lg p-1">
              {(['all','open','resolved'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)} className={cn(
                  'px-2.5 py-1 rounded-md text-[11px] font-bold capitalize transition-all',
                  filter === f ? 'bg-white text-sand-900 shadow-sm' : 'text-sand-400 hover:text-sand-700'
                )}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-sand-400" />
            <input
              type="text"
              placeholder="Search chats..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-lg border border-sand-200 text-xs text-sand-800 placeholder:text-sand-400 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent"
            />
          </div>
        </div>

        {/* Sessions list */}
        <div className="flex-1 overflow-y-auto">
          {filteredSessions.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="h-8 w-8 text-sand-300 mx-auto mb-2" />
              <p className="text-sand-400 text-sm">No chats yet</p>
            </div>
          ) : (
            filteredSessions.map(session => {
              const lastMsg = session.messages?.[session.messages.length - 1];
              const isActive = activeId === session.id;
              return (
                <button
                  key={session.id}
                  onClick={() => setActiveId(session.id)}
                  className={cn(
                    'w-full text-left px-4 py-3.5 border-b border-sand-100 hover:bg-sand-50 transition-colors',
                    isActive && 'bg-forest-50 border-l-2 border-l-forest-500'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={cn(
                        'h-2 w-2 rounded-full shrink-0 mt-1',
                        session.resolved ? 'bg-sand-300' : session.unreadByAdmin ? 'bg-forest-500' : 'bg-gold-400'
                      )} />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-sand-900 truncate">
                          {session.userName ?? session.userEmail ?? session.id.slice(-8)}
                        </p>
                        <p className="text-xs text-sand-400 truncate mt-0.5">
                          {lastMsg?.content?.slice(0, 50) ?? 'No messages'}...
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[10px] text-sand-400">{timeAgo(session.updatedAt as unknown as { seconds: number })}</span>
                      {session.resolved ? (
                        <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                      ) : session.unreadByAdmin ? (
                        <span className="h-4 w-4 rounded-full bg-forest-600 text-white text-[9px] font-bold flex items-center justify-center">!</span>
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-sand-300" />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-1.5 ml-4">
                    <span className="text-[10px] text-sand-400">{session.messages?.length ?? 0} messages</span>
                    {session.resolved && (
                      <span className="text-[10px] bg-green-50 text-green-600 px-1.5 py-0.5 rounded-full font-semibold">resolved</span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col bg-sand-50 min-w-0">
        {!activeId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <MessageSquare className="h-16 w-16 text-sand-300 mb-4" />
            <h2 className="font-bold text-sand-700 text-lg mb-1">Select a conversation</h2>
            <p className="text-sand-400 text-sm">Choose a chat from the sidebar to view and reply</p>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div className="bg-white border-b border-sand-200 px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-sand-900">
                  {activeSession?.userName ?? activeSession?.userEmail ?? `Session ${activeId.slice(-8)}`}
                </p>
                <p className="text-xs text-sand-400">
                  {activeSession?.messages?.length ?? 0} messages · {activeSession?.resolved ? 'Resolved' : 'Open'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!activeSession?.resolved && (
                  <button
                    onClick={() => handleResolve(activeId)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-green-50 text-green-700 text-xs font-bold hover:bg-green-100 transition-colors border border-green-200"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    Resolve
                  </button>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {!activeSession ? (
                <div className="flex items-center justify-center h-full">
                  <RefreshCw className="h-6 w-6 text-sand-400 animate-spin" />
                </div>
              ) : activeSession.messages?.length === 0 ? (
                <div className="text-center text-sand-400 text-sm py-8">No messages in this session</div>
              ) : (
                activeSession.messages.map((msg, i) => (
                  <MessageBubble key={i} msg={msg} />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply box */}
            {!activeSession?.resolved ? (
              <div className="bg-white border-t border-sand-200 p-4">
                <div className="flex gap-3">
                  <textarea
                    value={reply}
                    onChange={e => setReply(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                    placeholder="Type a reply... (Enter to send, Shift+Enter for new line)"
                    rows={2}
                    className="flex-1 resize-none rounded-xl border border-sand-200 bg-sand-50 px-4 py-2.5 text-sm text-sand-900 placeholder:text-sand-400 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all"
                  />
                  <button
                    onClick={handleSend}
                    disabled={!reply.trim() || sending}
                    className="h-11 w-11 flex items-center justify-center rounded-xl bg-forest-600 text-white hover:bg-forest-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all self-end shrink-0"
                  >
                    {sending
                      ? <RefreshCw className="h-4 w-4 animate-spin" />
                      : <Send className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-sand-400 mt-1.5 pl-1">This reply will appear in the user's chat widget in real time</p>
              </div>
            ) : (
              <div className="bg-green-50 border-t border-green-200 px-6 py-4 text-center text-sm text-green-700 font-semibold flex items-center justify-center gap-2">
                <CheckCircle className="h-4 w-4" /> This conversation is resolved
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
