import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type {
  JoinPartyResult,
  PartyLobby,
  PartySettings,
  Player,
} from '../types/game';
import { sanitizePartyCode } from '../store/useNavigationStore';

export const MAX_LOBBY_PLAYERS = 25;

export interface RoomService {
  readonly mode: 'supabase' | 'local';
  createRoom: (host: Player, settings: PartySettings) => Promise<PartyLobby>;
  joinRoom: (code: string, player: Player) => Promise<JoinPartyResult>;
  updateSettings: (
    code: string,
    hostId: string,
    settings: PartySettings,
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
    sharedBroadcastChannel.onmessage = (event: MessageEvent<{ type: string; lobby: PartyLobby }>) => {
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

function validateAndAddPlayer(
  existing: PartyLobby,
  player: Player,
): JoinPartyResult {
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

  const updatedPlayers = alreadyInRoom
    ? existing.players.map((p) =>
        p.id === player.id ? { ...player, isHost: p.isHost } : p,
      )
    : [...existing.players, { ...player, isHost: false }];

  const updatedLobby: PartyLobby = {
    ...existing,
    players: updatedPlayers,
  };
  return { ok: true, lobby: updatedLobby };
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
        players: [{ ...host, isHost: true }],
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

      const result = validateAndAddPlayer(existing, player);
      if (!result.ok) {
        return result;
      }

      rooms[code] = result.lobby;
      writeLocalRooms(rooms);
      notifyLocalSubscribers(result.lobby);
      return result;
    },

    async updateSettings(code, hostId, settings) {
      const rooms = readLocalRooms();
      const existing = rooms[code];
      if (!existing || existing.hostId !== hostId) return null;

      const updatedLobby: PartyLobby = {
        ...existing,
        settings: { ...settings },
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

const DEFAULT_JOIN_TIMEOUT_MS = 3500;

export function createSupabaseRoomService(
  client: SupabaseClient,
  options: SupabaseRoomServiceOptions = {},
): RoomService {
  const joinTimeoutMs = options.joinTimeoutMs ?? DEFAULT_JOIN_TIMEOUT_MS;
  const hostedRooms = new Map<string, PartyLobby>();
  const hostChannels = new Map<string, RealtimeChannel>();
  const roomSubscribers = new Map<string, Set<(lobby: PartyLobby) => void>>();

  const notifySubscribers = (lobby: PartyLobby) => {
    roomSubscribers.get(lobby.code)?.forEach((cb) => cb(lobby));
  };

  return {
    mode: 'supabase',

    async createRoom(host, settings) {
      const code = generateUniquePartyCode(new Set(hostedRooms.keys()));
      const lobby: PartyLobby = {
        code,
        hostId: host.id,
        players: [{ ...host, isHost: true }],
        status: 'waiting',
        settings: { ...settings },
        createdAt: Date.now(),
      };
      hostedRooms.set(code, lobby);

      const channel = client.channel(`storyverse:room:${code}`, {
        config: {
          broadcast: { self: false },
          presence: { key: host.id },
        },
      });
      hostChannels.set(code, channel);

      channel
        .on('broadcast', { event: 'join_request' }, ({ payload }) => {
          const request = payload as
            | { requestId?: string; player?: Player }
            | undefined;
          if (!request?.requestId || !request.player) return;

          const current = hostedRooms.get(code);
          if (!current) {
            void channel.send({
              type: 'broadcast',
              event: 'join_response',
              payload: {
                requestId: request.requestId,
                result: {
                  ok: false,
                  code: 'NOT_FOUND',
                  message:
                    'Party code not found. Check the 6-digit code and try again.',
                } satisfies JoinPartyResult,
              },
            });
            return;
          }

          const result = validateAndAddPlayer(current, request.player);
          if (result.ok) {
            hostedRooms.set(code, result.lobby);
            notifySubscribers(result.lobby);
            void channel.send({
              type: 'broadcast',
              event: 'room_state',
              payload: { lobby: result.lobby },
            });
          }

          void channel.send({
            type: 'broadcast',
            event: 'join_response',
            payload: {
              requestId: request.requestId,
              result,
            },
          });
        })
        .on('broadcast', { event: 'leave_request' }, ({ payload }) => {
          const req = payload as { playerId?: string } | undefined;
          if (!req?.playerId) return;

          const current = hostedRooms.get(code);
          if (!current) return;

          const remaining = current.players.filter((p) => p.id !== req.playerId);
          if (remaining.length === 0) {
            hostedRooms.delete(code);
            return;
          }

          const nextHostId =
            current.hostId === req.playerId ? remaining[0].id : current.hostId;
          const updatedLobby: PartyLobby = {
            ...current,
            hostId: nextHostId,
            players: remaining.map((p) => ({
              ...p,
              isHost: p.id === nextHostId,
            })),
          };
          hostedRooms.set(code, updatedLobby);
          notifySubscribers(updatedLobby);
          void channel.send({
            type: 'broadcast',
            event: 'room_state',
            payload: { lobby: updatedLobby },
          });
        });

      await new Promise<void>((resolve) => {
        let settled = false;
        const finish = () => {
          if (!settled) {
            settled = true;
            resolve();
          }
        };

        const timer = window.setTimeout(finish, joinTimeoutMs);
        channel.subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            window.clearTimeout(timer);
            void channel.track({ playerId: host.id, isHost: true });
            void channel.send({
              type: 'broadcast',
              event: 'room_state',
              payload: { lobby },
            });
            finish();
          } else if (
            status === 'CHANNEL_ERROR' ||
            status === 'TIMED_OUT' ||
            status === 'CLOSED'
          ) {
            window.clearTimeout(timer);
            finish();
          }
        });
      });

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

      // If this client is hosting the room locally in the same instance, validate directly.
      const locallyHosted = hostedRooms.get(code);
      if (locallyHosted) {
        const result = validateAndAddPlayer(locallyHosted, player);
        if (result.ok) {
          hostedRooms.set(code, result.lobby);
          notifySubscribers(result.lobby);
          const hostChannel = hostChannels.get(code);
          if (hostChannel) {
            void hostChannel.send({
              type: 'broadcast',
              event: 'room_state',
              payload: { lobby: result.lobby },
            });
          }
        }
        return result;
      }

      const requestId = `${player.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      return new Promise<JoinPartyResult>((resolve) => {
        let settled = false;
        const channel = client.channel(`storyverse:room:${code}`, {
          config: {
            broadcast: { self: false },
            presence: { key: player.id },
          },
        });

        const finish = (result: JoinPartyResult) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timeoutId);
          void client.removeChannel(channel);
          resolve(result);
        };

        const timeoutId = window.setTimeout(() => {
          finish({
            ok: false,
            code: 'NOT_FOUND',
            message:
              'Party code not found. Check the 6-digit code and try again.',
          });
        }, joinTimeoutMs);

        channel
          .on('broadcast', { event: 'join_response' }, ({ payload }) => {
            const response = payload as
              | { requestId?: string; result?: JoinPartyResult }
              | undefined;
            if (response?.requestId !== requestId || !response.result) return;
            finish(response.result);
          })
          .subscribe((status) => {
            if (status === 'SUBSCRIBED') {
              void channel.track({ playerId: player.id, isHost: false });
              void channel.send({
                type: 'broadcast',
                event: 'join_request',
                payload: { requestId, player },
              });
            } else if (
              status === 'CHANNEL_ERROR' ||
              status === 'TIMED_OUT' ||
              status === 'CLOSED'
            ) {
              finish({
                ok: false,
                code: 'NOT_FOUND',
                message:
                  'Party code not found. Check the 6-digit code and try again.',
              });
            }
          });
      });
    },

    async updateSettings(code, hostId, settings) {
      const existing = hostedRooms.get(code);
      if (!existing || existing.hostId !== hostId) return null;

      const updatedLobby: PartyLobby = {
        ...existing,
        settings: { ...settings },
      };
      hostedRooms.set(code, updatedLobby);
      notifySubscribers(updatedLobby);

      const channel = hostChannels.get(code);
      if (channel) {
        void channel.send({
          type: 'broadcast',
          event: 'room_state',
          payload: { lobby: updatedLobby },
        });
      }
      return updatedLobby;
    },

    async leaveRoom(code, playerId) {
      const hosted = hostedRooms.get(code);
      if (hosted) {
        const remaining = hosted.players.filter((p) => p.id !== playerId);
        const hostChannel = hostChannels.get(code);

        if (remaining.length === 0) {
          hostedRooms.delete(code);
          if (hostChannel) {
            hostChannels.delete(code);
            void client.removeChannel(hostChannel);
          }
          return;
        }

        const nextHostId =
          hosted.hostId === playerId ? remaining[0].id : hosted.hostId;
        const updatedLobby: PartyLobby = {
          ...hosted,
          hostId: nextHostId,
          players: remaining.map((p) => ({
            ...p,
            isHost: p.id === nextHostId,
          })),
        };
        hostedRooms.set(code, updatedLobby);
        notifySubscribers(updatedLobby);

        if (hostChannel) {
          void hostChannel.send({
            type: 'broadcast',
            event: 'room_state',
            payload: { lobby: updatedLobby },
          });
          if (hosted.hostId === playerId) {
            hostedRooms.delete(code);
            hostChannels.delete(code);
            void client.removeChannel(hostChannel);
          }
        }
        return;
      }

      // Joiner leaving from another device: notify the host over the room channel.
      const leaveChannel = client.channel(`storyverse:room:${code}`, {
        config: { broadcast: { self: false } },
      });
      await new Promise<void>((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          void client.removeChannel(leaveChannel);
          resolve();
        };
        const timer = window.setTimeout(finish, Math.min(joinTimeoutMs, 1000));
        leaveChannel.subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            void leaveChannel
              .send({
                type: 'broadcast',
                event: 'leave_request',
                payload: { playerId },
              })
              .finally(finish);
          } else if (
            status === 'CHANNEL_ERROR' ||
            status === 'TIMED_OUT' ||
            status === 'CLOSED'
          ) {
            finish();
          }
        });
      });
    },

    subscribe(code, onUpdate) {
      if (!roomSubscribers.has(code)) {
        roomSubscribers.set(code, new Set());
      }
      roomSubscribers.get(code)!.add(onUpdate);

      // The active host already receives authoritative updates via notifySubscribers;
      // remote joiners listen to room_state broadcasts on the Supabase channel.
      const channel = hostedRooms.has(code)
        ? null
        : client
            .channel(`storyverse:room:${code}`, {
              config: { broadcast: { self: false } },
            })
            .on('broadcast', { event: 'room_state' }, ({ payload }) => {
              if (payload?.lobby) {
                onUpdate(payload.lobby as PartyLobby);
              }
            })
            .subscribe();

      return () => {
        roomSubscribers.get(code)?.delete(onUpdate);
        if (channel) {
          void client.removeChannel(channel);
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

// Test helper for seeding local rooms in automated tests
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
