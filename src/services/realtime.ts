import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import { dealStarterOptions, resolveVoteWinner } from '../engine/starterEngine';
import { createInitialGameplayState } from '../engine/turnEngine';
import type {
  GameplayState,
  JoinPartyResult,
  PartyLobby,
  PartySettings,
  Player,
  StartGameResult,
  VoteState,
} from '../types/game';
import { sanitizePartyCode } from '../store/useNavigationStore';

export const MAX_LOBBY_PLAYERS = 25;
export const MIN_GROUP_PLAYERS = 2;
export const VOTE_DURATION_SECONDS = 60;

function createInitialVoteState(): VoteState {
  return {
    options: dealStarterOptions(4),
    votesByPlayer: {},
    startedAt: Date.now(),
    durationSeconds: VOTE_DURATION_SECONDS,
    winningStarterId: null,
    wasTie: false,
    isResolved: false,
  };
}

export interface RoomService {
  readonly mode: 'supabase' | 'local';
  createRoom: (host: Player, settings: PartySettings) => Promise<PartyLobby>;
  joinRoom: (code: string, player: Player) => Promise<JoinPartyResult>;
  updateSettings: (
    code: string,
    hostId: string,
    settings: PartySettings,
  ) => Promise<PartyLobby | null>;
  toggleReady: (code: string, playerId: string) => Promise<PartyLobby | null>;
  startGame: (code: string, hostId: string) => Promise<StartGameResult>;
  castVote: (code: string, playerId: string, starterId: string) => Promise<PartyLobby | null>;
  resolveVote: (code: string, hostId: string) => Promise<PartyLobby | null>;
  syncGameplay: (
    code: string,
    hostId: string,
    gameplay: GameplayState,
    players: Player[],
  ) => Promise<PartyLobby | null>;
  leaveRoom: (code: string, playerId: string) => Promise<void>;
  subscribe: (code: string, onUpdate: (lobby: PartyLobby) => void) => () => void;
}

const LOCAL_ROOMS_KEY = 'storyverse:local_rooms';
const BROADCAST_CHANNEL_NAME = 'storyverse:rooms';

function readLocalRooms(): Record<string, PartyLobby> {
  try {
    const raw = window.localStorage.getItem(LOCAL_ROOMS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, PartyLobby>;
  } catch {
    return {};
  }
}

function writeLocalRooms(rooms: Record<string, PartyLobby>): void {
  try {
    window.localStorage.setItem(LOCAL_ROOMS_KEY, JSON.stringify(rooms));
  } catch {
    // Ignore storage quota errors
  }
}

export function generateUniquePartyCode(existingCodes: Set<string>): string {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const code = Math.floor(Math.random() * 1_000_000)
      .toString()
      .padStart(6, '0');
    if (!existingCodes.has(code)) {
      return code;
    }
  }
  return Date.now().toString().slice(-6);
}

const localListeners = new Map<string, Set<(lobby: PartyLobby) => void>>();

let sharedBroadcastChannel: BroadcastChannel | null = null;
function getBroadcastChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (!sharedBroadcastChannel) {
    sharedBroadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    sharedBroadcastChannel.onmessage = (
      event: MessageEvent<{ type: string; lobby: PartyLobby }>,
    ) => {
      if (event.data?.type === 'room_update' && event.data.lobby) {
        const listeners = localListeners.get(event.data.lobby.code);
        listeners?.forEach((cb) => cb(event.data.lobby));
      }
    };
  }
  return sharedBroadcastChannel;
}

function notifyLocalSubscribers(lobby: PartyLobby): void {
  const listeners = localListeners.get(lobby.code);
  listeners?.forEach((cb) => cb(lobby));
  try {
    getBroadcastChannel()?.postMessage({ type: 'room_update', lobby });
  } catch {
    // Ignore broadcast failures in restricted contexts
  }
}

function canActorSyncGameplay(existing: PartyLobby, actorId: string): boolean {
  if (existing.hostId === actorId) return true;
  if (!existing.settings.allowPlayerTurns || !existing.gameplay) return false;
  const activePlayerId = existing.gameplay.turnOrder[existing.gameplay.currentTurnIndex];
  return activePlayerId === actorId;
}

