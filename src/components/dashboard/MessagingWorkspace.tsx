import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CalendarDays,
  CheckCheck,
  DollarSign,
  ExternalLink,
  FileCheck,
  MessageSquareText,
  Radio,
  Search,
  Send,
} from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/components/auth/AuthContext';
import { useRealtime } from '@/context/RealtimeContext';
import * as messagesApi from '@/api/messages';
import { ApiError } from '@/api/client';
import type { Conversation } from '@/api/types';
import { formatRelativeTime } from '@/utils/format';
import { useInterval } from '@/hooks/useInterval';

const INBOX_SYNC_MS = 30000;

interface MessagingWorkspaceProps {
  mode: 'buyer' | 'seller';
}

export const MessagingWorkspace: React.FC<MessagingWorkspaceProps> = ({ mode }) => {
  const { user } = useAuth();
  const {
    isConnected,
    activeThreadMessages,
    setActiveThreadMessages,
    isOtherPartyTyping,
    joinThread,
    leaveThread,
    sendTyping,
    onInboxUpdated,
  } = useRealtime();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [inboxError, setInboxError] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'unread'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [threadLoading, setThreadLoading] = useState(false);
  const [replyBody, setReplyBody] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);
  const autoSelectedRef = useRef(false);

  const loadInbox = (silent = false) => {
    if (!silent) {
      setLoading(true);
      setInboxError('');
    }
    messagesApi
      .getInbox()
      .then((res) => {
        setConversations(res?.conversations || []);
        setInboxError('');
      })
      .catch((err) => {
        if (!silent) {
          setConversations([]);
          setInboxError(err instanceof ApiError ? err.message : 'Unable to load conversations.');
        }
      })
      .finally(() => {
        if (!silent) setLoading(false);
      });
  };

  useEffect(() => {
    loadInbox();
    const unsub = onInboxUpdated ? onInboxUpdated(() => loadInbox(true)) : undefined;
    return () => {
      if (unsub) unsub();
    };
  }, [onInboxUpdated]);

  useInterval(() => {
    if (!document.hidden) loadInbox(true);
  }, INBOX_SYNC_MS);

  const otherPartyId = (c: Conversation) => (c.sender_id === user?.id ? c.receiver_id : c.sender_id);
  const otherPartyName = (c: Conversation) => (c.sender_id === user?.id ? c.receiver_name : c.sender_name);

  const kpiCounts = useMemo(
    () => ({
      all: conversations.length,
      unread: conversations.filter((c) => Number(c.unread_count || 0) > 0).length,
    }),
    [conversations]
  );

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conversations.filter((c) => {
      if (activeFilter === 'unread' && Number(c.unread_count || 0) === 0) return false;
      if (!q) return true;
      const partner = (otherPartyName(c) || '').toLowerCase();
      const listing = (c.listing_title || '').toLowerCase();
      const body = (c.body || '').toLowerCase();
      return partner.includes(q) || listing.includes(q) || body.includes(q);
    });
  }, [conversations, activeFilter, searchQuery, user?.id]);

  const openThread = async (conversation: Conversation) => {
    if (selectedConversation && selectedConversation.id !== conversation.id) {
      leaveThread(otherPartyId(selectedConversation), selectedConversation.listing_id);
    }
    setSelectedConversation(conversation);
    setThreadLoading(true);
    setSendError('');
    setReplyBody('');

    const otherId = otherPartyId(conversation);
    joinThread(otherId, conversation.listing_id);

    try {
      const { messages } = await messagesApi.getThread(otherId, conversation.listing_id || undefined);
      setActiveThreadMessages(messages);
      loadInbox(true);
      window.dispatchEvent(new CustomEvent('gw:inbox-updated'));
    } catch {
      setActiveThreadMessages([]);
    } finally {
      setThreadLoading(false);
    }
  };

  // Auto-open first conversation on desktop screens
  useEffect(() => {
    if (!autoSelectedRef.current && !loading && conversations.length > 0 && window.innerWidth >= 1024) {
      autoSelectedRef.current = true;
      openThread(conversations[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, conversations.length]);

  useEffect(() => {
    return () => {
      if (selectedConversation) {
        leaveThread(otherPartyId(selectedConversation), selectedConversation.listing_id);
      }
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThreadMessages.length, isOtherPartyTyping]);

  const handleCloseMobileThread = () => {
    if (selectedConversation) {
      leaveThread(otherPartyId(selectedConversation), selectedConversation.listing_id);
    }
    setSelectedConversation(null);
    setActiveThreadMessages([]);
  };

  const handleInputChange = (text: string) => {
    setReplyBody(text);
    if (!selectedConversation) return;
    sendTyping(otherPartyId(selectedConversation), true, selectedConversation.listing_id);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      sendTyping(otherPartyId(selectedConversation), false, selectedConversation.listing_id);
    }, 1500);
  };

  const handleReply = async (textToSend?: string) => {
    const messageText = textToSend || replyBody;
    if (!selectedConversation || !messageText.trim()) return;
    setSending(true);
    setSendError('');

    sendTyping(otherPartyId(selectedConversation), false, selectedConversation.listing_id);

    try {
      const receiverId = otherPartyId(selectedConversation);
      const res = await messagesApi.sendMessage({
        receiver_id: receiverId,
        body: messageText.trim(),
        listing_id: selectedConversation.listing_id || undefined,
      });

      if (!textToSend) setReplyBody('');

      if (res?.message) {
        setActiveThreadMessages((prev) => {
          if (prev.some((m) => m.id === res.message.id)) return prev;
          return [...prev, res.message];
        });
      } else {
        const { messages } = await messagesApi.getThread(receiverId, selectedConversation.listing_id || undefined);
        setActiveThreadMessages(messages);
      }
      loadInbox(true);
      window.dispatchEvent(new CustomEvent('gw:inbox-updated'));
    } catch (err) {
      setSendError(err instanceof ApiError ? err.message : 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const quickChips =
    mode === 'buyer'
      ? [
          {
            label: 'Request Site Visit',
            icon: <Calendar size={12} />,
            text: 'Hello! I am interested in visiting this land parcel. Which day works best for an inspection?',
          },
          {
            label: 'Ask for UPI / Title',
            icon: <FileCheck size={12} />,
            text: 'Hello! Could you confirm the parcel UPI and land title status for verification?',
          },
          {
            label: 'Discuss Offer',
            icon: <DollarSign size={12} />,
            text: 'Hi! I would like to discuss an offer for this property.',
          },
        ]
      : [
          {
            label: 'Offer Site Visit',
            icon: <Calendar size={12} />,
            text: 'Hello! This parcel is available for an on-site visit. When would you like to view it?',
          },
          {
            label: 'Confirm UPI Docs',
            icon: <FileCheck size={12} />,
            text: 'Hi! The land title and UPI documentation are verified and ready to inspect during your visit.',
          },
          {
            label: 'Discuss Pricing',
            icon: <DollarSign size={12} />,
            text: 'Thank you for your inquiry! Let me know your preferred terms or offer price.',
          },
        ];

  const isBuyerMode = mode === 'buyer';

  return (
    <div className="space-y-6 font-sans antialiased">
      {/* Compact Header */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0B1526] via-[#102038] to-[#0A121E] p-6 text-white border border-slate-800/90 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-400">
              {isBuyerMode ? 'GW LAND · Buyer Hub' : 'GW LAND · Seller Hub'}
            </p>
            <h1 className="text-2xl font-black tracking-tight mt-1">
              {isBuyerMode ? 'Messages & Seller Threads' : 'Buyer Inquiries & Leads'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {isBuyerMode
                ? 'Coordinate site visits, request UPI records, and negotiate directly with landowners.'
                : 'Respond to buyer inquiries, arrange property inspections, and close deals faster.'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/10 text-center">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-300">Threads</span>
              <span className="text-base font-black tabular-nums">{kpiCounts.all}</span>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-teal-500/20 border border-teal-400/30 text-center">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-300">Unread</span>
              <span className="text-base font-black text-teal-300 tabular-nums">{kpiCounts.unread}</span>
            </div>
            <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/10 flex items-center gap-2 text-xs font-bold">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <span>{isConnected ? 'Live' : 'Sync'}</span>
            </div>
          </div>
        </div>
      </div>

      {inboxError && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-red-700 dark:text-red-300">{inboxError}</p>
          <button
            type="button"
            onClick={() => loadInbox()}
            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Split-Pane Messaging Shell */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#111A29] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-[340px_1fr] min-h-[580px] lg:h-[680px]">
        {/* Left Pane: Conversation List */}
        <div
          className={`border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-slate-800 flex flex-col min-h-0 ${
            selectedConversation ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Search + Filter */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
            <div className="relative">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isBuyerMode ? 'Search seller or parcel...' : 'Search buyer or parcel...'}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-xs font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
              />
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800/60 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className={`py-1.5 rounded-lg transition-colors cursor-pointer tabular-nums ${
                  activeFilter === 'all'
                    ? 'bg-white dark:bg-[#0E2038] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                All ({kpiCounts.all})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter('unread')}
                className={`py-1.5 rounded-lg transition-colors cursor-pointer tabular-nums ${
                  activeFilter === 'unread'
                    ? 'bg-white dark:bg-[#0E2038] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Unread ({kpiCounts.unread})
              </button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 custom-scrollbar">
            {loading ? (
              <div className="p-6 text-center text-xs text-slate-400 animate-pulse">Loading conversations...</div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <MessageSquareText size={28} className="mx-auto text-slate-300 dark:text-slate-600" />
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {conversations.length === 0
                    ? isBuyerMode
                      ? 'No conversations yet. Message a seller from any parcel listing.'
                      : 'No buyer inquiries yet.'
                    : 'No conversations match your filter.'}
                </p>
              </div>
            ) : (
              filteredConversations.map((c) => {
                const isSelected = selectedConversation?.id === c.id;
                const unread = Number(c.unread_count || 0);
                const partner = otherPartyName(c);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => openThread(c)}
                    className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-teal-50/70 dark:bg-teal-950/30 border-l-2 border-l-teal-500'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <Avatar name={partner} size="md" />
                      {unread > 0 && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-teal-500 ring-2 ring-white dark:ring-[#111A29]" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                          {partner}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400 shrink-0 tabular-nums">
                          {formatRelativeTime(c.created_at)}
                        </span>
                      </div>

                      <p className="text-[11px] font-bold text-teal-700 dark:text-teal-400 truncate mt-0.5">
                        {c.listing_title || 'General Land Inquiry'}
                      </p>

                      <div className="flex items-center justify-between gap-2 mt-1">
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{c.body}</p>
                        {unread > 0 && (
                          <span className="px-1.5 py-0.5 rounded-md bg-teal-600 text-white text-[10px] font-extrabold tabular-nums shrink-0">
                            {unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Active Thread */}
        <div
          className={`flex flex-col min-h-0 bg-slate-50/40 dark:bg-slate-950/30 ${
            selectedConversation ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {selectedConversation ? (
            <>
              {/* Thread Header */}
              <div className="p-4 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111A29] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={handleCloseMobileThread}
                    aria-label="Back to conversations"
                    className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <Avatar name={otherPartyName(selectedConversation)} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {otherPartyName(selectedConversation)}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        <Radio size={10} /> {isConnected ? 'Live' : 'Synced'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                      <Building2 size={12} className="text-teal-600 dark:text-teal-400 shrink-0" />
                      <span className="truncate">{selectedConversation.listing_title || 'General Inquiry'}</span>
                    </div>
                  </div>
                </div>

                {selectedConversation.listing_slug && (
                  <Link
                    to={`/properties/${selectedConversation.listing_slug}`}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
                  >
                    <span className="hidden sm:inline">View Parcel</span>
                    <ExternalLink size={13} />
                  </Link>
                )}
              </div>

              {/* Messages Stream */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar">
                {threadLoading ? (
                  <div className="py-16 text-center text-xs text-slate-400 animate-pulse">Loading thread...</div>
                ) : activeThreadMessages.length === 0 ? (
                  <div className="py-16 text-center text-xs text-slate-400">
                    No messages yet. Send the first message below.
                  </div>
                ) : (
                  activeThreadMessages.map((m) => {
                    const isMine = m.sender_id === user?.id;
                    return (
                      <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 px-1">
                          {isMine ? 'You' : otherPartyName(selectedConversation)}
                        </span>
                        <div
                          className={`max-w-[82%] sm:max-w-[72%] rounded-2xl px-4 py-3 text-sm shadow-xs ${
                            isMine
                              ? 'bg-[#0E2038] dark:bg-teal-600 text-white'
                              : 'bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          <p className="leading-relaxed whitespace-pre-wrap">{m.body}</p>
                        </div>
                        <div className="mt-1 px-1 flex items-center gap-1.5 text-[10px] font-semibold text-slate-400">
                          <CalendarDays size={10} />
                          <span>{formatRelativeTime(m.created_at)}</span>
                          {isMine && (
                            <span className="inline-flex items-center gap-0.5 ml-1">
                              {m.is_read ? (
                                <CheckCheck size={12} className="text-emerald-500" />
                              ) : (
                                <span className="text-slate-400">Sent</span>
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}

                {isOtherPartyTyping && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-fit text-xs text-slate-500 dark:text-slate-300">
                    <span className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-pulse" />
                    <span>{otherPartyName(selectedConversation)} is typing...</span>
                  </div>
                )}
                <div ref={threadEndRef} />
              </div>

              {/* Composer */}
              <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111A29] space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {quickChips.map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleReply(chip.text)}
                      disabled={sending}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-300 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {chip.icon} {chip.label}
                    </button>
                  ))}
                </div>

                {sendError && <p className="text-xs font-bold text-rose-500">{sendError}</p>}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyBody}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleReply()}
                    placeholder={isBuyerMode ? 'Write a message to the seller...' : 'Write a reply to the buyer...'}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                  />
                  <button
                    type="button"
                    onClick={() => handleReply()}
                    disabled={sending || !replyBody.trim()}
                    className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 shrink-0"
                  >
                    <Send size={14} />
                    <span>{sending ? 'Sending...' : 'Send'}</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
                <MessageSquareText size={22} />
              </div>
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">Select a conversation</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mt-1">
                Choose a thread on the left to inspect parcel context, message history, and respond in real time.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
