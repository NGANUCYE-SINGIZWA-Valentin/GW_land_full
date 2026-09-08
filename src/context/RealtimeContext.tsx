// src/context/RealtimeContext.tsx
// Real-time WebSocket provider for in-app messaging, live typing, read receipts,
// automated price update alerts, and seller inquiry notifications.

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { getToken } from '@/api/client';
import type { Message } from '@/api/types';
import { Sparkles, Bell, DollarSign, MessageSquare, Check, X } from 'lucide-react';

export interface PriceAlertNotification {
  id: string;
  type: 'price_update';
  listing_id: string;
  listing_title: string;
  listing_slug: string;
  old_price_display: string;
  new_price_display: string;
  is_price_drop: boolean;
  timestamp: string;
}

export interface InquiryAlertNotification {
  id: string;
  type: 'new_inquiry';
  buyer_name: string;
  listing_title: string;
  listing_id: string | null;
  snippet: string;
  timestamp: string;
}

export type ToastNotification = PriceAlertNotification | InquiryAlertNotification;

interface RealtimeContextValue {
  isConnected: boolean;
  activeThreadMessages: Message[];
  setActiveThreadMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  isOtherPartyTyping: boolean;
  joinThread: (otherUserId: string, listingId?: string | null) => void;
  leaveThread: (otherUserId: string, listingId?: string | null) => void;
  sendRealtimeMessage: (receiverId: string, body: string, listingId?: string | null) => boolean;
  sendTyping: (receiverId: string, isTyping: boolean, listingId?: string | null) => void;
  markThreadAsRead: (otherUserId: string, listingId?: string | null) => void;
  onNewMessageReceived?: (cb: (msg: Message) => void) => () => void;
  onInboxUpdated?: (cb: () => void) => () => void;
  notifications: ToastNotification[];
  dismissNotification: (id: string) => void;
}

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