export function createLocalRoomService(): RoomService {
  return {
    mode: 'local',

    async createRoom(host, settings) {
      const rooms = readLocalRooms();
      const code = generateUniquePartyCode(new Set(Object.keys(rooms)));
      const lobby: PartyLobby = {
        code,
        hostId: host.id,
        players: [{ ...host, isHost: true, isReady: false }],
        status: 'waiting',
        settings: { ...settings },
        createdAt: Date.now(),
      };
      rooms[code] = lobby;
      writeLocalRooms(rooms);
      notifyLocalSubscribers(lobby);
      return lobby;
    },

    async joinRoom(rawCode, player) {
      const code = sanitizePartyCode(rawCode);
      if (code.length !== 6) {
        return {
          ok: false,
          code: 'INVALID_CODE',
          message: 'Enter a valid 6-digit numeric party code.',
        };
      }

      const rooms = readLocalRooms();
      const existing = rooms[code];
      if (!existing) {
        return {
          ok: false,
          code: 'NOT_FOUND',
          message: 'Party code not found. Check the 6-digit code and try again.',
        };
      }

      if (existing.status !== 'waiting') {
        return {
          ok: false,
          code: 'GAME_STARTED',
          message: "This party's game has already started.",
        };
      }

      const alreadyInRoom = existing.players.some((p) => p.id === player.id);
      if (!alreadyInRoom && existing.players.length >= MAX_LOBBY_PLAYERS) {
        return {
          ok: false,
          code: 'LOBBY_FULL',
          message: `This lobby is full (${MAX_LOBBY_PLAYERS} / ${MAX_LOBBY_PLAYERS} players).`,
        };
      }

      const normalizedName = player.name.trim().toLowerCase();
      const duplicateName = existing.players.some(
        (p) => p.id !== player.id && p.name.trim().toLowerCase() === normalizedName,
      );
      if (duplicateName) {
        return {
          ok: false,
          code: 'DUPLICATE_NAME',
          message: `A player named "${player.name.trim()}" is already in this party. Choose a different name.`,
        };
      }

      const updatedPlayers = alreadyInRoom
        ? existing.players.map((p) =>
            p.id === player.id ? { ...player, isHost: p.isHost, isReady: p.isReady } : p,
          )
        : [...existing.players, { ...player, isHost: false, isReady: false }];

      const updatedLobby: PartyLobby = {
        ...existing,
        players: updatedPlayers,
      };
      rooms[code] = updatedLobby;
      writeLocalRooms(rooms);
      notifyLocalSubscribers(updatedLobby);
      return { ok: true, lobby: updatedLobby };
    },

    async updateSettings(code, hostId, settings) {
      const rooms = readLocalRooms();
      const existing = rooms[code];
      if (!existing || existing.hostId !== hostId || existing.status !== 'waiting') return null;

      const updatedLobby: PartyLobby = {
        ...existing,
        settings: { ...settings },
      };
      rooms[code] = updatedLobby;
      writeLocalRooms(rooms);
      notifyLocalSubscribers(updatedLobby);
      return updatedLobby;
    },

    async toggleReady(code, playerId) {
      const rooms = readLocalRooms();
      const existing = rooms[code];
      if (!existing || existing.status !== 'waiting') return null;

      const exists = existing.players.some((p) => p.id === playerId);
      if (!exists) return null;

      const updatedLobby: PartyLobby = {
        ...existing,
        players: existing.players.map((p) =>
          p.id === playerId ? { ...p, isReady: !p.isReady } : p,
        ),
      };
      rooms[code] = updatedLobby;
      writeLocalRooms(rooms);
      notifyLocalSubscribers(updatedLobby);
      return updatedLobby;
    },

    async startGame(code, hostId) {
      const rooms = readLocalRooms();
      const existing = rooms[code];
      if (!existing) {
        return { ok: false, reason: 'Party lobby not found.' };
      }
      if (existing.hostId !== hostId) {
        return { ok: false, reason: 'Only the host can start the game.' };
      }
      if (existing.status !== 'waiting') {
        return { ok: false, reason: 'Game has already started.' };
      }
      if (existing.players.length < MIN_GROUP_PLAYERS) {
        return { ok: false, reason: 'Need at least 2 players to start.' };
      }
      const unreadyCount = existing.players.filter((p) => !p.isReady).length;
      if (unreadyCount > 0) {
        return {
          ok: false,
          reason: `Waiting for ${unreadyCount} player${unreadyCount === 1 ? '' : 's'} to ready up.`,
        };
      }

      const updatedLobby: PartyLobby = {
        ...existing,
        status: 'in-progress',
        voteState: createInitialVoteState(),
        openingSentence: undefined,
      };
      rooms[code] = updatedLobby;
      writeLocalRooms(rooms);
      notifyLocalSubscribers(updatedLobby);
      return { ok: true, lobby: updatedLobby };
    },

    async castVote(code, playerId, starterId) {
      const rooms = readLocalRooms();
      const existing = rooms[code];
      if (!existing || !existing.voteState || existing.voteState.isResolved) return null;
      const validOption = existing.voteState.options.some((o) => o.id === starterId);
      if (!validOption) return null;

      const updatedLobby: PartyLobby = {
        ...existing,
        voteState: {
          ...existing.voteState,
          votesByPlayer: {
            ...existing.voteState.votesByPlayer,
            [playerId]: starterId,
          },
        },
      };
      rooms[code] = updatedLobby;
      writeLocalRooms(rooms);
      notifyLocalSubscribers(updatedLobby);
      return updatedLobby;
    },

    async resolveVote(code, hostId) {
      const rooms = readLocalRooms();
      const existing = rooms[code];
      if (!existing || !existing.voteState || existing.hostId !== hostId) return null;
      if (existing.voteState.isResolved) return existing;

      const { winner, wasTie } = resolveVoteWinner(
        existing.voteState.options,
        existing.voteState.votesByPlayer,
      );
      const updatedLobby: PartyLobby = {
        ...existing,
        voteState: {
          ...existing.voteState,
          winningStarterId: winner.id,
          wasTie,
          isResolved: true,
        },
        openingSentence: winner,
        gameplay: createInitialGameplayState(existing.players, existing.settings),
      };
      rooms[code] = updatedLobby;
      writeLocalRooms(rooms);
      notifyLocalSubscribers(updatedLobby);
      return updatedLobby;
    },

    async syncGameplay(code, actorId, gameplay, players) {
      const rooms = readLocalRooms();
      const existing = rooms[code];
      if (!existing || !canActorSyncGameplay(existing, actorId)) return null;

      const updatedLobby: PartyLobby = {
        ...existing,
        gameplay,
        players,
        status: gameplay.phase === 'finished' ? 'finished' : existing.status,
      };
      rooms[code] = updatedLobby;
      writeLocalRooms(rooms);
      notifyLocalSubscribers(updatedLobby);
      return updatedLobby;
    },

    async leaveRoom(code, playerId) {
      const rooms = readLocalRooms();
      const existing = rooms[code];
      if (!existing) return;

      const remaining = existing.players.filter((p) => p.id !== playerId);
      if (remaining.length === 0) {
        delete rooms[code];
        writeLocalRooms(rooms);
        return;
      }

      const nextHostId =
        existing.hostId === playerId ? remaining[0].id : existing.hostId;
      const updatedLobby: PartyLobby = {
        ...existing,
        hostId: nextHostId,
        players: remaining.map((p) => ({
          ...p,
          isHost: p.id === nextHostId,
        })),
      };
      rooms[code] = updatedLobby;
      writeLocalRooms(rooms);
      notifyLocalSubscribers(updatedLobby);
    },

    subscribe(code, onUpdate) {
      getBroadcastChannel();
      if (!localListeners.has(code)) {
        localListeners.set(code, new Set());
      }
      localListeners.get(code)!.add(onUpdate);
      return () => {
        localListeners.get(code)?.delete(onUpdate);
      };
    },
  };
}

