import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';
import {
  __clearLocalRoomsForTest,
  __seedLocalRoomForTest,
  createSupabaseRoomService,
  MAX_LOBBY_PLAYERS,
} from '../src/services/realtime';
import type { SupabaseClient } from '@supabase/supabase-js';
import { DEFAULT_PARTY_SETTINGS, useLobbyStore } from '../src/store/useLobbyStore';
import { useNavigationStore } from '../src/store/useNavigationStore';
import { usePlayerStore } from '../src/store/usePlayerStore';
import type { PartyLobby, Player } from '../src/types/game';

function makeDummyPlayer(index: number, isHost = false): Player {
  return {
    id: `seed-player-${index}`,
    name: `Player${index}`,
    avatarType: 'preset',
    avatarValue: 'astronaut',
    isHost,
    isReady: false,
    points: 0,
  };
}

describe('Epic 2: Player Profile & Party Entry (US-2.1 to US-2.3)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    __clearLocalRoomsForTest();
    useNavigationStore.getState().closeEntryModal();
    useNavigationStore.getState().setActiveScreen('landing');
    usePlayerStore.getState().hydrateFromStorage();
    useLobbyStore.setState({ lobby: null, isLoading: false, error: null });
  });

  describe('US-2.1 — Mandatory Name & Optional Avatar / Photo Upload', () => {
    it('blocks empty and whitespace-only names, enforces 16-char cap, and supports 5 built-in pixel avatars with default assignment', async () => {
      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('button', { name: /player vs cpu/i }));
      const dialog = screen.getByRole('dialog');

      const submitBtn = within(dialog).getByRole('button', { name: /start match/i });
      expect(submitBtn).toBeDisabled();

      const nameInput = within(dialog).getByLabelText(/player name/i) as HTMLInputElement;
      await user.type(nameInput, '    ');
      expect(submitBtn).toBeDisabled();

      // Verify all 5 built-in pixel avatars are present
      for (const label of ['Astronaut', 'Wizard', 'Robot', 'Explorer', 'Cat']) {
        expect(within(dialog).getByRole('button', { name: label })).toBeInTheDocument();
      }
      // Default Astronaut is selected
      expect(within(dialog).getByRole('button', { name: 'Astronaut' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );

      // Select Wizard
      await user.click(within(dialog).getByRole('button', { name: 'Wizard' }));
      expect(within(dialog).getByRole('button', { name: 'Wizard' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );

      // Type >16 chars -> clamped to 16
      await user.clear(nameInput);
      await user.type(nameInput, 'SuperLongCosmicExplorerName');
      expect(nameInput.value).toHaveLength(16);
      expect(within(dialog).getByText('16 / 16')).toBeInTheDocument();
      expect(submitBtn).toBeEnabled();

      // Submit enters Solo 1v1 screen
      await user.click(submitBtn);
      expect(screen.getByText('SOLO MATCH READY')).toBeInTheDocument();
      expect(screen.getByText('SuperLongCosmicE')).toBeInTheDocument();
    });

    it('validates uploaded photo type/size, previews valid image, and persists only name + preset avatar across reloads', async () => {
      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('button', { name: /player vs cpu/i }));
      const dialog = screen.getByRole('dialog');
      const fileInput = within(dialog).getByLabelText(/upload photo file/i) as HTMLInputElement;

      // Invalid file type rejected while keeping current preset
      const badFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
      fireEvent.change(fileInput, { target: { files: [badFile] } });
      expect(await within(dialog).findByRole('alert')).toHaveTextContent(
        /png, jpeg, webp, or gif/i,
      );
      expect(usePlayerStore.getState().avatarType).toBe('preset');

      // Valid PNG upload accepted
      const goodFile = new File(['fake-png-bytes'], 'me.png', { type: 'image/png' });
      fireEvent.change(fileInput, { target: { files: [goodFile] } });
      await within(dialog).findByRole('button', { name: /^clear$/i });
      expect(usePlayerStore.getState().avatarType).toBe('uploaded');

      // Save name + switch preset and verify localStorage persistence (photo stays session-only)
      const nameInput = within(dialog).getByLabelText(/player name/i);
      await user.type(nameInput, 'Nova');
      await user.click(within(dialog).getByRole('button', { name: 'Cat' }));

      // Simulate reload hydration
      usePlayerStore.getState().hydrateFromStorage();
      expect(usePlayerStore.getState().name).toBe('Nova');
      expect(usePlayerStore.getState().presetAvatarId).toBe('cat');
      expect(usePlayerStore.getState().uploadedAvatarDataUrl).toBeNull();
    });
  });

  describe('US-2.2 — Create Group Party', () => {
    it('generates a unique 6-digit code, enters Lobby with HOST badge, copyable code, and host-editable Party Settings', async () => {
      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('button', { name: /group party/i }));
      const dialog = screen.getByRole('dialog');

      // CREATE PARTY tab is active by default
      expect(within(dialog).getByRole('tab', { name: /create party/i })).toHaveAttribute(
        'aria-selected',
        'true',
      );

      await user.type(within(dialog).getByLabelText(/player name/i), 'Captain');
      await user.click(within(dialog).getByRole('button', { name: /enter lobby/i }));

      // Verify Lobby Screen
      const codeEl = await screen.findByTestId('lobby-party-code');
      expect(codeEl.textContent).toMatch(/^\d{3}-\d{3}$/);
      expect(screen.getByTestId('lobby-player-count')).toHaveTextContent('1 / 25 PLAYERS');
      expect(screen.getByText('HOST')).toBeInTheDocument();
      expect(screen.getByText('Captain')).toBeInTheDocument();

      // Copy button shows COPIED! feedback
      const copyBtn = screen.getByRole('button', { name: /copy party code/i });
      await user.click(copyBtn);
      expect(copyBtn).toHaveTextContent('COPIED!');

      // Party Settings are enabled for Host and default to 30s / ON / 100%
      const settingsAside = screen.getByRole('complementary', { name: /party settings/i });
      expect(within(settingsAside).queryByText('VIEW-ONLY')).not.toBeInTheDocument();
      expect(within(settingsAside).getByRole('button', { name: '30s' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      const btn45 = within(settingsAside).getByRole('button', { name: '45s' });
      expect(btn45).toBeEnabled();
      await user.click(btn45);
      expect(btn45).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('US-2.3 — Join Group Party & Room Guards', () => {
    it('joins an existing open lobby via Quick-Join pre-filled code with Party Settings locked in view-only mode', async () => {
      const openLobby: PartyLobby = {
        code: '849201',
        hostId: 'seed-player-0',
        players: [makeDummyPlayer(0, true)],
        status: 'waiting',
        settings: { ...DEFAULT_PARTY_SETTINGS },
        createdAt: Date.now(),
      };
      __seedLocalRoomForTest(openLobby);

      const user = userEvent.setup();
      render(<App />);

      // Use landing Quick-Join bar with hyphenated paste
      const quickInput = screen.getByLabelText(/code:/i);
      await user.click(quickInput);
      await user.paste('849-201');
      await user.click(screen.getByRole('button', { name: /^join$/i }));

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByRole('tab', { name: /join party/i })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      expect((within(dialog).getByLabelText(/6-digit party code/i) as HTMLInputElement).value).toBe(
        '849201',
      );

      await user.type(within(dialog).getByLabelText(/player name/i), 'GuestOne');
      await user.click(within(dialog).getByRole('button', { name: /enter lobby/i }));

      // Lobby rendered with 2 / 25 players and VIEW-ONLY settings
      expect(await screen.findByTestId('lobby-player-count')).toHaveTextContent('2 / 25 PLAYERS');
      expect(screen.getByText('GuestOne')).toBeInTheDocument();

      const settingsAside = screen.getByRole('complementary', { name: /party settings/i });
      expect(within(settingsAside).getByText('VIEW-ONLY')).toBeInTheDocument();
      expect(within(settingsAside).getByRole('button', { name: '45s' })).toBeDisabled();
    });

    it('shows distinct inline errors for nonexistent code, already-started game, and 25/25 full lobby', async () => {
      const startedLobby: PartyLobby = {
        code: '111222',
        hostId: 'seed-player-0',
        players: [makeDummyPlayer(0, true)],
        status: 'in-progress',
        settings: { ...DEFAULT_PARTY_SETTINGS },
        createdAt: Date.now(),
      };
      const fullLobby: PartyLobby = {
        code: '333444',
        hostId: 'seed-player-0',
        players: Array.from({ length: MAX_LOBBY_PLAYERS }, (_, i) =>
          makeDummyPlayer(i, i === 0),
        ),
        status: 'waiting',
        settings: { ...DEFAULT_PARTY_SETTINGS },
        createdAt: Date.now(),
      };
      __seedLocalRoomForTest(startedLobby);
      __seedLocalRoomForTest(fullLobby);

      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('button', { name: /group party/i }));
      const dialog = screen.getByRole('dialog');
      await user.click(within(dialog).getByRole('tab', { name: /join party/i }));
      await user.type(within(dialog).getByLabelText(/player name/i), 'Joiner');

      const codeInput = within(dialog).getByLabelText(/6-digit party code/i);
      const submitBtn = within(dialog).getByRole('button', { name: /enter lobby/i });

      // 1. Nonexistent code
      await user.type(codeInput, '999999');
      await user.click(submitBtn);
      expect(await within(dialog).findByRole('alert')).toHaveTextContent(/not found/i);

      // 2. Already-started game
      await user.clear(codeInput);
      await user.type(codeInput, '111222');
      await user.click(submitBtn);
      expect(await within(dialog).findByRole('alert')).toHaveTextContent(/already started/i);

      // 3. Full lobby (25 / 25)
      await user.clear(codeInput);
      await user.type(codeInput, '333444');
      await user.click(submitBtn);
      expect(await within(dialog).findByRole('alert')).toHaveTextContent(/full \(25 \/ 25/i);
    });

    it('rejects joining a party with a duplicate player name (case-insensitive)', async () => {
      const existingLobby: PartyLobby = {
        code: '555666',
        hostId: 'host-dup',
        players: [
          {
            id: 'host-dup',
            name: 'Alex',
            avatarType: 'preset',
            avatarValue: 'astronaut',
            isHost: true,
            isReady: false,
            points: 0,
          },
        ],
        status: 'waiting',
        settings: { ...DEFAULT_PARTY_SETTINGS },
        createdAt: Date.now(),
      };
      __seedLocalRoomForTest(existingLobby);

      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole('button', { name: /group party/i }));
      const dialog = screen.getByRole('dialog');
      await user.click(within(dialog).getByRole('tab', { name: /join party/i }));
      await user.type(within(dialog).getByLabelText(/player name/i), 'alex');
      await user.type(within(dialog).getByLabelText(/6-digit party code/i), '555666');
      await user.click(within(dialog).getByRole('button', { name: /enter lobby/i }));

      expect(await within(dialog).findByRole('alert')).toHaveTextContent(/already in this party/i);
    });
  });

  describe('Cross-Device Supabase Realtime Handshake (FR-008)', () => {
    function createMockRealtimeBus() {
      type Listener = (msg: { payload: unknown }) => void;
      interface MockChannel {
        topic: string;
        listeners: Map<string, Set<Listener>>;
        tracked: unknown[];
        on: (
          type: string,
          filter: { event: string },
          cb: Listener,
        ) => MockChannel;
        subscribe: (cb?: (status: string) => void) => MockChannel;
        track: (state: unknown) => Promise<'ok'>;
        send: (msg: {
          type: string;
          event: string;
          payload: unknown;
        }) => Promise<'ok'>;
      }

      const channelsByTopic = new Map<string, Set<MockChannel>>();

      function createClientMock(): SupabaseClient {
        return {
          channel(topic: string) {
            const ch: MockChannel = {
              topic,
              listeners: new Map(),
              tracked: [],
              on(_type, filter, cb) {
                if (!ch.listeners.has(filter.event)) {
                  ch.listeners.set(filter.event, new Set());
                }
                ch.listeners.get(filter.event)!.add(cb);
                return ch;
              },
              subscribe(cb) {
                if (!channelsByTopic.has(topic)) {
                  channelsByTopic.set(topic, new Set());
                }
                channelsByTopic.get(topic)!.add(ch);
                queueMicrotask(() => cb?.('SUBSCRIBED'));
                return ch;
              },
              async track(state) {
                ch.tracked.push(state);
                return 'ok';
              },
              async send(msg) {
                const peers = channelsByTopic.get(topic);
                peers?.forEach((peer) => {
                  if (peer === ch) return; // broadcast.self === false
                  peer.listeners
                    .get(msg.event)
                    ?.forEach((fn) => fn({ payload: msg.payload }));
                });
                return 'ok';
              },
            };
            return ch;
          },
          async removeChannel(ch: MockChannel) {
            channelsByTopic.get(ch.topic)?.delete(ch);
            return 'ok';
          },
        } as unknown as SupabaseClient;
      }

      return { createClientMock };
    }

    it('allows a separate device to join a hosted room over Supabase Broadcast/Presence without shared localStorage', async () => {
      const bus = createMockRealtimeBus();
      const hostService = createSupabaseRoomService(bus.createClientMock(), {
        joinTimeoutMs: 100,
      });
      const joinerService = createSupabaseRoomService(bus.createClientMock(), {
        joinTimeoutMs: 100,
      });

      const host = makeDummyPlayer(1, true);
      const joiner = makeDummyPlayer(2, false);

      const createdLobby = await hostService.createRoom(host, DEFAULT_PARTY_SETTINGS);
      // Clear localStorage completely to prove joinRoom does NOT depend on localStorage
      window.localStorage.clear();

      const hostUpdates: PartyLobby[] = [];
      const unsubHost = hostService.subscribe(createdLobby.code, (lobby) =>
        hostUpdates.push(lobby),
      );

      const joinResult = await joinerService.joinRoom(createdLobby.code, joiner);
      expect(joinResult.ok).toBe(true);
      if (joinResult.ok) {
        expect(joinResult.lobby.code).toBe(createdLobby.code);
        expect(joinResult.lobby.players).toHaveLength(2);
        expect(joinResult.lobby.players[1].id).toBe(joiner.id);
        expect(joinResult.lobby.players[1].isHost).toBe(false);
      }

      expect(hostUpdates).toHaveLength(1);
      expect(hostUpdates[0].players).toHaveLength(2);

      unsubHost();
    });

    it('times out and returns NOT_FOUND when no active host responds on the Supabase channel', async () => {
      const bus = createMockRealtimeBus();
      const joinerService = createSupabaseRoomService(bus.createClientMock(), {
        joinTimeoutMs: 40,
      });

      const result = await joinerService.joinRoom('987654', makeDummyPlayer(9));
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.code).toBe('NOT_FOUND');
      }
    });

    it('enforces LOBBY_FULL (25 players) across devices via host handshake', async () => {
      const bus = createMockRealtimeBus();
      const hostService = createSupabaseRoomService(bus.createClientMock(), {
        joinTimeoutMs: 100,
      });
      const joinerService = createSupabaseRoomService(bus.createClientMock(), {
        joinTimeoutMs: 100,
      });

      const createdLobby = await hostService.createRoom(
        makeDummyPlayer(1, true),
        DEFAULT_PARTY_SETTINGS,
      );

      for (let i = 2; i <= MAX_LOBBY_PLAYERS; i += 1) {
        const res = await joinerService.joinRoom(createdLobby.code, makeDummyPlayer(i));
        expect(res.ok).toBe(true);
      }

      const overflowRes = await joinerService.joinRoom(
        createdLobby.code,
        makeDummyPlayer(26),
      );
      expect(overflowRes.ok).toBe(false);
      if (!overflowRes.ok) {
        expect(overflowRes.code).toBe('LOBBY_FULL');
      }
    });
  });
});
