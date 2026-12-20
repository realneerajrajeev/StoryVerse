import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';
import {
  __clearLocalRoomsForTest,
  __seedLocalRoomForTest,
  roomService,
} from '../src/services/realtime';
import {
  DEFAULT_PARTY_SETTINGS,
  evaluateStartGate,
  useLobbyStore,
} from '../src/store/useLobbyStore';
import { useNavigationStore } from '../src/store/useNavigationStore';
import { usePlayerStore } from '../src/store/usePlayerStore';
import type { PartyLobby, Player } from '../src/types/game';

function makePlayer(id: string, name: string, isHost = false, isReady = false): Player {
  return {
    id,
    name,
    avatarType: 'preset',
    avatarValue: 'astronaut',
    isHost,
    isReady,
    points: 0,
  };
}

describe('Epic 3: Lobby & Party Settings (US-3.1, US-3.2)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    __clearLocalRoomsForTest();
    useNavigationStore.getState().closeEntryModal();
    useNavigationStore.getState().setActiveScreen('landing');
    usePlayerStore.getState().hydrateFromStorage();
    useLobbyStore.setState({ lobby: null, isLoading: false, error: null });
  });

  describe('US-3.1 — Host-Only Party Settings with Live Sync', () => {
    it('dims/disables Word Spawn Chance when Random Word Generator is OFF, preserves percentage when re-enabled, and preserves players READY state', async () => {
      const user = userEvent.setup();
      const host = makePlayer(usePlayerStore.getState().id, 'HostOne', true, true);
      const guest = makePlayer('guest-1', 'GuestOne', false, true);

      const lobby: PartyLobby = {
        code: '777888',
        hostId: host.id,
        players: [host, guest],
        status: 'waiting',
        settings: { ...DEFAULT_PARTY_SETTINGS },
        createdAt: Date.now(),
      };
      __seedLocalRoomForTest(lobby);
      await useLobbyStore.getState().joinParty('777888', host);
      useNavigationStore.getState().setActiveScreen('lobby');

      render(<App />);

      const settingsAside = screen.getByRole('complementary', { name: /party settings/i });
      // Change spawn chance to 50%
      await user.click(within(settingsAside).getByRole('button', { name: '50%' }));
      expect(within(settingsAside).getByRole('button', { name: '50%' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );

      // Toggle Random Word Generator OFF -> Word Spawn Chance buttons stay visible but disabled
      await user.click(within(settingsAside).getByRole('button', { name: 'OFF' }));
      expect(within(settingsAside).getByRole('button', { name: '25%' })).toBeDisabled();
      expect(within(settingsAside).getByRole('button', { name: '50%' })).toBeDisabled();
      expect(within(settingsAside).getByRole('button', { name: '100%' })).toBeDisabled();

      // Toggle back ON -> previous 50% selection is preserved
      await user.click(within(settingsAside).getByRole('button', { name: 'ON' }));
      expect(within(settingsAside).getByRole('button', { name: '50%' })).toBeEnabled();
      expect(within(settingsAside).getByRole('button', { name: '50%' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );

      // Both players stayed READY after settings changes
      expect(screen.getByTestId('lobby-ready-counter')).toHaveTextContent('2 / 2 READY');
    });

    it('locks Party Settings in VIEW-ONLY mode for non-host players while reflecting host edits live', async () => {
      const host = makePlayer('host-remote', 'HostRemote', true, false);
      const me = makePlayer(usePlayerStore.getState().id, 'JoinerMe', false, false);

      const lobby: PartyLobby = {
        code: '444555',
        hostId: host.id,
        players: [host],
        status: 'waiting',
        settings: { ...DEFAULT_PARTY_SETTINGS },
        createdAt: Date.now(),
      };
      __seedLocalRoomForTest(lobby);
      await useLobbyStore.getState().joinParty('444555', me);
      useNavigationStore.getState().setActiveScreen('lobby');

      render(<App />);

      const settingsAside = screen.getByRole('complementary', { name: /party settings/i });
      expect(within(settingsAside).getByText('VIEW-ONLY')).toBeInTheDocument();
      expect(within(settingsAside).getByRole('button', { name: '60s' })).toBeDisabled();

      // Simulate host changing timer to 60s
      await act(async () => {
        await roomService.updateSettings('444555', host.id, {
          turnTimer: 60,
          randomWordEnabled: true,
          wordSpawnChance: 25,
        });
      });

      expect(within(settingsAside).getByRole('button', { name: '60s' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      expect(within(settingsAside).getByRole('button', { name: '25%' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });
  });

  describe('US-3.2 — Ready Check & All-Ready Start Gate', () => {
    it('keeps START GAME disabled when host is alone even if READY', async () => {
      const user = userEvent.setup();
      const host = makePlayer(usePlayerStore.getState().id, 'SoloHost', true, false);
      await useLobbyStore.getState().createParty(host);
      useNavigationStore.getState().setActiveScreen('lobby');

      render(<App />);

      expect(screen.getByTestId('lobby-ready-counter')).toHaveTextContent('0 / 1 READY');
      const startBtn = screen.getByRole('button', { name: /start game/i });
      expect(startBtn).toBeDisabled();
      expect(screen.getByTestId('start-gate-hint')).toHaveTextContent(
        /need at least 2 players to start/i,
      );

      // Host clicks READY UP -> still disabled because only 1 player
      await user.click(screen.getByRole('button', { name: /ready up/i }));
      expect(screen.getByTestId('lobby-ready-counter')).toHaveTextContent('1 / 1 READY');
      expect(startBtn).toBeDisabled();
      expect(screen.getByTestId('start-gate-hint')).toHaveTextContent(
        /need at least 2 players to start/i,
      );
    });

    it('enforces 100% READY across >=2 players, reacts to join/leave/unready, starts game into VotingScreen, and blocks late joiners', async () => {
      const user = userEvent.setup();
      const host = makePlayer(usePlayerStore.getState().id, 'HostAlpha', true, false);
      const created = await useLobbyStore.getState().createParty(host);
      const guest = makePlayer('guest-2', 'GuestBeta', false, false);
      await roomService.joinRoom(created.code, guest);
      useNavigationStore.getState().setActiveScreen('lobby');

      render(<App />);

      const startBtn = screen.getByRole('button', { name: /start game/i });
      expect(startBtn).toBeDisabled();
      expect(screen.getByTestId('start-gate-hint')).toHaveTextContent(
        /waiting for 2 players to ready up/i,
      );

      // Host readies up
      await user.click(screen.getByRole('button', { name: /ready up/i }));
      expect(screen.getByTestId('lobby-ready-counter')).toHaveTextContent('1 / 2 READY');
      expect(startBtn).toBeDisabled();
      expect(screen.getByTestId('start-gate-hint')).toHaveTextContent(
        /waiting for 1 player to ready up/i,
      );

      // Guest readies up -> START GAME unlocks!
      await act(async () => {
        await roomService.toggleReady(created.code, guest.id);
      });
      expect(screen.getByTestId('lobby-ready-counter')).toHaveTextContent('2 / 2 READY');
      expect(startBtn).toBeEnabled();

      // New unready player joins -> START GAME immediately re-disables
      const newcomer = makePlayer('guest-3', 'LateComer', false, false);
      await act(async () => {
        await roomService.joinRoom(created.code, newcomer);
      });
      expect(screen.getByTestId('lobby-ready-counter')).toHaveTextContent('2 / 3 READY');
      expect(startBtn).toBeDisabled();

      // Unready newcomer leaves -> START GAME unlocks again!
      await act(async () => {
        await roomService.leaveRoom(created.code, newcomer.id);
      });
      expect(screen.getByTestId('lobby-ready-counter')).toHaveTextContent('2 / 2 READY');
      expect(startBtn).toBeEnabled();

      // Host un-readies -> START GAME re-disables
      await user.click(screen.getByRole('button', { name: /unready/i }));
      expect(startBtn).toBeDisabled();

      // Host readies again and clicks START GAME
      await user.click(screen.getByRole('button', { name: /ready up/i }));
      expect(startBtn).toBeEnabled();
      await user.click(startBtn);

      // Advances to VotingScreen
      expect(await screen.findByText(/opening sentence voting/i)).toBeInTheDocument();
      expect(screen.getByTestId('voting-timer-preview')).toHaveTextContent('00:05');

      // Late joiner is blocked with GAME_STARTED
      const lateResult = await roomService.joinRoom(
        created.code,
        makePlayer('guest-late', 'TooLate', false, false),
      );
      expect(lateResult.ok).toBe(false);
      if (!lateResult.ok) {
        expect(lateResult.code).toBe('GAME_STARTED');
      }
    });

    it('hides START GAME for non-host players and transfers host privileges if the host leaves', async () => {
      const user = userEvent.setup();
      const originalHost = makePlayer('orig-host', 'OriginalHost', true, false);
      const me = makePlayer(usePlayerStore.getState().id, 'NextHost', false, false);

      const lobby: PartyLobby = {
        code: '612345',
        hostId: originalHost.id,
        players: [originalHost],
        status: 'waiting',
        settings: { ...DEFAULT_PARTY_SETTINGS },
        createdAt: Date.now(),
      };
      __seedLocalRoomForTest(lobby);
      await useLobbyStore.getState().joinParty('612345', me);
      useNavigationStore.getState().setActiveScreen('lobby');

      render(<App />);

      // Non-host has no START GAME button
      expect(screen.queryByRole('button', { name: /start game/i })).not.toBeInTheDocument();
      expect(screen.getByText(/click ready up when set/i)).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /ready up/i }));
      expect(screen.getByText(/waiting for host to start/i)).toBeInTheDocument();

      // Original host leaves -> NextHost becomes host and sees START GAME + editable settings
      await act(async () => {
        await roomService.leaveRoom('612345', originalHost.id);
      });

      expect(screen.getByRole('button', { name: /start game/i })).toBeInTheDocument();
      const settingsAside = screen.getByRole('complementary', { name: /party settings/i });
      expect(within(settingsAside).queryByText('VIEW-ONLY')).not.toBeInTheDocument();
      expect(evaluateStartGate(useLobbyStore.getState().lobby).totalPlayers).toBe(1);
    });
  });
});
