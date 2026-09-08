import React, { useState, useEffect } from 'react';
import { WifiOff, CheckCircle2 } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [showRestored, setShowRestored] = useState(false);
  const [hasBeenOffline, setHasBeenOffline] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setHasBeenOffline(true);
      setShowRestored(false);
    } else if (hasBeenOffline) {
      setShowRestored(true);
      const timer = setTimeout(() => {
        setShowRestored(false);
        setHasBeenOffline(false);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [isOnline, hasBeenOffline]);

  if (isOnline && !showRestored) {
    return null;
  }

  return (
    <div
      id="pwa-offline-indicator"
      className="fixed bottom-5 left-5 z-[99999] transition-all duration-300 pointer-events-auto"
      role="status"
      aria-live="polite"
    >
      {!isOnline ? (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-amber-500/95 text-slate-950 font-bold text-xs shadow-lg backdrop-blur-md border border-amber-400 animate-pulse">
          <WifiOff size={16} className="text-slate-950 flex-shrink-0" />
          <span>Offline Mode — Cached data active</span>
        </div>
      ) : showRestored ? (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-emerald-600/95 text-white font-bold text-xs shadow-lg backdrop-blur-md border border-emerald-500 animate-fade-in">
          <CheckCircle2 size={16} className="text-white flex-shrink-0" />
          <span>Connection restored — Live sync enabled</span>
        </div>
      ) : null}
    </div>
  );
};
