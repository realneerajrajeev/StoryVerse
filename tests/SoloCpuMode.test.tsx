import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CPU_PLAYER_ID,
  createCpuOpponent,
  detectStoryTheme,
  generateCpuResponse,
} from '../src/engine/cpuEngine';
import { containsTargetWord } from '../src/engine/turnEngine';
import { GameplayScreen } from '../src/pages/GameplayScreen';
import { ResultsScreen } from '../src/pages/ResultsScreen';
import { SoloEntryScreen } from '../src/pages/SoloEntryScreen';
import { useGameStore } from '../src/store/useGameStore';
import { useLobbyStore } from '../src/store/useLobbyStore';
import { useNavigationStore } from '../src/store/useNavigationStore';
import { usePlayerStore } from '../src/store/usePlayerStore';
import type { VocabularyWord } from '../src/types/game';

const SAMPLE_WORD: VocabularyWord = {
  id: 'w-test-ephemeral',
  word: 'ephemeral',
  difficulty: 'hard',
  definition: 'Lasting for a very short time.',
};

describe('Epic 6: 1v1 vs CPU Mode (cpuEngine unit tests)', () => {
  it('creates StoryBot CPU with the robot avatar and zero initial points', () => {
    const cpu = createCpuOpponent();
    expect(cpu.id).toBe(CPU_PLAYER_ID);
    expect(cpu.name).toBe('StoryBot CPU');
    expect(cpu.avatarType).toBe('preset');
    expect(cpu.avatarValue).toBe('robot');
    expect(cpu.isHost).toBe(false);
    expect(cpu.points).toBe(0);
  });

  it('detects all 6 story themes accurately and falls back to cosmic', () => {
    expect(detectStoryTheme('The astronaut watched a bright comet orbit the planet.')).toBe('cosmic');
    expect(detectStoryTheme('A secret clue was hidden behind the midnight library clock.')).toBe('mystery');
    expect(detectStoryTheme('The ancient wizard opened a glowing crystal portal for the dragon.')).toBe('magic');
    expect(detectStoryTheme('The friendly robot repaired the laser circuit on the computer.')).toBe('tech');
    expect(detectStoryTheme('A silly penguin slipped on a banana near the disco llama.')).toBe('comedy');
    expect(detectStoryTheme('The explorer checked the treasure map before crossing the canyon bridge.')).toBe('adventure');
    expect(detectStoryTheme('')).toBe('cosmic');
    expect(detectStoryTheme('Nothing specific happened here.')).toBe('cosmic');
  });

  it('weaves an assigned vocabulary word (~80% branch) passing whole-word regex', () => {
    const result = generateCpuResponse({
      previousSentence: 'The astronaut spotted a shimmering nebula ahead.',
      openingSentence: 'At midnight, the station doors opened.',
      assignedWord: SAMPLE_WORD,
      usedTemplateIds: [],
      rng: () => 0.1,
    });

    expect(result.theme).toBe('cosmic');
    expect(result.wordDecision).toBe('accepted');
    expect(result.usedWord).toBe(true);
    expect(containsTargetWord(result.sentence, SAMPLE_WORD.word)).toBe(true);
  });

  it('skips an assigned vocabulary word on the ~20% branch', () => {
    const result = generateCpuResponse({
      previousSentence: 'The wizard raised a glowing wand.',
      openingSentence: 'Inside the castle, shadows moved.',
      assignedWord: SAMPLE_WORD,
      usedTemplateIds: [],
      rng: () => 0.9,
    });

    expect(result.theme).toBe('magic');
    expect(result.wordDecision).toBe('skipped');
    expect(result.usedWord).toBe(false);
  });

  it('falls back to openingSentence when previousSentence is empty and avoids repeating templates', () => {
    const first = generateCpuResponse({
      previousSentence: '',
      openingSentence: 'A rusty robot activated inside the abandoned computer lab.',
      assignedWord: null,
      usedTemplateIds: [],
      rng: () => 0.0,
    });
    expect(first.theme).toBe('tech');
    expect(first.wordDecision).toBe('none');

    const second = generateCpuResponse({
      previousSentence: '',
      openingSentence: 'A rusty robot activated inside the abandoned computer lab.',
      assignedWord: null,
      usedTemplateIds: [first.templateId],
      rng: () => 0.0,
    });
    expect(second.theme).toBe('tech');
    expect(second.templateId).not.toBe(first.templateId);
  });
});

