import { create } from 'zustand';
import type { JoinPartyResult, PartyLobby, PartySettings, Player } from '../types/game';
import { roomService } from '../services/realtime';

export const DEFAULT_PARTY_SETTINGS: PartySettings = {
  turnTimer: 30,
  randomWordEnabled: true,
  wordSpawnChance: 100,
};

export interface LobbyStore {
  lobby: PartyLobby | null;
  isLoading: boolean;
  error: string | null;
  createParty: (hostPlayer: Player) => Promise<PartyLobby>;
  joinParty: (code: string, player: Player) => Promise<JoinPartyResult>;
  updateSettings: (hostId: string, partial: Partial<PartySettings>) => Promise<void>;
  leaveLobby: (playerId: string) => Promise<void>;
  clearError: () => void;
}

let activeUnsubscribe: (() => void) | null = null;

function unsubscribeActive(): void {
  if (activeUnsubscribe) {
    activeUnsubscribe();
    activeUnsubscribe = null;
  }
}

export const useLobbyStore = create<LobbyStore>((set, get) => ({
  lobby: null,
  isLoading: false,
  error: null,

  createParty: async (hostPlayer) => {
    unsubscribeActive();
    set({ isLoading: true, error: null });
    const lobby = await roomService.createRoom(hostPlayer, { ...DEFAULT_PARTY_SETTINGS });
    activeUnsubscribe = roomService.subscribe(lobby.code, (updated) => {
      set({ lobby: updated });
    });
    set({ lobby, isLoading: false, error: null });
    return lobby;
  },

  joinParty: async (code, player) => {
    set({ isLoading: true, error: null });
    const result = await roomService.joinRoom(code, player);
    if (!result.ok) {
      set({ isLoading: false, error: result.message });
      return result;
    }

    unsubscribeActive();
    activeUnsubscribe = roomService.subscribe(result.lobby.code, (updated) => {
      set({ lobby: updated });
    });
    set({ lobby: result.lobby, isLoading: false, error: null });
    return result;
  },

  updateSettings: async (hostId, partial) => {
    const current = get().lobby;
    if (!current || current.hostId !== hostId) return;
    const nextSettings: PartySettings = {
      ...current.settings,
      ...partial,
    };
    const updated = await roomService.updateSettings(current.code, hostId, nextSettings);
    if (updated) {
      set({ lobby: updated });
    }
  },

  leaveLobby: async (playerId) => {
    const current = get().lobby;
    unsubscribeActive();
    if (current) {
      await roomService.leaveRoom(current.code, playerId);
    }
    set({ lobby: null, error: null, isLoading: false });
  },

  clearError: () => set({ error: null }),
}));
