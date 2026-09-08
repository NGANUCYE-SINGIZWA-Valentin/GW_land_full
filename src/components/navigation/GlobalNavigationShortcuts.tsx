import React from 'react';
import { useGlobalShortcuts } from '@/hooks/useGlobalShortcuts';
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal';

export const GlobalNavigationShortcuts: React.FC = () => {
  const { shortcutsModalOpen, setShortcutsModalOpen, activeShortcutNotice } = useGlobalShortcuts();

  return (
    <KeyboardShortcutsModal
      isOpen={shortcutsModalOpen}
      onClose={() => setShortcutsModalOpen(false)}
      notice={activeShortcutNotice}
    />
  );
};
