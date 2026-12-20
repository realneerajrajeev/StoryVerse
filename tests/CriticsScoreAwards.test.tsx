import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  evaluateStory,
  formatFullStoryForCopy,
  scoreSentence,
  scoreToHalfStars,
} from '../src/engine/criticEngine';
import { ResultsScreen } from '../src/pages/ResultsScreen';
import { useGameStore } from '../src/store/useGameStore';
import { DEFAULT_PARTY_SETTINGS, useLobbyStore } from '../src/store/useLobbyStore';
import { useNavigationStore } from '../src/store/useNavigationStore';
import { usePlayerStore } from '../src/store/usePlayerStore';
import type { Player, StarterSentence, StoryCommit, VocabularyWord } from '../src/types/game';

const OPENER: StarterSentence = {
  id: 'starter-1',
  text: 'At midnight, the orbital library unlocked a forgotten constellation door.',
  genre: 'cosmic',
};

const SAMPLE_WORD: VocabularyWord = {
  id: 'w-luminous',
  word: 'luminous',
  difficulty: 'medium',
  definition: 'Emitting or reflecting steady bright light.',
};

const PLAYER_A: Player = {
  id: 'p1',
  name: 'Nova',
  avatarType: 'preset',
  avatarValue: 'astronaut',
  isHost: true,
  isReady: true,
  points: 8,
};

const PLAYER_B: Player = {
  id: 'p2',
  name: 'Orion',
  avatarType: 'preset',
  avatarValue: 'wizard',
  isHost: false,
  isReady: true,
  points: 5,
};

function makeCommit(overrides: Partial<StoryCommit>): StoryCommit {
  return {
    id: 'c1',
    round: 1,
    turnNumber: 1,
    playerId: 'p1',
    playerName: 'Nova',
    avatarType: 'preset',
    avatarValue: 'astronaut',
    sentence: 'A luminous comet illuminated the secret hallway, sparking an unforgettable adventure!',
    assignedWord: SAMPLE_WORD,
    wordDecision: 'accepted',
    wordUsed: true,
    pointsDelta: 5,
    timedOut: false,
    createdAt: 1000,
    ...overrides,
  };
}