export const RealtimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [activeThreadMessages, setActiveThreadMessages] = useState<Message[]>([]);
  const [isOtherPartyTyping, setIsOtherPartyTyping] = useState(false);
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<any>(null);
  const currentThreadKeyRef = useRef<string | null>(null);
  const typingTimeoutRef = useRef<any>(null);
  const newMessageListenersRef = useRef<Set<(msg: Message) => void>>(new Set());
  const inboxUpdateListenersRef = useRef<Set<() => void>>(new Set());

  // Dismiss notification toast
  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Connect WebSocket
  const connect = useCallback(() => {
    const token = getToken();
    if (!token || !user) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setIsConnected(false);
      return;
    }

    // Determine host and protocol
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws?token=${encodeURIComponent(token)}`;

    try {
      const socket = new WebSocket(wsUrl);
      wsRef.current = socket;

      socket.onopen = () => {
        setIsConnected(true);
        // Authenticate explicitly as well
        socket.send(JSON.stringify({ type: 'auth', token }));
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          handleIncomingMessage(data);
        } catch (e) {
          // ignore parsing error
        }
      };

      socket.onclose = () => {
        setIsConnected(false);
        wsRef.current = null;
        // Exponential reconnect attempt
        if (!reconnectTimeoutRef.current) {
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectTimeoutRef.current = null;
            connect();
          }, 3000);
        }
      };

      socket.onerror = () => {
        socket.close();
      };
    } catch (err) {
      console.warn('Real-time connection error:', err);
    }
  }, [user]);

  const handleIncomingMessage = useCallback((data: any) => {
    switch (data.type) {
      case 'new_message': {
        const msg: Message = data.message;
        // 1. Notify listeners
        newMessageListenersRef.current.forEach((fn) => fn(msg));

        // 2. If viewing this thread, append message
        const currentThreadKey = currentThreadKeyRef.current;
        if (currentThreadKey) {
          const [otherId, listingId] = currentThreadKey.split('::');
          const isSender = msg.sender_id === otherId;
          const isReceiver = msg.receiver_id === otherId;
          const matchesListing = !listingId || listingId === 'none' || String(msg.listing_id || '') === listingId;

          if ((isSender || isReceiver) && matchesListing) {
            setActiveThreadMessages((prev) => {
              // Avoid duplicates
              if (prev.some((m) => m.id === msg.id)) return prev;
              return [...prev, msg];
            });

            // Mark read if we are the recipient
            if (msg.receiver_id === user?.id && wsRef.current?.readyState === WebSocket.OPEN) {
              wsRef.current.send(JSON.stringify({
                type: 'mark_read',
                other_user_id: otherId,
                listing_id: listingId === 'none' ? null : listingId,
              }));
            }
          }
        }
        break;
      }

      case 'inbox_updated': {
        inboxUpdateListenersRef.current.forEach((fn) => fn());
        break;
      }

      case 'user_typing': {
        const currentThreadKey = currentThreadKeyRef.current;
        if (currentThreadKey) {
          const [otherId] = currentThreadKey.split('::');
          if (data.sender_id === otherId) {
            setIsOtherPartyTyping(Boolean(data.is_typing));
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            if (data.is_typing) {
              typingTimeoutRef.current = setTimeout(() => {
                setIsOtherPartyTyping(false);
              }, 4000);
            }
          }
        }
        break;
      }

      case 'messages_read': {
        const currentThreadKey = currentThreadKeyRef.current;
        if (currentThreadKey) {
          const [otherId] = currentThreadKey.split('::');
          if (data.reader_id === otherId) {
            setActiveThreadMessages((prev) =>
              prev.map((m) => (m.sender_id === user?.id ? { ...m, is_read: true } : m))
            );
          }
        }
        break;
      }

      case 'price_update_alert': {
        const notif: PriceAlertNotification = {
          id: `price_${Date.now()}_${Math.random()}`,
          type: 'price_update',
          listing_id: data.listing_id,
          listing_title: data.listing_title,
          listing_slug: data.listing_slug,
          old_price_display: data.old_price_display,
          new_price_display: data.new_price_display,
          is_price_drop: data.is_price_drop,
          timestamp: data.timestamp,
        };
        setNotifications((prev) => [notif, ...prev.slice(0, 4)]);
        break;
      }

      case 'new_inquiry_alert': {
        const notif: InquiryAlertNotification = {
          id: `inquiry_${Date.now()}_${Math.random()}`,
          type: 'new_inquiry',
          buyer_name: data.buyer_name,
          listing_title: data.listing_title,
          listing_id: data.listing_id,
          snippet: data.snippet,
          timestamp: data.timestamp,
        };
        setNotifications((prev) => [notif, ...prev.slice(0, 4)]);
        break;
      }

      default:
        break;
    }
  }, [user]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  // Join a specific thread room
  const joinThread = useCallback((otherUserId: string, listingId?: string | null) => {
    const key = `${otherUserId}::${listingId || 'none'}`;
    currentThreadKeyRef.current = key;
    setIsOtherPartyTyping(false);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'join_thread',
        other_user_id: otherUserId,
        listing_id: listingId || null,
      }));
    }
  }, []);

  // Leave a thread room
  const leaveThread = useCallback((otherUserId: string, listingId?: string | null) => {
    currentThreadKeyRef.current = null;
    setIsOtherPartyTyping(false);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'leave_thread',
        other_user_id: otherUserId,
        listing_id: listingId || null,
      }));
    }
  }, []);

  // Send message via WebSocket
  const sendRealtimeMessage = useCallback(
    (receiverId: string, body: string, listingId?: string | null): boolean => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          type: 'send_message',
          receiver_id: receiverId,
          listing_id: listingId || null,
          body,
        }));
        return true;
      }
      return false;
    },
    []
  );

  // Send typing indicator
  const sendTyping = useCallback(
    (receiverId: string, isTyping: boolean, listingId?: string | null) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          type: 'typing',
          receiver_id: receiverId,
          listing_id: listingId || null,
          is_typing: isTyping,
        }));
      }
    },
    []
  );

  // Mark thread as read
  const markThreadAsRead = useCallback(
    (otherUserId: string, listingId?: string | null) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          type: 'mark_read',
          other_user_id: otherUserId,
          listing_id: listingId || null,
        }));
      }
    },
    []
  );

  // Event subscription helpers
  const onNewMessageReceived = useCallback((cb: (msg: Message) => void) => {
    newMessageListenersRef.current.add(cb);
    return () => {
      newMessageListenersRef.current.delete(cb);
    };
  }, []);

  const onInboxUpdated = useCallback((cb: () => void) => {
    inboxUpdateListenersRef.current.add(cb);
    return () => {
      inboxUpdateListenersRef.current.delete(cb);
    };
  }, []);

  return (
    <RealtimeContext.Provider
      value={{
        isConnected,
        activeThreadMessages,
        setActiveThreadMessages,
        isOtherPartyTyping,
        joinThread,
        leaveThread,
        sendRealtimeMessage,
        sendTyping,
        markThreadAsRead,
        onNewMessageReceived,
        onInboxUpdated,
        notifications,
        dismissNotification,
      }}
    >
      {children}

      {/* Floating In-App Real-time Notification Banners */}
      {notifications.length > 0 && (
        <aside
          aria-label="Real-time notifications"
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
        >
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className="pointer-events-auto flex items-start gap-3 p-4 bg-white/95 backdrop-blur-md rounded-xl border border-slate-200/80 shadow-xl shadow-slate-900/10 text-slate-800 animate-in slide-in-from-bottom-5 duration-300"
            >
              {notif.type === 'price_update' ? (
                <div className={`p-2 rounded-lg shrink-0 ${notif.is_price_drop ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                  <DollarSign className="w-5 h-5" />
                </div>
              ) : (
                <div className="p-2 rounded-lg shrink-0 bg-indigo-50 text-indigo-600">
                  <MessageSquare className="w-5 h-5" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                {notif.type === 'price_update' ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs font-semibold uppercase tracking-wider ${notif.is_price_drop ? 'text-emerald-700' : 'text-blue-700'}`}>
                        {notif.is_price_drop ? 'Price Drop Alert' : 'Price Update'}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-900 truncate mt-0.5">
                      {notif.listing_title}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Now: <strong className="text-slate-800 font-semibold">{notif.new_price_display}</strong> (was {notif.old_price_display})
                    </p>
                    <a
                      href={`/properties/${notif.listing_slug}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700 mt-2"
                      onClick={() => dismissNotification(notif.id)}
                    >
                      View Property &rarr;
                    </a>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                        New Inquiry
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-900 truncate mt-0.5">
                      From: {notif.buyer_name}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                      "{notif.snippet}"
                    </p>
                    <a
                      href="/seller/inquiries"
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 mt-2"
                      onClick={() => dismissNotification(notif.id)}
                    >
                      Reply to Inquiry &rarr;
                    </a>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => dismissNotification(notif.id)}
                className="text-slate-400 hover:text-slate-600 p-1 -mr-1 -mt-1 rounded-md transition-colors"
                aria-label="Dismiss alert"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </aside>
      )}
    </RealtimeContext.Provider>
  );
};

export const useRealtime = () => {
  const ctx = useContext(RealtimeContext);
  if (!ctx) {
    throw new Error('useRealtime must be used within a RealtimeProvider');
  }
  return ctx;
};
