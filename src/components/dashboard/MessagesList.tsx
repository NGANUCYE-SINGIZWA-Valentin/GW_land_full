import React from 'react';
import { ChevronRight, MessageSquare } from 'lucide-react';

interface Message {
  name: string;
  message: string;
  time: string;
  avatar: string;
  unread: boolean;
}

interface MessagesListProps {
  messages: Message[];
  onViewAll?: () => void;
  onMessageClick?: (message: Message, index: number) => void;
  onReply?: (name: string) => void;
}

export const MessagesList: React.FC<MessagesListProps> = ({
  messages = [],
  onViewAll,
  onMessageClick,
  onReply,
}) => {
  const safeMessages = Array.isArray(messages) ? messages : [];

  return (
    <div className="bg-white dark:bg-[#111A29] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] w-full h-full flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
              <MessageSquare size={16} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                Recent Inquiries
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct buyer and seller negotiations
              </p>
            </div>
          </div>

          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 flex items-center gap-1 transition-colors cursor-pointer"
            >
              View All <ChevronRight size={13} />
            </button>
          )}
        </div>

        <div className="space-y-2">
          {safeMessages.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No active inquiries yet.</div>
          ) : (
            safeMessages.map((msg, i) => (
              <div
                key={i}
                onClick={() => {
                  if (onReply) onReply(msg.name);
                  else onMessageClick?.(msg, i);
                }}
                className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                  msg.unread
                    ? 'bg-teal-50/40 dark:bg-teal-950/20 border-teal-200/60 dark:border-teal-800/40 hover:bg-teal-50/70'
                    : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-100 dark:border-slate-800/80 hover:bg-slate-100/60 dark:hover:bg-slate-800/50'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    msg.unread
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {msg.avatar}
                </div>

                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs sm:text-sm truncate ${
                        msg.unread
                          ? 'font-extrabold text-slate-900 dark:text-white'
                          : 'font-bold text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {msg.name}
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums whitespace-nowrap flex-shrink-0">
                      {msg.time}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 leading-relaxed">
                    {msg.message}
                  </p>
                </div>

                {msg.unread && (
                  <span className="w-2 h-2 rounded-full bg-teal-600 flex-shrink-0 mt-1.5" />
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesList;
