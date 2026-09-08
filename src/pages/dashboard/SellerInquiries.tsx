import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StatCard } from '@/components/dashboard/StatCard';
import { TableBlueprint, ColumnConfig } from '@/components/dashboard/TableBlueprint';
import { ChatModal } from '@/components/dashboard/ChatModal';
import { Avatar } from '@/components/ui/Avatar';
import {
    MessageSquareText, MailQuestion, Building2, CalendarDays,
    Send, CheckCheck, FileCheck, Calendar, DollarSign, Sparkles,
    Radio,
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthContext';
import { useRealtime } from '@/context/RealtimeContext';
import * as messagesApi from '@/api/messages';
import { ApiError } from '@/api/client';
import type { Conversation, Message } from '@/api/types';
import { formatRelativeTime } from '@/utils/format';
import { useInterval } from '@/hooks/useInterval';

const INBOX_SYNC_MS = 30000;

export const SellerInquiries: React.FC = () => {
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
    const [activeFilter, setActiveFilter] = useState<'all' | 'unread'>('all');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [threadLoading, setThreadLoading] = useState(false);
    const [replyBody, setReplyBody] = useState('');
    const [sending, setSending] = useState(false);
    const [sendError, setSendError] = useState('');
    const bottomRef = useRef<HTMLDivElement>(null);
    const typingTimerRef = useRef<any>(null);

    const loadInbox = (silent = false) => {
        if (!silent) setLoading(true);
        messagesApi.getInbox()
            .then((res) => setConversations(res?.conversations || []))
            .catch(() => setConversations([]))
            .finally(() => { if (!silent) setLoading(false); });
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

    // Scroll to bottom whenever thread updates or modal opens
    useEffect(() => {
        if (isModalOpen) {
            bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
            const timer = setTimeout(() => {
                bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [activeThreadMessages, isOtherPartyTyping, isModalOpen]);

    const otherPartyId   = (c: Conversation) => (c.sender_id === user?.id ? c.receiver_id   : c.sender_id);
    const otherPartyName = (c: Conversation) => (c.sender_id === user?.id ? c.receiver_name : c.sender_name);

    const kpiCounts = useMemo(() => ({
        all:    conversations.length,
        unread: conversations.filter((c) => Number(c.unread_count || 0) > 0).length,
    }), [conversations]);

    const filtered = useMemo(() =>
        activeFilter === 'unread'
            ? conversations.filter((c) => Number(c.unread_count || 0) > 0)
            : conversations,
    [conversations, activeFilter]);

    const openThread = async (conversation: Conversation) => {
        setSelectedConversation(conversation);
        setIsModalOpen(true);
        setThreadLoading(true);
        setSendError('');
        setReplyBody('');

        const otherId = otherPartyId(conversation);
        joinThread(otherId, conversation.listing_id);

        try {
            const { messages } = await messagesApi.getThread(otherId, conversation.listing_id || undefined);
            setActiveThreadMessages(messages);
            loadInbox(true);
        } finally {
            setThreadLoading(false);
        }
    };

    const handleCloseModal = () => {
        if (selectedConversation) {
            leaveThread(otherPartyId(selectedConversation), selectedConversation.listing_id);
        }
        setIsModalOpen(false);
        setSelectedConversation(null);
        setActiveThreadMessages([]);
        if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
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
        } catch (err) {
            setSendError(err instanceof ApiError ? err.message : 'Failed to send reply.');
        } finally {
            setSending(false);
        }
    };

    const QUICK_ACTION_CHIPS = [
        { label: 'Schedule Site Visit', icon: <Calendar size={13} />, text: 'Hello! This property is available for a site visit. When are you free to inspect it?' },
        { label: 'Send UPI Documents',  icon: <FileCheck size={13} />, text: 'Hi! All land title and UPI documentation are verified and ready for review.' },
        { label: 'Discuss Price Offer', icon: <DollarSign size={13} />, text: 'Thank you for your interest! What offer price do you have in mind?' },
    ];

    const columns: ColumnConfig<Conversation>[] = [
        {
            header: 'Buyer',
            render: (c) => (
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Avatar name={otherPartyName(c)} size="md" />
                        {Number(c.unread_count || 0) > 0 && (
                            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-amber-500 ring-2 ring-white animate-pulse" />
                        )}
                    </div>
                    <div className="min-w-0">
                        <h4 className="text-sm font-bold text-slate-800 truncate">{otherPartyName(c)}</h4>
                        <p className="text-[11px] text-slate-400 font-medium">Buyer Inquiry</p>
                    </div>
                </div>
            ),
        },
        {
            header: 'Property Reference',
            render: (c) => (
                <div className="flex items-center gap-2 max-w-[200px]">
                    <div className="p-1.5 rounded-lg flex-shrink-0" style={{ background: 'rgba(84,181,187,0.12)', color: '#54B5BB' }}>
                        <Building2 size={14} />
                    </div>
                    <span className="text-xs font-semibold text-slate-800 truncate">{c.listing_title || 'General Inquiry'}</span>
                </div>
            ),
        },
        {
            header: 'Last Message',
            render: (c) => <span className="text-slate-500 text-xs truncate max-w-[240px] block font-medium">{c.body}</span>,
        },
        {
            header: 'Date',
            render: (c) => formatRelativeTime(c.created_at),
            cellClassName: 'text-slate-400 text-xs font-semibold',
        },
        {
            header: 'Status',
            render: (c) => Number(c.unread_count || 0) > 0 ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-50 text-amber-600 border border-amber-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" /> {c.unread_count} new
                </span>
            ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                    <CheckCheck size={13} className="text-emerald-500" /> Read
                </span>
            ),
        },
        {
            header: 'Action', headerClassName: 'text-right', cellClassName: 'text-right',
            render: (c) => (
                <button
                    onClick={() => openThread(c)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-all hover:scale-105 border"
                    style={{ color: '#1B395F', background: 'rgba(27,57,95,0.08)', borderColor: 'rgba(27,57,95,0.15)' }}
                >
                    <MessageSquareText size={14} /> Open Thread
                </button>
            ),
        },
    ];

    return (
        <div className="space-y-8 font-sans antialiased">
            {/* Hero Banner */}
            <div className="relative overflow-hidden rounded-3xl p-8 text-white shadow-2xl border border-slate-800"
                style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1B395F 50%, #54B5BB 100%)' }}>
                <div className="absolute right-0 top-0 -mt-10 -mr-10 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-20"
                    style={{ background: '#54B5BB' }} />
                <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider mb-3 border"
                            style={{ background: 'rgba(84,181,187,0.2)', color: '#a7e8eb', borderColor: 'rgba(84,181,187,0.3)' }}>
                            <Sparkles size={12} /> Communication Hub
                        </span>
                        <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">Buyer Inquiries & Leads</h1>
                        <p className="text-slate-300 text-sm mt-1 max-w-xl">Respond to site visit requests, negotiate property transactions, and manage buyer leads.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 text-center">
                            <p className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">Total Leads</p>
                            <p className="text-xl font-black text-white">{kpiCounts.all}</p>
                        </div>
                        <div className="px-4 py-2.5 rounded-2xl backdrop-blur-md border text-center"
                            style={{ background: 'rgba(245,158,11,0.2)', borderColor: 'rgba(245,158,11,0.3)' }}>
                            <p className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">Unread</p>
                            <p className="text-xl font-black text-amber-400">{kpiCounts.unread}</p>
                        </div>
                        <div className="px-3.5 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                            <span className="text-xs font-bold text-slate-200">
                                {isConnected ? 'Live' : 'Connecting'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* KPI filter cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-xl">
                <StatCard title="Total Inquiries" value={String(kpiCounts.all)} icon={<MessageSquareText size={20} />}
                    accentGradient="teal" showSubtext={false} isActive={activeFilter === 'all'} onClick={() => setActiveFilter('all')} />
                <StatCard title="Unread Messages" value={String(kpiCounts.unread)} icon={<MailQuestion size={20} />}
                    accentGradient="amber" showSubtext={false} isActive={activeFilter === 'unread'} onClick={() => setActiveFilter('unread')} />
            </div>

            {/* Table */}
            <TableBlueprint data={filtered} columns={columns} isLoading={loading}
                emptyMessage={loading ? 'Loading conversations...' : 'No buyer inquiries found.'}
                searchPlaceholder="Search buyer or property..." searchKeys={['sender_name', 'receiver_name', 'listing_title']}
                totalItems={filtered.length} hasPrevPage={false} hasNextPage={false} />

            {/* ── Centered Chat Modal (replaces side drawer) ── */}
            <ChatModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={selectedConversation ? otherPartyName(selectedConversation) : 'Conversation'}
                subtitle={isConnected ? '⚡ Live Real-time Thread' : 'Live Inquiry Thread'}
                icon={<MessageSquareText size={18} />}
                footer={selectedConversation && (
                    <div className="space-y-3">
                        {/* Quick chips */}
                        <div>
                            <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">Quick Responses</p>
                            <div className="flex flex-wrap gap-2">
                                {QUICK_ACTION_CHIPS.map((chip, idx) => (
                                    <button key={idx} onClick={() => handleReply(chip.text)} disabled={sending}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                                        style={{ color: '#1B395F', background: 'rgba(84,181,187,0.1)', borderColor: 'rgba(84,181,187,0.25)' }}>
                                        {chip.icon} {chip.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        {sendError && <p className="text-xs font-bold text-red-500">{sendError}</p>}
                        <div className="flex gap-2 w-full">
                            <input type="text" value={replyBody} onChange={(e) => handleInputChange(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleReply()}
                                placeholder="Type your message reply..."
                                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all"
                                style={{ '--tw-ring-color': 'rgba(84,181,187,0.4)' } as React.CSSProperties}
                            />
                            <button onClick={() => handleReply()} disabled={sending || !replyBody.trim()}
                                className="px-5 py-3 text-white font-bold rounded-2xl shadow-lg flex items-center gap-2 text-sm disabled:opacity-40 transition-all hover:scale-105 active:scale-95 flex-shrink-0"
                                style={{ background: 'linear-gradient(135deg, #1B395F 0%, #54B5BB 100%)', boxShadow: '0 4px 14px rgba(27,57,95,0.3)' }}>
                                {sending ? 'Sending...' : <><Send size={15} /> Send</>}
                            </button>
                        </div>
                    </div>
                )}
            >
                {selectedConversation && (
                    <div className="space-y-5">
                        {/* Property banner */}
                        <div className="p-4 rounded-2xl border flex items-center justify-between gap-3"
                            style={{ background: 'rgba(84,181,187,0.08)', borderColor: 'rgba(84,181,187,0.2)' }}>
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="p-2.5 rounded-xl flex-shrink-0" style={{ background: 'rgba(84,181,187,0.15)', color: '#54B5BB' }}>
                                    <Building2 size={18} />
                                </div>
                                <div className="min-w-0">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider block" style={{ color: '#54B5BB' }}>Property Reference</span>
                                    <h4 className="text-sm font-bold text-slate-900 truncate">{selectedConversation.listing_title || 'Land Parcel Inquiry'}</h4>
                                </div>
                            </div>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                                <Radio size={12} className="animate-pulse" /> Real-time
                            </span>
                        </div>

                        {/* Messages */}
                        {threadLoading ? (
                            <div className="py-12 text-center text-sm text-slate-400 animate-pulse">Loading messages…</div>
                        ) : activeThreadMessages.length === 0 ? (
                            <div className="py-12 text-center text-sm text-slate-400">No messages yet. Send a message to start!</div>
                        ) : (
                            activeThreadMessages.map((m) => {
                                const isMine = m.sender_id === user?.id;
                                return (
                                    <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                            {isMine ? 'You (Seller)' : otherPartyName(selectedConversation)}
                                        </span>
                                        <div className={`max-w-[80%] rounded-3xl px-4 py-3 text-sm shadow-sm ${isMine ? 'text-white' : 'bg-white border border-slate-200 text-slate-800'}`}
                                            style={isMine ? { background: 'linear-gradient(135deg, #1B395F 0%, #54B5BB 100%)' } : {}}>
                                            <p className="leading-relaxed font-medium">{m.body}</p>
                                        </div>
                                        <div className="mt-1 flex items-center gap-1.5 text-[10px] font-semibold text-slate-400">
                                            <CalendarDays size={11} /> {formatRelativeTime(m.created_at)}
                                            {isMine && (
                                                <span className="inline-flex items-center gap-0.5 ml-1">
                                                    {m.is_read ? (
                                                        <CheckCheck size={12} className="text-emerald-500" />
                                                    ) : (
                                                        <span className="text-slate-300">Delivered</span>
                                                    )}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}

                        {/* Live typing indicator */}
                        {isOtherPartyTyping && (
                            <div className="flex items-center gap-2 p-2 px-3 rounded-full bg-slate-100/80 border border-slate-200/60 w-fit text-xs text-slate-500 animate-pulse">
                                <div className="flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-[#54B5BB] rounded-full animate-bounce" />
                                    <span className="w-1.5 h-1.5 bg-[#54B5BB] rounded-full animate-bounce [animation-delay:0.15s]" />
                                    <span className="w-1.5 h-1.5 bg-[#54B5BB] rounded-full animate-bounce [animation-delay:0.3s]" />
                                </div>
                                <span className="font-medium text-slate-600">{otherPartyName(selectedConversation)} is typing...</span>
                            </div>
                        )}

                        <div ref={bottomRef} />
                    </div>
                )}
            </ChatModal>
        </div>
    );
};
