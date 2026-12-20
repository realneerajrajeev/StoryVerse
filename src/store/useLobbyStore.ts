import { create } from 'zustand';
import type {
  GameplayState,
  JoinPartyResult,
  PartyLobby,
  PartySettings,
  Player,
  StartGameResult,
  StartGateStatus,
} from '../types/game';
import { MIN_GROUP_PLAYERS, roomService } from '../services/realtime';

export const DEFAULT_PARTY_SETTINGS: PartySettings = {
  turnTimer: 30,
  randomWordEnabled: true,
  wordSpawnChance: 100,
  allowPlayerTurns: false,
};

export function evaluateStartGate(lobby: PartyLobby | null): StartGateStatus {
  if (!lobby) {
    return {
      readyCount: 0,
      totalPlayers: 0,
      canStart: false,
      blockReason: 'No active lobby.',
    };
  }

  const totalPlayers = lobby.players.length;
  const readyCount = lobby.players.filter((p) => p.isReady).length;

  if (lobby.status !== 'waiting') {
    return {
      readyCount,
      totalPlayers,
      canStart: false,
      blockReason: 'Game already in progress.',
    };
  }

  if (totalPlayers < MIN_GROUP_PLAYERS) {
    return {
      readyCount,
      totalPlayers,
      canStart: false,
      blockReason: 'Need at least 2 players to start.',
    };
  }

  const unreadyCount = totalPlayers - readyCount;
  if (unreadyCount > 0) {
    return {
      readyCount,
      totalPlayers,
      canStart: false,
      blockReason: `Waiting for ${unreadyCount} player${unreadyCount === 1 ? '' : 's'} to ready up.`,
    };
  }

  return {
    readyCount,
    totalPlayers,
    canStart: true,
    blockReason: null,
  };
}

export interface LobbyStore {
  lobby: PartyLobby | null;
  isLoading: boolean;
  error: string | null;
  createParty: (hostPlayer: Player) => Promise<PartyLobby>;
  joinParty: (code: string, player: Player) => Promise<JoinPartyResult>;
  updateSettings: (hostId: string, partial: Partial<PartySettings>) => Promise<void>;
  toggleReady: (playerId: string) => Promise<void>;
  startGame: (hostId: string) => Promise<StartGameResult>;
  castVote: (playerId: string, starterId: string) => Promise<void>;
  resolveVote: (hostId: string) => Promise<void>;
  syncGameplay: (
    hostId: string,
    gameplay: GameplayState,
    players: Player[],
  ) => Promise<void>;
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

  toggleReady: async (playerId) => {
    const current = get().lobby;
    if (!current || current.status !== 'waiting') return;
    const updated = await roomService.toggleReady(current.code, playerId);
    if (updated) {
      set({ lobby: updated });
    }
  },

  startGame: async (hostId) => {
    const current = get().lobby;
    if (!current) {
      return { ok: false, reason: 'No active lobby.' };
    }
    const result = await roomService.startGame(current.code, hostId);
    if (result.ok) {
      set({ lobby: result.lobby, error: null });
    }
    return result;
  },

  castVote: async (playerId, starterId) => {
    const current = get().lobby;
    if (!current || !current.voteState || current.voteState.isResolved) return;
    const updated = await roomService.castVote(current.code, playerId, starterId);
    if (updated) {
      set({ lobby: updated });
    }
  },

  resolveVote: async (hostId) => {
    const current = get().lobby;
    if (!current || !current.voteState || current.voteState.isResolved) return;
    const updated = await roomService.resolveVote(current.code, hostId);
    if (updated) {
      set({ lobby: updated });
    }
  },

  syncGameplay: async (actorId, gameplay, players) => {
    const current = get().lobby;
    if (!current) return;
    const isHost = current.hostId === actorId;
    const isAllowedRemoteTurn =
      Boolean(current.settings.allowPlayerTurns) &&
      current.gameplay?.turnOrder[current.gameplay.currentTurnIndex] === actorId;
    if (!isHost && !isAllowedRemoteTurn) return;

    const updated = await roomService.syncGameplay(current.code, actorId, gameplay, players);
    if (updated) {
      set({ lobby: updated });
    } else if (isAllowedRemoteTurn) {
      set({
        lobby: {
          ...current,
          gameplay,
          players,
          status: gameplay.phase === 'finished' ? 'finished' : current.status,
        },
      });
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
