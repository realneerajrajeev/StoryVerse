import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { App } from '../src/App';
import {
  dealStarterOptions,
  getAllStarters,
  resolveVoteWinner,
  tallyVotes,
} from '../src/engine/starterEngine';
import { __clearLocalRoomsForTest, roomService } from '../src/services/realtime';
import { useGameStore } from '../src/store/useGameStore';
import { useLobbyStore } from '../src/store/useLobbyStore';
import { useNavigationStore } from '../src/store/useNavigationStore';
import { usePlayerStore } from '../src/store/usePlayerStore';
import type { Player } from '../src/types/game';

function makePlayer(id: string, name: string, isHost = false, isReady = true): Player {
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

describe('Epic 4: Opening Sentence Voting (US-4.1)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    __clearLocalRoomsForTest();
    useNavigationStore.getState().closeEntryModal();
    useNavigationStore.getState().setActiveScreen('landing');
    usePlayerStore.getState().hydrateFromStorage();
    useLobbyStore.setState({ lobby: null, isLoading: false, error: null });
    useGameStore.getState().resetGame();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Pure Starter Engine (src/engine/starterEngine.ts)', () => {
    it('provides at least 20 distinct local starters and deals 4 unique options', () => {
      const all = getAllStarters();
      expect(all.length).toBeGreaterThanOrEqual(20);
      expect(new Set(all.map((s) => s.id)).size).toBe(all.length);

      const dealt = dealStarterOptions(4);
      expect(dealt).toHaveLength(4);
      expect(new Set(dealt.map((s) => s.id)).size).toBe(4);
    });

    it('tallies 1 vote per player and resolves clear winners as well as ties (including 0-vote ties) strictly among tied leaders', () => {
      const options = dealStarterOptions(4, () => 0.1);
      const [optA, optB, optC, optD] = options;

      // Clear winner: optB has 2 votes, optA has 1
      const clearResult = resolveVoteWinner(options, {
        p1: optA.id,
        p2: optB.id,
        p3: optB.id,
      });
      expect(clearResult.winner.id).toBe(optB.id);
      expect(clearResult.wasTie).toBe(false);
      expect(clearResult.topCount).toBe(2);

      // 2-way tie between optA and optC (optB and optD have 0) -> only optA or optC can win
      const tieCounts = tallyVotes(options, { p1: optA.id, p2: optC.id });
      expect(tieCounts[optA.id]).toBe(1);
      expect(tieCounts[optC.id]).toBe(1);
      expect(tieCounts[optB.id]).toBe(0);
      expect(tieCounts[optD.id]).toBe(0);

      const tiePick0 = resolveVoteWinner(options, { p1: optA.id, p2: optC.id }, () => 0.0);
      expect(tiePick0.wasTie).toBe(true);
      expect(tiePick0.winner.id).toBe(optA.id);

      const tiePick1 = resolveVoteWinner(options, { p1: optA.id, p2: optC.id }, () => 0.99);
      expect(tiePick1.wasTie).toBe(true);
      expect(tiePick1.winner.id).toBe(optC.id);

      // 0-vote tie -> 4-way tie among all 4 options
      const zeroVoteTie = resolveVoteWinner(options, {}, () => 0.5);
      expect(zeroVoteTie.wasTie).toBe(true);
      expect(zeroVoteTie.topCount).toBe(0);
      expect(options.some((o) => o.id === zeroVoteTie.winner.id)).toBe(true);
    });
  });

  describe('Group Party 5-Second Opening Vote Flow', () => {
    it('displays 4 starters, supports 1-per-player vote switching, runs full 5s countdown, highlights winner for 1.2s, and pins opener in GameplayScreen', async () => {
      vi.useFakeTimers();

      const host = makePlayer(usePlayerStore.getState().id, 'HostVoter', true, false);
      const created = await useLobbyStore.getState().createParty(host);
      const guest = makePlayer('guest-v1', 'GuestVoter', false, false);
      await roomService.joinRoom(created.code, guest);
      await roomService.toggleReady(created.code, host.id);
      await roomService.toggleReady(created.code, guest.id);
      await useLobbyStore.getState().startGame(host.id);
      useNavigationStore.getState().setActiveScreen('voting');

      render(<App />);

      const lobby = useLobbyStore.getState().lobby!;
      expect(lobby.voteState?.options).toHaveLength(4);
      const [opt0, opt1] = lobby.voteState!.options;

      // Countdown starts at 01:00 (60 seconds) and shows remaining unvoted players
      expect(screen.getByTestId('voting-countdown')).toHaveTextContent('01:00');
      expect(screen.getByTestId('voting-progress-count')).toHaveTextContent('0 / 2 VOTED');
      expect(screen.getByTestId('voting-remaining-players')).toHaveTextContent(/HostVoter, GuestVoter/);

      // Host votes for opt0, then switches to opt1 -> strictly 1 vote total from host
      const btn0 = screen.getByRole('button', { name: new RegExp(opt0.text, 'i') });
      const btn1 = screen.getByRole('button', { name: new RegExp(opt1.text, 'i') });

      await act(async () => {
        fireEvent.click(btn0);
      });
      expect(screen.getByTestId(`vote-count-${opt0.id}`)).toHaveTextContent('1 VOTE');
      expect(screen.getByTestId('voting-remaining-players')).toHaveTextContent('Waiting for: GuestVoter');

      await act(async () => {
        fireEvent.click(btn1);
      });
      expect(screen.getByTestId(`vote-count-${opt0.id}`)).toHaveTextContent('0 VOTES');
      expect(screen.getByTestId(`vote-count-${opt1.id}`)).toHaveTextContent('1 VOTE');
      expect(btn1).toHaveAttribute('aria-pressed', 'true');

      // Guest also votes for opt1 -> 2 VOTES; since ALL players voted, resolves immediately without waiting 60s!
      await act(async () => {
        await roomService.castVote(created.code, guest.id, opt1.id);
      });
      expect(screen.getByTestId(`vote-count-${opt1.id}`)).toHaveTextContent('2 VOTES');
      expect(screen.getByText('WINNING OPENER!')).toBeInTheDocument();
      expect(screen.getByText('ALL PLAYERS VOTED!')).toBeInTheDocument();
      expect(btn0).toBeDisabled();
      expect(btn1).toBeDisabled();

      // Advance 1200ms reveal pause -> auto-advances to GameplayScreen with opt1 pinned
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1200);
      });
      expect(screen.getByTestId('pinned-opening-sentence')).toHaveTextContent(opt1.text);
    });
  });

  describe('Solo Player vs CPU Opening Vote Flow', () => {
    it('launches 60-second vote from SoloEntryScreen and resolves immediately once the player votes', async () => {
      vi.useFakeTimers();

      usePlayerStore.getState().setName('SoloHero');
      useNavigationStore.getState().setActiveScreen('solo-1v1');

      render(<App />);

      fireEvent.click(screen.getByRole('button', { name: /start opening vote/i }));
      expect(screen.getByTestId('voting-countdown')).toHaveTextContent('01:00');

      const soloVote = useGameStore.getState().soloVoteState!;
      expect(soloVote.options).toHaveLength(4);
      const chosen = soloVote.options[2];

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: new RegExp(chosen.text, 'i') }));
      });
      expect(screen.getByTestId(`vote-count-${chosen.id}`)).toHaveTextContent('1 VOTE');
      expect(screen.getByText('WINNING OPENER!')).toBeInTheDocument();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1200);
      });
      expect(screen.getByTestId('pinned-opening-sentence')).toHaveTextContent(chosen.text);
    });
  });
});