describe('Epic 7: Critics Score, Best Line & Winner Awards (criticEngine unit tests)', () => {
  it('maps Critics Score to half-star precision (0.5 increments)', () => {
    expect(scoreToHalfStars(7.4)).toBe(3.5);
    expect(scoreToHalfStars(8.0)).toBe(4.0);
    expect(scoreToHalfStars(9.6)).toBe(5.0);
    expect(scoreToHalfStars(2.0)).toBe(1.0);
    expect(scoreToHalfStars(1.0)).toBe(0.5);
  });

  it('evaluates a rich story deterministically and selects the highest-scoring Best Story Line', () => {
    const plainCommit = makeCommit({
      id: 'c1',
      playerId: 'p1',
      playerName: 'Nova',
      sentence: 'They walked in',
      assignedWord: SAMPLE_WORD,
      wordDecision: 'skipped',
      wordUsed: false,
      pointsDelta: -2,
    });
    const richCommit = makeCommit({
      id: 'c2',
      playerId: 'p2',
      playerName: 'Orion',
      sentence: 'A luminous constellation shimmered across the marble observatory, awakening ancient starlight!',
      assignedWord: SAMPLE_WORD,
      wordDecision: 'accepted',
      wordUsed: true,
      pointsDelta: 5,
    });

    expect(scoreSentence(richCommit)).toBeGreaterThan(scoreSentence(plainCommit));

    const first = evaluateStory({
      openingSentence: OPENER,
      commits: [plainCommit, richCommit],
      players: [PLAYER_A, PLAYER_B],
    });
    const second = evaluateStory({
      openingSentence: OPENER,
      commits: [plainCommit, richCommit],
      players: [PLAYER_A, PLAYER_B],
    });

    expect(first).toEqual(second);
    expect(first.criticsScore).toBeGreaterThanOrEqual(1.0);
    expect(first.criticsScore).toBeLessThanOrEqual(10.0);
    expect(first.bestLine?.commit.id).toBe('c2');
    expect(first.winner?.id).toBe('p1');
    expect(first.wasTieBreaker).toBe(false);
    expect(first.tieBreakerReason).toBeNull();
  });

  it('breaks first-place point ties by awarding victory to the tied player with the Best Story Line', () => {
    const tiedA: Player = { ...PLAYER_A, points: 5 };
    const tiedB: Player = { ...PLAYER_B, points: 5 };

    const commits: StoryCommit[] = [
      makeCommit({
        id: 'c1',
        playerId: 'p1',
        playerName: 'Nova',
        sentence: 'It was dark',
        assignedWord: null,
        wordDecision: 'none',
        wordUsed: false,
        pointsDelta: 3,
      }),
      makeCommit({
        id: 'c2',
        playerId: 'p2',
        playerName: 'Orion',
        sentence: 'Suddenly, a luminous phoenix soared through the observatory and sang a cosmic melody!',
        assignedWord: SAMPLE_WORD,
        wordDecision: 'accepted',
        wordUsed: true,
        pointsDelta: 5,
      }),
    ];

    const report = evaluateStory({
      openingSentence: OPENER,
      commits,
      players: [tiedA, tiedB],
    });

    expect(report.wasTieBreaker).toBe(true);
    expect(report.winner?.id).toBe('p2');
    expect(report.rankedPlayers[0].id).toBe('p2');
    expect(report.tieBreakerReason).toMatch(/Story Grammar & Critics score \(\d+\.\d{2} vs \d+\.\d{2}\)/i);
  });

  it('awards Best Story Line for grammatical accuracy and story flow even when written by a lower-scoring player', () => {
    const highPointsOffTopic = makeCommit({
      id: 'c-high',
      playerId: 'p1',
      playerName: 'Nova',
      sentence: 'bananas luminous pizza PIZZA the the',
      assignedWord: SAMPLE_WORD,
      wordDecision: 'accepted',
      wordUsed: true,
      pointsDelta: 5,
    });
    const lowerPointsCohesive = makeCommit({
      id: 'c-flow',
      playerId: 'p2',
      playerName: 'Orion',
      sentence: 'Suddenly, Orion stepped through the forgotten constellation door inside the orbital library and listened closely.',
      assignedWord: null,
      wordDecision: 'none',
      wordUsed: false,
      pointsDelta: 3,
    });

    const report = evaluateStory({
      openingSentence: OPENER,
      commits: [highPointsOffTopic, lowerPointsCohesive],
      players: [
        { ...PLAYER_A, points: 10 },
        { ...PLAYER_B, points: 3 },
      ],
    });

    // Player A still wins on total points, while Player B earns Best Story Line for grammar & story flow
    expect(report.winner?.id).toBe('p1');
    expect(report.bestLine?.commit.id).toBe('c-flow');
  });

  it('handles zero-line / all-timed-out matches gracefully without crashing', () => {
    const tiedA: Player = { ...PLAYER_A, points: 0 };
    const tiedB: Player = { ...PLAYER_B, points: 0 };
    const timedOutCommit = makeCommit({
      sentence: '',
      timedOut: true,
      wordUsed: false,
      pointsDelta: 0,
    });

    const report = evaluateStory({
      openingSentence: OPENER,
      commits: [timedOutCommit],
      players: [tiedA, tiedB],
    });

    expect(report.criticsScore).toBe(2.0);
    expect(report.starRating).toBe(1.0);
    expect(report.bestLine).toBeNull();
    expect(report.winner?.id).toBe('p1');
    expect(report.wasTieBreaker).toBe(true);

    const formatted = formatFullStoryForCopy(OPENER, [timedOutCommit], report);
    expect(formatted).toContain(OPENER.text);
    expect(formatted).toContain('2.0 / 10');
  });
});