export interface SupabaseRoomServiceOptions {
  joinTimeoutMs?: number;
}

export function createSupabaseRoomService(
  client: SupabaseClient,
  options: SupabaseRoomServiceOptions = {},
): RoomService {
  const joinTimeoutMs = options.joinTimeoutMs ?? 2500;
  const hostedRooms = new Map<string, PartyLobby>();
  const activeChannels = new Map<string, RealtimeChannel>();
  const subscribers = new Map<string, Set<(lobby: PartyLobby) => void>>();

  const notifySubscribers = (lobby: PartyLobby) => {
    subscribers.get(lobby.code)?.forEach((cb) => cb(lobby));
  };

  const broadcastRoomState = (code: string, lobby: PartyLobby) => {
    const channel = activeChannels.get(code) ?? client.channel(`storyverse:room:${code}`);
    void channel.send({
      type: 'broadcast',
      event: 'room_state',
      payload: { lobby },
    });
  };

  const applyJoinToHostedRoom = (code: string, player: Player): JoinPartyResult => {
    const existing = hostedRooms.get(code);
    if (!existing) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Party code not found. Check the 6-digit code and try again.',
      };
    }
    if (existing.status !== 'waiting') {
      return {
        ok: false,
        code: 'GAME_STARTED',
        message: "This party's game has already started.",
      };
    }
    const alreadyInRoom = existing.players.some((p) => p.id === player.id);
    if (!alreadyInRoom && existing.players.length >= MAX_LOBBY_PLAYERS) {
      return {
        ok: false,
        code: 'LOBBY_FULL',
        message: `This lobby is full (${MAX_LOBBY_PLAYERS} / ${MAX_LOBBY_PLAYERS} players).`,
      };
    }

    const normalizedName = player.name.trim().toLowerCase();
    const duplicateName = existing.players.some(
      (p) => p.id !== player.id && p.name.trim().toLowerCase() === normalizedName,
    );
    if (duplicateName) {
      return {
        ok: false,
        code: 'DUPLICATE_NAME',
        message: `A player named "${player.name.trim()}" is already in this party. Choose a different name.`,
      };
    }

    const updatedPlayers = alreadyInRoom
      ? existing.players.map((p) =>
          p.id === player.id ? { ...player, isHost: p.isHost, isReady: p.isReady } : p,
        )
      : [...existing.players, { ...player, isHost: false, isReady: false }];

    const updatedLobby: PartyLobby = {
      ...existing,
      players: updatedPlayers,
    };
    hostedRooms.set(code, updatedLobby);
    notifySubscribers(updatedLobby);
    return { ok: true, lobby: updatedLobby };
  };

  return {
    mode: 'supabase',

    async createRoom(host, settings) {
      const code = generateUniquePartyCode(new Set(hostedRooms.keys()));
      const lobby: PartyLobby = {
        code,
        hostId: host.id,
        players: [{ ...host, isHost: true, isReady: false }],
        status: 'waiting',
        settings: { ...settings },
        createdAt: Date.now(),
      };
      hostedRooms.set(code, lobby);

      const channel = client
        .channel(`storyverse:room:${code}`, {
          config: { broadcast: { self: false } },
        })
        .on('broadcast', { event: 'room_join_request' }, ({ payload }) => {
          const req = payload as { requestId?: string; player?: Player } | undefined;
          if (!req?.requestId || !req.player) return;
          const result = applyJoinToHostedRoom(code, req.player);
          void channel.send({
            type: 'broadcast',
            event: 'room_join_response',
            payload: { requestId: req.requestId, result },
          });
          if (result.ok) {
            broadcastRoomState(code, result.lobby);
          }
        })
        .on('broadcast', { event: 'room_toggle_ready' }, ({ payload }) => {
          const req = payload as { playerId?: string } | undefined;
          if (!req?.playerId) return;
          const current = hostedRooms.get(code);
          if (!current || current.status !== 'waiting') return;
          const updated: PartyLobby = {
            ...current,
            players: current.players.map((p) =>
              p.id === req.playerId ? { ...p, isReady: !p.isReady } : p,
            ),
          };
          hostedRooms.set(code, updated);
          notifySubscribers(updated);
          broadcastRoomState(code, updated);
        })
        .on('broadcast', { event: 'room_cast_vote' }, ({ payload }) => {
          const req = payload as { playerId?: string; starterId?: string } | undefined;
          if (!req?.playerId || !req.starterId) return;
          const current = hostedRooms.get(code);
          if (!current || !current.voteState || current.voteState.isResolved) return;
          const validOption = current.voteState.options.some((o) => o.id === req.starterId);
          if (!validOption) return;
          const updated: PartyLobby = {
            ...current,
            voteState: {
              ...current.voteState,
              votesByPlayer: {
                ...current.voteState.votesByPlayer,
                [req.playerId]: req.starterId,
              },
            },
          };
          hostedRooms.set(code, updated);
          notifySubscribers(updated);
          broadcastRoomState(code, updated);
        })
        .on('broadcast', { event: 'room_sync_gameplay' }, ({ payload }) => {
          const req = payload as
            | { actorId?: string; gameplay?: GameplayState; players?: Player[] }
            | undefined;
          if (!req?.actorId || !req.gameplay || !req.players) return;
          const current = hostedRooms.get(code);
          if (!current || !canActorSyncGameplay(current, req.actorId)) return;
          const updated: PartyLobby = {
            ...current,
            gameplay: req.gameplay,
            players: req.players,
            status: req.gameplay.phase === 'finished' ? 'finished' : current.status,
          };
          hostedRooms.set(code, updated);
          notifySubscribers(updated);
          broadcastRoomState(code, updated);
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            broadcastRoomState(code, lobby);
          }
        });

      activeChannels.set(code, channel);
      notifySubscribers(lobby);
      return lobby;
    },

    async joinRoom(rawCode, player) {
      const code = sanitizePartyCode(rawCode);
      if (code.length !== 6) {
        return {
          ok: false,
          code: 'INVALID_CODE',
          message: 'Enter a valid 6-digit numeric party code.',
        };
      }

      if (hostedRooms.has(code)) {
        const result = applyJoinToHostedRoom(code, player);
        if (result.ok) {
          broadcastRoomState(code, result.lobby);
        }
        return result;
      }

      const requestId = `${player.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      return new Promise<JoinPartyResult>((resolve) => {
        let settled = false;
        const handshakeChannel = client.channel(`storyverse:room:${code}`, {
          config: { broadcast: { self: false } },
        });

        const finish = (result: JoinPartyResult) => {
          if (settled) return;
          settled = true;
          clearTimeout(timeoutId);
          void client.removeChannel(handshakeChannel);
          resolve(result);
        };

        const timeoutId = setTimeout(() => {
          finish({
            ok: false,
            code: 'NOT_FOUND',
            message: 'Party code not found. Check the 6-digit code and try again.',
          });
        }, joinTimeoutMs);

        handshakeChannel
          .on('broadcast', { event: 'room_join_response' }, ({ payload }) => {
            const resp = payload as { requestId?: string; result?: JoinPartyResult } | undefined;
            if (resp?.requestId === requestId && resp.result) {
              finish(resp.result);
            }
          })
          .subscribe((status) => {
            if (status === 'SUBSCRIBED') {
              void handshakeChannel.send({
                type: 'broadcast',
                event: 'room_join_request',
                payload: { requestId, player },
              });
            }
          });
      });
    },

    async updateSettings(code, hostId, settings) {
      const existing = hostedRooms.get(code);
      if (!existing || existing.hostId !== hostId || existing.status !== 'waiting') return null;

      const updated: PartyLobby = {
        ...existing,
        settings: { ...settings },
      };
      hostedRooms.set(code, updated);
      notifySubscribers(updated);
      broadcastRoomState(code, updated);
      return updated;
    },

    async toggleReady(code, playerId) {
      const existing = hostedRooms.get(code);
      if (existing && existing.status === 'waiting') {
        const updated: PartyLobby = {
          ...existing,
          players: existing.players.map((p) =>
            p.id === playerId ? { ...p, isReady: !p.isReady } : p,
          ),
        };
        hostedRooms.set(code, updated);
        notifySubscribers(updated);
        broadcastRoomState(code, updated);
        return updated;
      }

      const channel = activeChannels.get(code) ?? client.channel(`storyverse:room:${code}`);
      void channel.send({
        type: 'broadcast',
        event: 'room_toggle_ready',
        payload: { playerId },
      });
      return null;
    },

    async startGame(code, hostId) {
      const existing = hostedRooms.get(code);
      if (!existing) {
        return { ok: false, reason: 'Party lobby not found.' };
      }
      if (existing.hostId !== hostId) {
        return { ok: false, reason: 'Only the host can start the game.' };
      }
      if (existing.status !== 'waiting') {
        return { ok: false, reason: 'Game has already started.' };
      }
      if (existing.players.length < MIN_GROUP_PLAYERS) {
        return { ok: false, reason: 'Need at least 2 players to start.' };
      }
      const unreadyCount = existing.players.filter((p) => !p.isReady).length;
      if (unreadyCount > 0) {
        return {
          ok: false,
          reason: `Waiting for ${unreadyCount} player${unreadyCount === 1 ? '' : 's'} to ready up.`,
        };
      }

      const updated: PartyLobby = {
        ...existing,
        status: 'in-progress',
        voteState: createInitialVoteState(),
        openingSentence: undefined,
      };
      hostedRooms.set(code, updated);
      notifySubscribers(updated);
      broadcastRoomState(code, updated);
      return { ok: true, lobby: updated };
    },

    async castVote(code, playerId, starterId) {
      const existing = hostedRooms.get(code);
      if (existing && existing.voteState && !existing.voteState.isResolved) {
        const validOption = existing.voteState.options.some((o) => o.id === starterId);
        if (!validOption) return null;
        const updated: PartyLobby = {
          ...existing,
          voteState: {
            ...existing.voteState,
            votesByPlayer: {
              ...existing.voteState.votesByPlayer,
              [playerId]: starterId,
            },
          },
        };
        hostedRooms.set(code, updated);
        notifySubscribers(updated);
        broadcastRoomState(code, updated);
        return updated;
      }

      const channel = activeChannels.get(code) ?? client.channel(`storyverse:room:${code}`);
      void channel.send({
        type: 'broadcast',
        event: 'room_cast_vote',
        payload: { playerId, starterId },
      });
      return null;
    },

    async resolveVote(code, hostId) {
      const existing = hostedRooms.get(code);
      if (!existing || !existing.voteState || existing.hostId !== hostId) return null;
      if (existing.voteState.isResolved) return existing;

      const { winner, wasTie } = resolveVoteWinner(
        existing.voteState.options,
        existing.voteState.votesByPlayer,
      );
      const updated: PartyLobby = {
        ...existing,
        voteState: {
          ...existing.voteState,
          winningStarterId: winner.id,
          wasTie,
          isResolved: true,
        },
        openingSentence: winner,
        gameplay: createInitialGameplayState(existing.players, existing.settings),
      };
      hostedRooms.set(code, updated);
      notifySubscribers(updated);
      broadcastRoomState(code, updated);
      return updated;
    },

    async syncGameplay(code, actorId, gameplay, players) {
      const existing = hostedRooms.get(code);
      if (existing) {
        if (!canActorSyncGameplay(existing, actorId)) return null;

        const updated: PartyLobby = {
          ...existing,
          gameplay,
          players,
          status: gameplay.phase === 'finished' ? 'finished' : existing.status,
        };
        hostedRooms.set(code, updated);
        notifySubscribers(updated);
        broadcastRoomState(code, updated);
        return updated;
      }

      // Remote active player submitting from their own device when allowPlayerTurns is enabled
      const ch = activeChannels.get(code);
      if (ch) {
        void ch.send({
          type: 'broadcast',
          event: 'room_sync_gameplay',
          payload: { actorId, gameplay, players },
        });
      }
      return null;
    },

    async leaveRoom(code, playerId) {
      const existing = hostedRooms.get(code);
      if (existing) {
        const remaining = existing.players.filter((p) => p.id !== playerId);
        if (remaining.length === 0) {
          hostedRooms.delete(code);
        } else {
          const nextHostId =
            existing.hostId === playerId ? remaining[0].id : existing.hostId;
          const updated: PartyLobby = {
            ...existing,
            hostId: nextHostId,
            players: remaining.map((p) => ({
              ...p,
              isHost: p.id === nextHostId,
            })),
          };
          hostedRooms.set(code, updated);
          notifySubscribers(updated);
          broadcastRoomState(code, updated);
        }
      }

      const channel = activeChannels.get(code);
      if (channel && !hostedRooms.has(code)) {
        activeChannels.delete(code);
        void client.removeChannel(channel);
      }
    },

    subscribe(code, onUpdate) {
      if (!subscribers.has(code)) {
        subscribers.set(code, new Set());
      }
      subscribers.get(code)!.add(onUpdate);

      let subChannel: RealtimeChannel | null = null;
      if (!activeChannels.has(code)) {
        subChannel = client
          .channel(`storyverse:room:${code}`)
          .on('broadcast', { event: 'room_state' }, ({ payload }) => {
            if (payload?.lobby) {
              notifySubscribers(payload.lobby as PartyLobby);
            }
          })
          .subscribe();
      }

      return () => {
        subscribers.get(code)?.delete(onUpdate);
        if (subChannel) {
          void client.removeChannel(subChannel);
        }
      };
    },
  };
}

function buildRoomService(): RoomService {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (url && anonKey) {
    const client = createClient(url, anonKey);
    return createSupabaseRoomService(client);
  }
  return createLocalRoomService();
}

export const roomService: RoomService = buildRoomService();

// Test helpers for seeding local rooms in automated tests
export function __seedLocalRoomForTest(lobby: PartyLobby): void {
  const rooms = readLocalRooms();
  rooms[lobby.code] = lobby;
  writeLocalRooms(rooms);
}

export function __clearLocalRoomsForTest(): void {
  try {
    window.localStorage.removeItem(LOCAL_ROOMS_KEY);
  } catch {
    // Ignore
  }
}