describe('Epic 6: 1v1 vs CPU Mode (end-to-end integration)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useLobbyStore.setState({ lobby: null, error: null, isLoading: false });
    useGameStore.getState().resetGame();
    useGameStore.getState().updateSoloSettings({
      turnTimer: 30,
      randomWordEnabled: false,
      wordSpawnChance: 50,
    });
    usePlayerStore.setState({
      id: 'human-1',
      name: 'Nova',
      avatarType: 'preset',
      presetAvatarId: 'astronaut',
      uploadedAvatarDataUrl: null,
    });
    useNavigationStore.getState().setActiveScreen('solo-1v1');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('allows adjusting solo practice settings on SoloEntryScreen before starting the vote', () => {
    render(<SoloEntryScreen />);

    expect(screen.getByText('STORYBOT CPU')).toBeInTheDocument();
    expect(screen.getByText('PARTY SETTINGS')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '45s' }));
    expect(useGameStore.getState().soloSettings.turnTimer).toBe(45);

    fireEvent.click(screen.getByRole('button', { name: 'START OPENING VOTE' }));
    expect(useNavigationStore.getState().activeScreen).toBe('voting');
    expect(useGameStore.getState().soloPlayers.map((p) => p.id)).toEqual([
      'human-1',
      CPU_PLAYER_ID,
    ]);
  });

  it('runs human Turn 1 -> StoryBot CPU thinking & auto-commit Turn 2 -> NEXT ROUND -> ResultsScreen', async () => {
    const human = usePlayerStore.getState().toPlayer(true);
    useGameStore.getState().startSoloVote(human);
    useGameStore.getState().resolveSoloVote();
    useNavigationStore.getState().setActiveScreen('gameplay');

    render(<GameplayScreen />);

    // Turn 1 is always human
    expect(screen.getByTestId('gameplay-round-indicator')).toHaveTextContent('ROUND 1');
    expect(screen.getByTestId('gameplay-turn-progress')).toHaveTextContent('TURN 1 / 2');
    expect(screen.getByTestId('score-pill-human-1')).toHaveTextContent('Nova');
    expect(screen.getByTestId(`score-pill-${CPU_PLAYER_ID}`)).toHaveTextContent('StoryBot CPU');

    // Timer stays paused until Host presses START TURN when no random word is given
    expect(screen.getByTestId('timer-paused-badge')).toHaveTextContent('TIMER PAUSED (00:30)');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^START TURN$/i }));
    });

    // Submit human Turn 1
    const input = screen.getByLabelText('Story sentence input');
    fireEvent.change(input, {
      target: { value: 'The astronaut spotted a glowing comet drifting past the station.' },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^SUBMIT$/i }));
    });

    // Turn 2: StoryBot CPU thinking banner is visible and HostConsole is hidden
    expect(screen.getByTestId('cpu-thinking-bar')).toHaveTextContent(
      'STORYBOT CPU IS THINKING...',
    );
    expect(screen.queryByTestId('host-console')).not.toBeInTheDocument();

    // Advance 1s for automatic CPU response
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });

    // Both commits are on the timeline, scores updated (human fast 3*3=9 PTS, CPU 3 PTS), and Round 1 is complete
    expect(screen.queryByTestId('cpu-thinking-bar')).not.toBeInTheDocument();
    expect(screen.getByTestId('score-pill-human-1')).toHaveTextContent('9 PTS');
    expect(screen.getByTestId(`score-pill-${CPU_PLAYER_ID}`)).toHaveTextContent('3 PTS');
    expect(screen.getByText(/ROUND 1 COMPLETE!/i)).toBeInTheDocument();

    // NEXT ROUND preserves cumulative scores and keeps Human on Turn 1
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /NEXT ROUND/i }));
    });
    expect(screen.getByTestId('gameplay-round-indicator')).toHaveTextContent('ROUND 2');
    expect(screen.getByTestId('gameplay-turn-progress')).toHaveTextContent('TURN 1 / 2');
    expect(screen.getByTestId('score-pill-human-1')).toHaveTextContent('9 PTS');

    // Complete Round 2 human + CPU turns, then END & SCORE STORY
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^START TURN$/i }));
    });
    fireEvent.change(screen.getByLabelText('Story sentence input'), {
      target: { value: 'The wizard opened a crystal portal right inside the cockpit.' },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^SUBMIT$/i }));
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(screen.getByText(/ROUND 2 COMPLETE!/i)).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /END & SCORE STORY/i }));
    });
    expect(useNavigationStore.getState().activeScreen).toBe('results');

    // Render ResultsScreen and confirm both players and 4 commits appear
    render(<ResultsScreen />);
    expect(screen.getByText('FINAL STANDINGS')).toBeInTheDocument();
    expect(screen.getByText('FULL STORY TRANSCRIPT')).toBeInTheDocument();
    expect(screen.getAllByText('StoryBot CPU').length).toBeGreaterThanOrEqual(1);
    expect(useGameStore.getState().soloGameplay?.commits).toHaveLength(4);
  });

  it('cancels the pending CPU thinking timer cleanly on unmount without stray commits', async () => {
    const human = usePlayerStore.getState().toPlayer(true);
    useGameStore.getState().startSoloVote(human);
    useGameStore.getState().resolveSoloVote();
    useNavigationStore.getState().setActiveScreen('gameplay');

    const { unmount } = render(<GameplayScreen />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^START TURN$/i }));
    });
    fireEvent.change(screen.getByLabelText('Story sentence input'), {
      target: { value: 'A sudden mystery shadow crossed the library floor.' },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^SUBMIT$/i }));
    });

    expect(screen.getByTestId('cpu-thinking-bar')).toBeInTheDocument();
    expect(useGameStore.getState().soloGameplay?.commits).toHaveLength(1);

    unmount();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });

    // Zero stray commits added after unmount
    expect(useGameStore.getState().soloGameplay?.commits).toHaveLength(1);
  });
});
