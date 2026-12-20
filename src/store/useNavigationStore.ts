import { create } from 'zustand';
import type { EntryModalState, GameMode } from '../types/game';

export interface NavigationStore {
  entryModal: EntryModalState;
  openEntryModal: (mode: GameMode, prefilledCode?: string) => void;
  closeEntryModal: () => void;
}

export function sanitizePartyCode(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 6);
}

const initialEntryModal: EntryModalState = {
  isOpen: false,
  mode: null,
  prefilledCode: '',
};

export const useNavigationStore = create<NavigationStore>((set) => ({
  entryModal: initialEntryModal,
  openEntryModal: (mode, prefilledCode = '') =>
    set({
      entryModal: {
        isOpen: true,
        mode,
        prefilledCode: sanitizePartyCode(prefilledCode),
      },
    }),
  closeEntryModal: () =>
    set({
      entryModal: initialEntryModal,
    }),
}));
