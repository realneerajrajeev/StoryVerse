export type GameTabId = 'complete-the-story' | 'hangman';

export interface GameTab {
  id: GameTabId;
  label: string;
  status: 'active' | 'locked';
  badge?: string;
  lockedMessage?: string;
}

export type GameMode = '1v1-cpu' | 'group-party' | 'join-party';

export interface EntryModalState {
  isOpen: boolean;
  mode: GameMode | null;
  prefilledCode: string;
}

export interface QuickJoinFormState {
  code: string;
  error: string | null;
}

export interface ToastNotice {
  message: string;
  visible: boolean;
}
