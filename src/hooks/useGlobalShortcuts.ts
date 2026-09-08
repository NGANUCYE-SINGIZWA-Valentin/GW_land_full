import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, ROLE_REDIRECTS } from '@/components/auth/AuthContext';

export interface ShortcutItem {
  key: string;
  combination: string;
  description: string;
  category: 'Navigation' | 'Actions' | 'Help';
}

export const SHORTCUTS_LIST: ShortcutItem[] = [
  { key: 'h', combination: 'Alt + H', description: 'Go to Homepage', category: 'Navigation' },
  { key: 'd', combination: 'Alt + D', description: 'Go to My Dashboard', category: 'Navigation' },
  { key: 'p', combination: 'Alt + P', description: 'Browse Properties Catalog', category: 'Navigation' },
  { key: 'm', combination: 'Alt + M', description: 'Open Messages & Inquiries', category: 'Navigation' },
  { key: 'f', combination: 'Alt + F', description: 'View Saved / Favorite Properties', category: 'Navigation' },
  { key: '/', combination: 'Alt + /', description: 'Open Keyboard Shortcuts Guide', category: 'Help' },
  { key: 'Escape', combination: 'Esc', description: 'Close modals & dialogs', category: 'Actions' },
];

export function useGlobalShortcuts() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [activeShortcutNotice, setActiveShortcutNotice] = useState<string | null>(null);

  const triggerNotice = useCallback((text: string) => {
    setActiveShortcutNotice(text);
    const timer = setTimeout(() => {
      setActiveShortcutNotice(null);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't intercept if user is typing in form inputs
      const target = event.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (event.key === 'Escape') {
        if (shortcutsModalOpen) {
          setShortcutsModalOpen(false);
          event.preventDefault();
        }
        return;
      }

      if (isInput) return;

      // Check Alt combinations (or Option on macOS)
      if (event.altKey) {
        const key = event.key.toLowerCase();

        switch (key) {
          case 'h': {
            event.preventDefault();
            triggerNotice('Navigating to Home (Alt + H)');
            navigate('/');
            break;
          }
          case 'd': {
            event.preventDefault();
            triggerNotice('Navigating to Dashboard (Alt + D)');
            if (user?.role && ROLE_REDIRECTS[user.role]) {
              navigate(ROLE_REDIRECTS[user.role]);
            } else {
              navigate('/dashboard');
            }
            break;
          }
          case 'p': {
            event.preventDefault();
            triggerNotice('Navigating to Properties (Alt + P)');
            navigate('/properties');
            break;
          }
          case 'm': {
            event.preventDefault();
            triggerNotice('Navigating to Messages (Alt + M)');
            if (user?.role === 'Seller') {
              navigate('/seller/inquiries');
            } else if (user?.role === 'Administrator' || user?.role === 'SubAdmin') {
              navigate('/admin/messages');
            } else {
              navigate('/messages');
            }
            break;
          }
          case 'f': {
            event.preventDefault();
            triggerNotice('Navigating to Favorites (Alt + F)');
            navigate('/favorites');
            break;
          }
          case '/':
          case '?': {
            event.preventDefault();
            setShortcutsModalOpen((prev) => !prev);
            break;
          }
          default:
            break;
        }
      } else if (event.key === '?' && !event.ctrlKey && !event.metaKey) {
        // Shift + ? triggers shortcuts cheatsheet
        event.preventDefault();
        setShortcutsModalOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, user, shortcutsModalOpen, triggerNotice]);

  return {
    shortcutsModalOpen,
    setShortcutsModalOpen,
    activeShortcutNotice,
  };
}