describe('Epic 7: Critics Score, Best Line & Winner Awards (ResultsScreen integration)', () => {
  beforeEach(() => {
    useLobbyStore.setState({ lobby: null, error: null, isLoading: false });
    useGameStore.getState().resetGame();
    usePlayerStore.setState({
      id: 'p1',
      name: 'Nova',
      avatarType: 'preset',
      presetAvatarId: 'astronaut',
      uploadedAvatarDataUrl: null,
    });
    useNavigationStore.getState().setActiveScreen('results');
  });

  it('renders Critics Score, 5-star rating, Winner Crown tie-breaker, Best Story Line, and handles COPY FULL STORY + PLAY AGAIN (solo)', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    const tiedHuman: Player = { ...PLAYER_A, points: 5 };
    const tiedCpu: Player = {
      id: 'cpu-storybot',
      name: 'StoryBot CPU',
      avatarType: 'preset',
      avatarValue: 'robot',
      isHost: false,
      isReady: true,
      points: 5,
    };

    const commits: StoryCommit[] = [
      makeCommit({
        id: 'c1',
        playerId: 'p1',
        playerName: 'Nova',
        sentence: 'A luminous comet illuminated the secret observatory and revealed an ancient star map!',
        assignedWord: SAMPLE_WORD,
        wordDecision: 'accepted',
        wordUsed: true,
        pointsDelta: 5,
      }),
      makeCommit({
        id: 'c2',
        playerId: 'cpu-storybot',
        playerName: 'StoryBot CPU',
        avatarValue: 'robot',
        sentence: 'They looked inside.',
        assignedWord: null,
        wordDecision: 'none',
        wordUsed: false,
        pointsDelta: 3,
      }),
    ];

    useGameStore.setState({
      mode: '1v1-cpu',
      openingSentence: OPENER,
      soloPlayers: [tiedHuman, tiedCpu],
      soloGameplay: {
        round: 1,
        turnOrder: ['p1', 'cpu-storybot'],
        currentTurnIndex: 1,
        phase: 'finished',
        rolledWord: null,
        wordDecision: null,
        turnStartedAt: null,
        commits,
        usedWordIds: [SAMPLE_WORD.id],
      },
    });

    render(<ResultsScreen />);

    expect(screen.getByTestId('celebration-stars')).toBeInTheDocument();
    expect(screen.getByTestId('critics-score-value')).toHaveTextContent('/ 10');
    expect(screen.getByTestId('pixel-star-rating')).toBeInTheDocument();
    expect(screen.getByTestId('critic-quote')).toBeInTheDocument();
    expect(screen.getByTestId('winner-crown-card')).toHaveTextContent('Nova');
    expect(screen.getByTestId('tie-breaker-note')).toHaveTextContent(
      /Story Grammar & Critics score \(\d+\.\d{2} vs \d+\.\d{2}\)/i,
    );
    expect(screen.getByTestId('best-line-card')).toHaveTextContent(
      'A luminous comet illuminated the secret observatory',
    );

    // COPY FULL STORY
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /COPY FULL STORY/i }));
    });
    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock.mock.calls[0][0]).toContain(OPENER.text);
    expect(screen.getByRole('button', { name: /COPIED!/i })).toBeInTheDocument();

    // PLAY AGAIN in solo mode returns to solo-1v1 and clears soloGameplay
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /PLAY AGAIN/i }));
    });
    expect(useNavigationStore.getState().activeScreen).toBe('solo-1v1');
    expect(useGameStore.getState().soloGameplay).toBeNull();
    expect(usePlayerStore.getState().name).toBe('Nova');
  });

  it('handles clipboard rejection gracefully and returns Group Party players to landing on PLAY AGAIN', async () => {
    const failingWrite = vi.fn().mockRejectedValue(new Error('Permission denied'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: failingWrite },
      configurable: true,
    });

    useLobbyStore.setState({
      lobby: {
        code: '123456',
        hostId: 'p1',
        players: [PLAYER_A, PLAYER_B],
        status: 'in-progress',
        settings: { ...DEFAULT_PARTY_SETTINGS },
        createdAt: Date.now(),
        openingSentence: OPENER,
        gameplay: {
          round: 1,
          turnOrder: ['p1', 'p2'],
          currentTurnIndex: 1,
          phase: 'finished',
          rolledWord: null,
          wordDecision: null,
          turnStartedAt: null,
          commits: [makeCommit({})],
          usedWordIds: [SAMPLE_WORD.id],
        },
      },
    });

    render(<ResultsScreen />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /COPY FULL STORY/i }));
    });
    expect(screen.getByTestId('copy-error-note')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /PLAY AGAIN/i }));
    });
    expect(useNavigationStore.getState().activeScreen).toBe('landing');
    expect(useLobbyStore.getState().lobby).toBeNull();
  });
});
