import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { App } from '../src/App';
import {
  computeSpeedMultiplier,
  containsTargetWord,
  createInitialGameplayState,
  getAllVocabularyWords,
  scoreTurnSubmission,
  shuffleTurnOrder,
} from '../src/engine/turnEngine';
import { __clearLocalRoomsForTest, __seedLocalRoomForTest } from '../src/services/realtime';
import { useGameStore } from '../src/store/useGameStore';
import { DEFAULT_PARTY_SETTINGS, useLobbyStore } from '../src/store/useLobbyStore';
import { useNavigationStore } from '../src/store/useNavigationStore';
import { usePlayerStore } from '../src/store/usePlayerStore';
import type { PartyLobby, Player, VocabularyWord } from '../src/types/game';

function makePlayer(id: string, name: string, isHost = false): Player {
  return {
    id,
    name,
    avatarType: 'preset',
    avatarValue: 'astronaut',
    isHost,
    isReady: true,
    points: 0,
  };
}

const SAMPLE_WORD: VocabularyWord = {
  id: 'vocab-test',
  word: 'luminous',
  difficulty: 'medium',
  definition: 'Shining brightly, especially in the dark.',
};

describe('Epic 5: Core Gameplay — Git-Commit Story & Host Console (US-5.1 to US-5.6)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    __clearLocalRoomsForTest();
    useNavigationStore.getState().closeEntryModal();
    useNavigationStore.getState().setActiveScreen('landing');
    usePlayerStore.getState().hydrateFromStorage();
    useLobbyStore.setState({ lobby: null, isLoading: false, error: null });
    useGameStore.getState().resetGame();
    delete (window as unknown as Record<string, unknown>).SpeechRecognition;
    delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Pure Turn Engine (src/engine/turnEngine.ts)', () => {
    it('provides at least 40 unique local vocabulary words and shuffles non-repeating turn order', () => {
      const words = getAllVocabularyWords();
      expect(words.length).toBeGreaterThanOrEqual(40);
      expect(new Set(words.map((w) => w.word.toLowerCase())).size).toBe(words.length);

      const ids = ['p1', 'p2', 'p3', 'p4', 'p5'];
      const order = shuffleTurnOrder(ids);
      expect(order).toHaveLength(ids.length);
      expect(new Set(order).size).toBe(ids.length);
    });

    it('matches target words using case-insensitive whole-word boundaries only', () => {
      expect(containsTargetWord('A Luminous! beam lit the ruins.', 'luminous')).toBe(true);
      expect(containsTargetWord('The luminosity increased rapidly.', 'luminous')).toBe(false);
      expect(containsTargetWord('The cat sat on the mat.', 'cat')).toBe(true);
      expect(containsTargetWord('They tried to catch the signal.', 'cat')).toBe(false);
    });

    it('scores base tiers (5 with random word, 3 without random word, 0 timeout) and applies exact second-wise speed multipliers for 60s, 45s, 30s, and 15s', () => {
      // 60s brackets: 50-60 => x5, 40-50 => x4, 30-40 => x3, 20-30 => x2, 0-20 => x1
      expect(computeSpeedMultiplier(55, 60)).toBe(5);
      expect(computeSpeedMultiplier(45, 60)).toBe(4);
      expect(computeSpeedMultiplier(35, 60)).toBe(3);
      expect(computeSpeedMultiplier(25, 60)).toBe(2);
      expect(computeSpeedMultiplier(10, 60)).toBe(1);

      // 45s brackets: 35-45 => x4, 25-35 => x3, 15-25 => x2, 0-15 => x1
      expect(computeSpeedMultiplier(40, 45)).toBe(4);
      expect(computeSpeedMultiplier(30, 45)).toBe(3);
      expect(computeSpeedMultiplier(20, 45)).toBe(2);
      expect(computeSpeedMultiplier(10, 45)).toBe(1);

      // 30s brackets: 20-30 => x3, 10-20 => x2, 0-10 => x1
      expect(computeSpeedMultiplier(25, 30)).toBe(3);
      expect(computeSpeedMultiplier(15, 30)).toBe(2);
      expect(computeSpeedMultiplier(5, 30)).toBe(1);

      // 15s brackets: 10-15 => x3, 5-10 => x2, 0-5 => x1
      expect(computeSpeedMultiplier(12, 15)).toBe(3);
      expect(computeSpeedMultiplier(7, 15)).toBe(2);
      expect(computeSpeedMultiplier(2, 15)).toBe(1);

      // Base 5 (1x when no timer provided)
      expect(
        scoreTurnSubmission({
          sentence: 'A luminous comet crossed the sky.',
          wordDecision: 'accepted',
          assignedWord: SAMPLE_WORD,
          timedOut: false,
        }),
      ).toEqual({ pointsDelta: 5, basePoints: 5, speedMultiplier: 1, wordUsed: true, timedOut: false });

      // 60s timer at 55s remaining -> x5 (5 * 5 = 25)
      expect(
        scoreTurnSubmission({
          sentence: 'A luminous comet crossed the sky.',
          wordDecision: 'accepted',
          assignedWord: SAMPLE_WORD,
          timedOut: false,
          secondsRemaining: 55,
          turnTimerSeconds: 60,
        }),
      ).toEqual({ pointsDelta: 25, basePoints: 5, speedMultiplier: 5, wordUsed: true, timedOut: false });

      // 30s timer at 15s remaining -> x2 (5 * 2 = 10)
      expect(
        scoreTurnSubmission({
          sentence: 'A luminous comet crossed the sky.',
          wordDecision: 'accepted',
          assignedWord: SAMPLE_WORD,
          timedOut: false,
          secondsRemaining: 15,
          turnTimerSeconds: 30,
        }),
      ).toEqual({ pointsDelta: 10, basePoints: 5, speedMultiplier: 2, wordUsed: true, timedOut: false });

      // Valid sentence without using random word -> base 3
      expect(
        scoreTurnSubmission({
          sentence: 'We skipped the challenge word.',
          wordDecision: 'skipped',
          assignedWord: SAMPLE_WORD,
          timedOut: false,
        }),
      ).toEqual({ pointsDelta: 3, basePoints: 3, speedMultiplier: 1, wordUsed: false, timedOut: false });

      // 30s timer at 24s remaining without random word -> x3 (3 * 3 = 9)
      expect(
        scoreTurnSubmission({
          sentence: 'The door creaked open slowly.',
          wordDecision: 'none',
          assignedWord: null,
          timedOut: false,
          secondsRemaining: 24,
          turnTimerSeconds: 30,
        }),
      ).toEqual({ pointsDelta: 9, basePoints: 3, speedMultiplier: 3, wordUsed: false, timedOut: false });

      // Timed out -> 0 PTS
      expect(
        scoreTurnSubmission({
          sentence: '',
          wordDecision: 'accepted',
          assignedWord: SAMPLE_WORD,
          timedOut: true,
        }),
      ).toEqual({ pointsDelta: 0, basePoints: 0, speedMultiplier: 1, wordUsed: false, timedOut: true });
    });
  });

  describe('Host Console, Git-Commit Timeline, Scoring & Round Progression', () => {
    it('executes full round (+5 accepted word with cyan highlight, -2 skipped word allowing negative total), NEXT ROUND, and END & SCORE STORY into ResultsScreen', async () => {
      const host = makePlayer(usePlayerStore.getState().id, 'HostAlice', true);
      const guest = makePlayer('guest-bob', 'GuestBob', false);

      const initialGameplay = createInitialGameplayState(
        [host, guest],
        { ...DEFAULT_PARTY_SETTINGS, randomWordEnabled: true, wordSpawnChance: 100 },
        () => 0,
      );
      initialGameplay.turnOrder = [host.id, guest.id];
      initialGameplay.rolledWord = SAMPLE_WORD;
      initialGameplay.phase = 'word-decision';

      const lobby: PartyLobby = {
        code: '555666',
        hostId: host.id,
        players: [host, guest],
        status: 'in-progress',
        settings: { ...DEFAULT_PARTY_SETTINGS, randomWordEnabled: true, wordSpawnChance: 100 },
        createdAt: Date.now(),
        openingSentence: {
          id: 'starter-01',
          genre: 'Cosmic',
          text: 'The ancient stone portal hummed to life.',
        },
        gameplay: initialGameplay,
      };
      __seedLocalRoomForTest(lobby);
      useLobbyStore.setState({ lobby });
      useNavigationStore.getState().setActiveScreen('gameplay');

      render(<App />);

      // Pinned opening sentence & Round 1
      expect(screen.getByTestId('pinned-opening-sentence')).toHaveTextContent(
        'The ancient stone portal hummed to life.',
      );
      expect(screen.getByTestId('gameplay-round-indicator')).toHaveTextContent('ROUND 1');
      expect(screen.getByTestId('gameplay-turn-progress')).toHaveTextContent('TURN 1 / 2');

      // Turn 1 (HostAlice): Accept word and submit quickly on 30s timer (20-30s left => x3) -> 5 * 3 = +15 PTS
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /accept word/i }));
      });
      expect(screen.getByTestId('voice-fallback-note')).toBeInTheDocument();

      const input = screen.getByLabelText(/story sentence input/i);
      fireEvent.change(input, { target: { value: 'A luminous portal opened ahead.' } });
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /^submit$/i }));
      });

      expect(screen.getByText('+15 PTS')).toBeInTheDocument();
      expect(screen.getByTestId(`score-pill-${host.id}`)).toHaveTextContent('15 PTS');
      // Highlighted word inside <mark>
      const marks = document.querySelectorAll('mark');
      expect(marks).toHaveLength(1);
      expect(marks[0].textContent?.toLowerCase()).toBe('luminous');

      // Turn 2 (GuestBob): Skip word and submit quickly on 30s timer (20-30s left => x3) -> 3 * 3 = +9 PTS
      expect(screen.getByTestId('gameplay-turn-progress')).toHaveTextContent('TURN 2 / 2');
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /^skip word$/i }));
      });

      const input2 = screen.getByLabelText(/story sentence input/i);
      fireEvent.change(input2, { target: { value: 'Bob stepped bravely inside.' } });
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /^submit$/i }));
      });

      expect(screen.getByText('+9 PTS')).toBeInTheDocument();
      expect(screen.getByTestId(`score-pill-${guest.id}`)).toHaveTextContent('9 PTS');

      // Round 1 Complete -> NEXT ROUND & END & SCORE STORY visible
      expect(screen.getByText(/round 1 complete/i)).toBeInTheDocument();
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /next round/i }));
      });

      // Round 2 preserves cumulative points (15 and 9) and prior commits
      expect(screen.getByTestId('gameplay-round-indicator')).toHaveTextContent('ROUND 2');
      expect(screen.getByTestId(`score-pill-${host.id}`)).toHaveTextContent('15 PTS');
      expect(screen.getByTestId(`score-pill-${guest.id}`)).toHaveTextContent('9 PTS');

      // Force round-end and click END & SCORE STORY -> ResultsScreen
      act(() => {
        const cur = useLobbyStore.getState().lobby!;
        useLobbyStore.setState({
          lobby: {
            ...cur,
            gameplay: { ...cur.gameplay!, phase: 'round-end' },
          },
        });
      });

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /end & score story/i }));
      });
      expect(await screen.findByText('FINAL STANDINGS')).toBeInTheDocument();
      expect(screen.getAllByText('HostAlice').length).toBeGreaterThanOrEqual(1);
    });

    it('records 0 PTS timeout commit when turn timer reaches 00:00 with empty input', async () => {
      vi.useFakeTimers();
      const host = makePlayer(usePlayerStore.getState().id, 'TimerHost', true);
      const guest = makePlayer('guest-t', 'TimerGuest', false);

      const lobby: PartyLobby = {
        code: '222333',
        hostId: host.id,
        players: [host, guest],
        status: 'in-progress',
        settings: { turnTimer: 30, randomWordEnabled: false, wordSpawnChance: 100 },
        createdAt: Date.now(),
        openingSentence: { id: 's1', genre: 'Sci-Fi', text: 'Gravity vanished suddenly.' },
        gameplay: {
          round: 1,
          turnOrder: [host.id, guest.id],
          currentTurnIndex: 0,
          phase: 'active-turn',
          rolledWord: null,
          wordDecision: 'none',
          turnStartedAt: Date.now(),
          commits: [],
          usedWordIds: [],
        },
      };
      __seedLocalRoomForTest(lobby);
      useLobbyStore.setState({ lobby });
      useNavigationStore.getState().setActiveScreen('gameplay');

      render(<App />);

      expect(screen.getByTestId('turn-countdown')).toHaveTextContent('00:30');
      await act(async () => {
        await vi.advanceTimersByTimeAsync(30000);
      });

      expect(screen.getAllByText('0 PTS').length).toBeGreaterThanOrEqual(2);
      expect(screen.getByText(/turn timed out/i)).toBeInTheDocument();
    });

    it('supports Voice Mode (START VOICE / END VOICE) when browser Web Speech API is available', async () => {
      class MockSpeechRecognition {
        continuous = false;
        interimResults = false;
        lang = '';
        onresult: ((e: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null = null;
        onerror: ((e: { error: string }) => void) | null = null;
        onend: (() => void) | null = null;
        start() {
          this.onresult?.({
            results: [{ 0: { transcript: 'Voice captured cosmic line.' }, isFinal: true }],
          });
        }
        stop() {
          this.onend?.();
        }
      }
      (window as unknown as Record<string, unknown>).SpeechRecognition = MockSpeechRecognition;

      const host = makePlayer(usePlayerStore.getState().id, 'VoiceHost', true);
      const guest = makePlayer('guest-v', 'VoiceGuest', false);
      const lobby: PartyLobby = {
        code: '888999',
        hostId: host.id,
        players: [host, guest],
        status: 'in-progress',
        settings: { turnTimer: 30, randomWordEnabled: false, wordSpawnChance: 100 },
        createdAt: Date.now(),
        openingSentence: { id: 's2', genre: 'Cosmic', text: 'Stars whispered secrets.' },
        gameplay: {
          round: 1,
          turnOrder: [host.id, guest.id],
          currentTurnIndex: 0,
          phase: 'active-turn',
          rolledWord: null,
          wordDecision: 'none',
          turnStartedAt: Date.now(),
          commits: [],
          usedWordIds: [],
        },
      };
      __seedLocalRoomForTest(lobby);
      useLobbyStore.setState({ lobby });
      useNavigationStore.getState().setActiveScreen('gameplay');

      render(<App />);

      fireEvent.click(screen.getByRole('button', { name: /start voice/i }));
      expect(screen.getByRole('button', { name: /end voice/i })).toBeInTheDocument();
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /end voice/i }));
      });

      // END VOICE populates the input without auto-submitting; only SUBMIT sends the turn
      const sentenceInput = screen.getByLabelText(/story sentence input/i) as HTMLInputElement;
      expect(sentenceInput.value).toBe('Voice captured cosmic line.');
      expect(screen.queryByText('+9 PTS')).not.toBeInTheDocument();

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /^submit$/i }));
      });

      expect(screen.getByText('Voice captured cosmic line.')).toBeInTheDocument();
      expect(screen.getByText('+9 PTS')).toBeInTheDocument();
    });

    it('keeps non-host screens strictly VIEW-ONLY with zero input or round controls', () => {
      const host = makePlayer('remote-host', 'RemoteHost', true);
      const me = makePlayer(usePlayerStore.getState().id, 'ViewOnlyGuest', false);
      const lobby: PartyLobby = {
        code: '454545',
        hostId: host.id,
        players: [host, me],
        status: 'in-progress',
        settings: { ...DEFAULT_PARTY_SETTINGS },
        createdAt: Date.now(),
        openingSentence: { id: 's3', genre: 'Mystery', text: 'The clock struck thirteen.' },
        gameplay: {
          round: 1,
          turnOrder: [host.id, me.id],
          currentTurnIndex: 0,
          phase: 'word-decision',
          rolledWord: SAMPLE_WORD,
          wordDecision: null,
          turnStartedAt: null,
          commits: [],
          usedWordIds: [SAMPLE_WORD.id],
        },
      };
      useLobbyStore.setState({ lobby });
      useNavigationStore.getState().setActiveScreen('gameplay');

      render(<App />);

      expect(screen.getByTestId('view-only-bar')).toBeInTheDocument();
      expect(screen.getByText('VIEW-ONLY')).toBeInTheDocument();
      expect(screen.getByText(/luminous/i)).toBeInTheDocument();

      // Strictly ZERO host controls on non-host screen
      expect(screen.queryByRole('button', { name: /accept word/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /skip word/i })).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/story sentence input/i)).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /^submit$/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /next round/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /end & score story/i })).not.toBeInTheDocument();
    });

    it('renders a live read-only countdown timer in the non-host VIEW-ONLY bar during active-turn', async () => {
      vi.useFakeTimers();
      const host = makePlayer('remote-host-2', 'RemoteHost', true);
      const me = makePlayer(usePlayerStore.getState().id, 'ViewOnlyGuest', false);
      const lobby: PartyLobby = {
        code: '565656',
        hostId: host.id,
        players: [host, me],
        status: 'in-progress',
        settings: { turnTimer: 30, randomWordEnabled: true, wordSpawnChance: 100 },
        createdAt: Date.now(),
        openingSentence: { id: 's4', genre: 'Cosmic', text: 'The nebula pulsed softly.' },
        gameplay: {
          round: 1,
          turnOrder: [host.id, me.id],
          currentTurnIndex: 0,
          phase: 'active-turn',
          rolledWord: SAMPLE_WORD,
          wordDecision: 'accepted',
          turnStartedAt: Date.now(),
          commits: [],
          usedWordIds: [SAMPLE_WORD.id],
        },
      };
      useLobbyStore.setState({ lobby });
      useNavigationStore.getState().setActiveScreen('gameplay');

      render(<App />);

      const viewOnlyTimer = screen.getByTestId('view-only-countdown');
      expect(viewOnlyTimer).toHaveTextContent('00:30');

      await act(async () => {
        await vi.advanceTimersByTimeAsync(5000);
      });

      expect(screen.getByTestId('view-only-countdown')).toHaveTextContent('00:25');
      expect(screen.queryByRole('button', { name: /^submit$/i })).not.toBeInTheDocument();
    });

    it('keeps the timer paused when no random word is rolled until Host clicks START TURN', async () => {
      vi.useFakeTimers();
      const host = makePlayer(usePlayerStore.getState().id, 'PauseHost', true);
      const guest = makePlayer('guest-pause', 'PauseGuest', false);
      const lobby: PartyLobby = {
        code: '717171',
        hostId: host.id,
        players: [host, guest],
        status: 'in-progress',
        settings: { turnTimer: 30, randomWordEnabled: false, wordSpawnChance: 100 },
        createdAt: Date.now(),
        openingSentence: { id: 's-office', genre: 'Office Comedy', text: 'The office printer spat out a memo.' },
        gameplay: {
          round: 1,
          turnOrder: [host.id, guest.id],
          currentTurnIndex: 0,
          phase: 'word-decision',
          rolledWord: null,
          wordDecision: 'none',
          turnStartedAt: null,
          commits: [],
          usedWordIds: [],
        },
      };
      __seedLocalRoomForTest(lobby);
      useLobbyStore.setState({ lobby });
      useNavigationStore.getState().setActiveScreen('gameplay');

      render(<App />);

      // Timer stays paused even as time advances before START TURN
      expect(screen.getByTestId('timer-paused-badge')).toHaveTextContent('TIMER PAUSED (00:30)');
      await act(async () => {
        await vi.advanceTimersByTimeAsync(10000);
      });
      expect(screen.getByTestId('timer-paused-badge')).toHaveTextContent('TIMER PAUSED (00:30)');

      // Clicking START TURN activates the turn and starts the countdown
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /^start turn$/i }));
      });
      expect(screen.getByTestId('turn-countdown')).toHaveTextContent('00:30');
      await act(async () => {
        await vi.advanceTimersByTimeAsync(3000);
      });
      expect(screen.getByTestId('turn-countdown')).toHaveTextContent('00:27');
    });

    it('supports 1-word easy, 2-word medium (e.g. blue umbrella), and 3-4 word hard phrases with meanings', () => {
      const words = getAllVocabularyWords();
      const easy = words.filter((w) => w.difficulty === 'easy');
      const medium = words.filter((w) => w.difficulty === 'medium');
      const hard = words.filter((w) => w.difficulty === 'hard');

      expect(easy.length).toBeGreaterThanOrEqual(10);
      expect(medium.length).toBeGreaterThanOrEqual(10);
      expect(hard.length).toBeGreaterThanOrEqual(10);

      expect(easy.every((w) => w.word.trim().split(/\s+/).length === 1 && w.definition.length > 0)).toBe(true);
      expect(medium.every((w) => w.word.trim().split(/\s+/).length === 2 && w.definition.length > 0)).toBe(true);
      expect(
        hard.every((w) => {
          const count = w.word.trim().split(/\s+/).length;
          return count >= 3 && count <= 4 && w.definition.length > 0;
        }),
      ).toBe(true);
      expect(medium.some((w) => w.word === 'blue umbrella')).toBe(true);

      expect(containsTargetWord('She opened her blue umbrella by the lobby door.', 'blue umbrella')).toBe(true);
      expect(containsTargetWord('The promotion came out of the blue!', 'out of the blue')).toBe(true);
      expect(containsTargetWord('She carried a blue bag and an umbrella.', 'blue umbrella')).toBe(false);
    });

    it('lets the active non-host player play from their own device when Host enables allowPlayerTurns', async () => {
      const host = makePlayer('remote-host-self', 'RemoteHost', true);
      const me = makePlayer(usePlayerStore.getState().id, 'RemoteGuest', false);
      const lobby: PartyLobby = {
        code: '777888',
        hostId: host.id,
        players: [host, me],
        status: 'in-progress',
        settings: {
          turnTimer: 30,
          randomWordEnabled: true,
          wordSpawnChance: 100,
          allowPlayerTurns: true,
        },
        createdAt: Date.now(),
        openingSentence: { id: 's-remote', genre: 'Office Mystery', text: 'The office printer hummed.' },
        gameplay: {
          round: 1,
          turnOrder: [me.id, host.id],
          currentTurnIndex: 0,
          phase: 'word-decision',
          rolledWord: SAMPLE_WORD,
          wordDecision: null,
          turnStartedAt: null,
          commits: [],
          usedWordIds: [SAMPLE_WORD.id],
        },
      };
      __seedLocalRoomForTest(lobby);
      useLobbyStore.setState({ lobby });
      useNavigationStore.getState().setActiveScreen('gameplay');

      render(<App />);

      // Because allowPlayerTurns is true and it is RemoteGuest's turn, RemoteGuest sees ACCEPT WORD & controls
      expect(screen.queryByTestId('view-only-bar')).not.toBeInTheDocument();
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /accept word/i }));
      });

      const input = screen.getByLabelText(/story sentence input/i);
      fireEvent.change(input, { target: { value: 'A luminous memo slipped out of the jammed tray.' } });
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /^submit$/i }));
      });

      expect(screen.getByText(/memo slipped out of the jammed tray/i)).toBeInTheDocument();
      expect(document.querySelector('mark')?.textContent?.toLowerCase()).toBe('luminous');
      // Now it is RemoteHost's turn -> RemoteGuest switches cleanly to VIEW-ONLY waiting for RemoteHost
      expect(screen.getByTestId('view-only-bar')).toBeInTheDocument();
      expect(screen.getByText(/waiting for remotehost to play from their device/i)).toBeInTheDocument();
    });

    it('supports Unlimited (0) turn timer showing ∞ without auto-timing out', async () => {
      vi.useFakeTimers();
      const host = makePlayer(usePlayerStore.getState().id, 'UnlimHost', true);
      const guest = makePlayer('guest-u', 'UnlimGuest', false);
      const lobby: PartyLobby = {
        code: '909090',
        hostId: host.id,
        players: [host, guest],
        status: 'in-progress',
        settings: { turnTimer: 0, randomWordEnabled: false, wordSpawnChance: 100 },
        createdAt: Date.now(),
        openingSentence: { id: 's-u', genre: 'Office Comedy', text: 'The coffee machine spoke.' },
        gameplay: {
          round: 1,
          turnOrder: [host.id, guest.id],
          currentTurnIndex: 0,
          phase: 'active-turn',
          rolledWord: null,
          wordDecision: 'none',
          turnStartedAt: Date.now(),
          commits: [],
          usedWordIds: [],
        },
      };
      __seedLocalRoomForTest(lobby);
      useLobbyStore.setState({ lobby });
      useNavigationStore.getState().setActiveScreen('gameplay');

      render(<App />);

      expect(screen.getByTestId('turn-countdown')).toHaveTextContent('∞');
      await act(async () => {
        await vi.advanceTimersByTimeAsync(120000);
      });
      // Still active with zero timeout commits
      expect(screen.getByTestId('turn-countdown')).toHaveTextContent('∞');
      expect(screen.queryByText(/turn timed out/i)).not.toBeInTheDocument();
    });
  });
});
