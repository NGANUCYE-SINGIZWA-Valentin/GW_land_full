import React from 'react';
import { Keyboard, X, Sparkles, Navigation, Command } from 'lucide-react';
import { SHORTCUTS_LIST } from '@/hooks/useGlobalShortcuts';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notice?: string | null;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
  notice,
}) => {
  return (
    <>
      {/* Active shortcut feedback notification pill */}
      {notice && (
        <div
          id="keyboard-shortcut-notice"
          className="fixed top-20 right-6 z-[99999] pointer-events-none transition-all duration-300 animate-bounce"
        >
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-900/90 dark:bg-white/95 text-white dark:text-slate-900 text-xs font-extrabold shadow-xl border border-white/20 dark:border-slate-800 backdrop-blur-md">
            <Command size={14} className="text-teal-400 dark:text-teal-600" />
            <span>{notice}</span>
          </div>
        </div>
      )}

      {/* Cheatsheet Modal Dialog */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcuts-modal-title"
        >
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl overflow-hidden">
            {/* Background glowing gradient */}
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-primary/10 dark:bg-brand-secondary/10 flex items-center justify-center text-brand-primary dark:text-brand-secondary">
                  <Keyboard size={20} />
                </div>
                <div>
                  <h3 id="shortcuts-modal-title" className="text-base font-extrabold text-slate-900 dark:text-white">
                    Keyboard Shortcuts
                  </h3>
                  <p className="text-[11px] text-slate-400">Press shortcuts anywhere to navigate faster</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close keyboard shortcuts dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              {/* Navigation group */}
              <div>
                <div className="flex items-center gap-1.5 mb-2.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  <Navigation size={12} />
                  <span>Global Navigation</span>
                </div>
                <div className="space-y-1.5">
                  {SHORTCUTS_LIST.filter((s) => s.category === 'Navigation').map((shortcut) => (
                    <div
                      key={shortcut.combination}
                      className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 hover:bg-slate-100/70 dark:hover:bg-slate-800 transition-colors"
                    >
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {shortcut.description}
                      </span>
                      <kbd className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[11px] font-mono font-bold text-slate-800 dark:text-slate-200 shadow-2xs">
                        {shortcut.combination}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions & Help group */}
              <div>
                <div className="flex items-center gap-1.5 mb-2.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  <Sparkles size={12} />
                  <span>General &amp; Dialogs</span>
                </div>
                <div className="space-y-1.5">
                  {SHORTCUTS_LIST.filter((s) => s.category !== 'Navigation').map((shortcut) => (
                    <div
                      key={shortcut.combination}
                      className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 hover:bg-slate-100/70 dark:hover:bg-slate-800 transition-colors"
                    >
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {shortcut.description}
                      </span>
                      <kbd className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[11px] font-mono font-bold text-slate-800 dark:text-slate-200 shadow-2xs">
                        {shortcut.combination}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px]">Esc</kbd> anytime to dismiss</span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-brand-primary text-white font-bold hover:bg-brand-primary-hover transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
