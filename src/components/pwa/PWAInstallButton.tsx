import React, { useState } from 'react';
import { Download, Smartphone, X, Share } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  className?: string;
  variant?: 'compact' | 'standard' | 'pill';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIosModal, setShowIosModal] = useState(false);

  // If already installed in standalone mode, hide
  if (isInstalled) {
    return null;
  }

  // If not installable and not iOS, render subtle button or null
  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = async () => {
    if (isIOS) {
      setShowIosModal(true);
      return;
    }
    if (isInstallable) {
      await install();
    }
  };

  return (
    <>
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={handleClick}
          id="btn-pwa-install-compact"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-300 border border-brand-primary/30 dark:border-brand-secondary/30 text-brand-primary dark:text-brand-secondary bg-brand-primary/5 dark:bg-brand-secondary/10 hover:bg-brand-primary hover:text-white dark:hover:bg-brand-secondary dark:hover:text-slate-900 cursor-pointer shadow-xs ${className}`}
          title="Install GW Homes App"
          aria-label="Install GW Homes Progressive Web App"
        >
          <Download size={13} className="animate-bounce" />
          <span className="hidden sm:inline">Install App</span>
        </button>
      ) : variant === 'pill' ? (
        <button
          type="button"
          onClick={handleClick}
          id="btn-pwa-install-pill"
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold bg-gradient-to-r from-brand-primary to-teal-600 text-white shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer ${className}`}
          aria-label="Install GW Homes PWA"
        >
          <Smartphone size={14} />
          <span>Install App</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          id="btn-pwa-install-standard"
          className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-brand-primary text-white hover:bg-brand-primary-hover shadow-sm transition-all cursor-pointer ${className}`}
          aria-label="Install GW Homes Progressive Web App"
        >
          <Download size={16} />
          <span>Install GW Homes</span>
        </button>
      )}

      {/* iOS Add to Home Screen Instructions Modal */}
      {showIosModal && (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl">
            <button
              onClick={() => setShowIosModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 dark:bg-brand-secondary/10 flex items-center justify-center text-brand-primary dark:text-brand-secondary">
                <Smartphone size={24} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Install GW Homes</h3>
                <p className="text-xs text-slate-400">Apple iOS / Safari Setup</p>
              </div>
            </div>

            <ol className="space-y-3 text-xs text-slate-600 dark:text-slate-300 mb-6 list-decimal list-inside leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="font-bold">1.</span>
                <span>Tap the <Share size={14} className="inline mx-1 text-blue-500" /> <strong>Share</strong> button at the bottom of Safari.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold">2.</span>
                <span>Scroll down and select <strong>&quot;Add to Home Screen&quot;</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold">3.</span>
                <span>Tap <strong>&quot;Add&quot;</strong> in the top right to complete installation.</span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIosModal(false)}
              className="w-full py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold hover:bg-brand-primary-hover transition-colors"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
