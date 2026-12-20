import { create } from 'zustand';
import type { Player, PresetAvatarId } from '../types/game';

const PROFILE_STORAGE_KEY = 'storyverse:profile';
const VALID_PRESETS: PresetAvatarId[] = ['astronaut', 'wizard', 'robot', 'explorer', 'cat'];

interface PersistedProfile {
  name: string;
  presetAvatarId: PresetAvatarId;
}

function generatePlayerId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `player-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadPersistedProfile(): PersistedProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { name: '', presetAvatarId: 'astronaut' };
    const parsed = JSON.parse(raw) as Partial<PersistedProfile>;
    const name = typeof parsed.name === 'string' ? parsed.name.slice(0, 16) : '';
    const presetAvatarId =
      parsed.presetAvatarId && VALID_PRESETS.includes(parsed.presetAvatarId)
        ? parsed.presetAvatarId
        : 'astronaut';
    return { name, presetAvatarId };
  } catch {
    return { name: '', presetAvatarId: 'astronaut' };
  }
}

function savePersistedProfile(profile: PersistedProfile): void {
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors (private browsing / quota)
  }
}

export interface PlayerStore {
  id: string;
  name: string;
  avatarType: 'preset' | 'uploaded';
  presetAvatarId: PresetAvatarId;
  uploadedAvatarDataUrl: string | null;
  setName: (name: string) => void;
  selectPresetAvatar: (presetId: PresetAvatarId) => void;
  setUploadedAvatar: (dataUrl: string) => void;
  clearUploadedAvatar: () => void;
  toPlayer: (isHost: boolean) => Player;
  hydrateFromStorage: () => void;
}

const initial = loadPersistedProfile();

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  id: generatePlayerId(),
  name: initial.name,
  avatarType: 'preset',
  presetAvatarId: initial.presetAvatarId,
  uploadedAvatarDataUrl: null,
  setName: (rawName) => {
    const clamped = rawName.slice(0, 16);
    set({ name: clamped });
    savePersistedProfile({ name: clamped, presetAvatarId: get().presetAvatarId });
  },
  selectPresetAvatar: (presetId) => {
    set({ avatarType: 'preset', presetAvatarId: presetId });
    savePersistedProfile({ name: get().name, presetAvatarId: presetId });
  },
  setUploadedAvatar: (dataUrl) => {
    set({ avatarType: 'uploaded', uploadedAvatarDataUrl: dataUrl });
  },
  clearUploadedAvatar: () => {
    set({ avatarType: 'preset', uploadedAvatarDataUrl: null });
  },
  toPlayer: (isHost) => {
    const state = get();
    const trimmedName = state.name.trim().slice(0, 16);
    const useUploaded = state.avatarType === 'uploaded' && Boolean(state.uploadedAvatarDataUrl);
    return {
      id: state.id,
      name: trimmedName,
      avatarType: useUploaded ? 'uploaded' : 'preset',
      avatarValue: useUploaded ? state.uploadedAvatarDataUrl! : state.presetAvatarId,
      isHost,
      isReady: false,
      points: 0,
    };
  },
  hydrateFromStorage: () => {
    const stored = loadPersistedProfile();
    set({
      name: stored.name,
      presetAvatarId: stored.presetAvatarId,
      avatarType: 'preset',
      uploadedAvatarDataUrl: null,
    });
  },
}));
