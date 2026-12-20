import type {
  GameplayState,
  PartySettings,
  Player,
  VocabularyWord,
  WordDecision,
} from '../types/game';
import vocabularyData from './vocabulary.json';

const ALL_WORDS: VocabularyWord[] = vocabularyData as VocabularyWord[];

export function getAllVocabularyWords(): VocabularyWord[] {
  return [...ALL_WORDS];
}

export function shuffleTurnOrder(
  playerIds: string[],
  rng: () => number = Math.random,
): string[] {
  const order = [...playerIds];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  return order;
}

export function rollVocabularyWord(
  settings: PartySettings,
  usedWordIds: string[],
  rng: () => number = Math.random,
): VocabularyWord | null {
  if (!settings.randomWordEnabled) {
    return null;
  }
  const roll = rng() * 100;
  if (roll >= settings.wordSpawnChance) {
    return null;
  }

  const usedSet = new Set(usedWordIds);
  const available = ALL_WORDS.filter((w) => !usedSet.has(w.id));
  const pool = available.length > 0 ? available : ALL_WORDS;
  if (pool.length === 0) return null;

  const idx = Math.floor(rng() * pool.length);
  return pool[idx] ?? pool[0];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function containsTargetWord(sentence: string, word: string): boolean {
  const trimmedWord = word.trim();
  if (!trimmedWord || !sentence.trim()) return false;
  const phrasePattern = trimmedWord
    .split(/\s+/)
    .map(escapeRegExp)
    .join('\\s+');
  const regex = new RegExp(`\\b${phrasePattern}\\b`, 'i');
  return regex.test(sentence);
}

export interface ScoreTurnInput {
  sentence: string;
  wordDecision: WordDecision;
  assignedWord: VocabularyWord | null;
  timedOut: boolean;
  secondsRemaining?: number;
  turnTimerSeconds?: number;
}

export interface ScoreTurnOutput {
  pointsDelta: number;
  basePoints: 5 | 3 | 0;
  speedMultiplier: number;
  wordUsed: boolean;
  timedOut: boolean;
}

export function computeSpeedMultiplier(
  secondsRemaining?: number,
  turnTimerSeconds?: number,
): number {
  if (
    secondsRemaining === undefined ||
    turnTimerSeconds === undefined ||
    turnTimerSeconds <= 0
  ) {
    return 1;
  }

  const rem = Math.max(0, Math.min(turnTimerSeconds, secondsRemaining));

  if (turnTimerSeconds >= 60) {
    if (rem >= 50) return 5;
    if (rem >= 40) return 4;
    if (rem >= 30) return 3;
    if (rem >= 20) return 2;
    return 1;
  }

  if (turnTimerSeconds >= 45) {
    if (rem >= 35) return 4;
    if (rem >= 25) return 3;
    if (rem >= 15) return 2;
    return 1;
  }

  if (turnTimerSeconds >= 30) {
    if (rem >= 20) return 3;
    if (rem >= 10) return 2;
    return 1;
  }

  // 15s timer (and shorter)
  if (rem >= 10) return 3;
  if (rem >= 5) return 2;
  return 1;
}

export function scoreTurnSubmission(input: ScoreTurnInput): ScoreTurnOutput {
  const trimmed = input.sentence.trim();
  if (input.timedOut || trimmed.length === 0) {
    return {
      pointsDelta: 0,
      basePoints: 0,
      speedMultiplier: 1,
      wordUsed: false,
      timedOut: true,
    };
  }

  const wordUsed = Boolean(
    input.wordDecision === 'accepted' &&
      input.assignedWord &&
      containsTargetWord(trimmed, input.assignedWord.word),
  );
  const basePoints: 5 | 3 = wordUsed ? 5 : 3;
  const speedMultiplier = computeSpeedMultiplier(
    input.secondsRemaining,
    input.turnTimerSeconds,
  );
  const pointsDelta = Math.round(basePoints * speedMultiplier);

  return {
    pointsDelta,
    basePoints,
    speedMultiplier,
    wordUsed,
    timedOut: false,
  };
}

export function createInitialGameplayState(
  players: Player[],
  settings: PartySettings,
  rng: () => number = Math.random,
): GameplayState {
  const turnOrder = shuffleTurnOrder(
    players.map((p) => p.id),
    rng,
  );
  const rolledWord = rollVocabularyWord(settings, [], rng);
  return {
    round: 1,
    turnOrder,
    currentTurnIndex: 0,
    phase: 'word-decision',
    rolledWord,
    wordDecision: rolledWord ? null : 'none',
    turnStartedAt: null,
    commits: [],
    usedWordIds: rolledWord ? [rolledWord.id] : [],
  };
}

export function advanceToNextTurnOrRoundEnd(
  gameplay: GameplayState,
  settings: PartySettings,
  rng: () => number = Math.random,
): GameplayState {
  const nextIndex = gameplay.currentTurnIndex + 1;
  if (nextIndex >= gameplay.turnOrder.length) {
    return {
      ...gameplay,
      phase: 'round-end',
      rolledWord: null,
      wordDecision: null,
      turnStartedAt: null,
    };
  }

  const rolledWord = rollVocabularyWord(settings, gameplay.usedWordIds, rng);
  return {
    ...gameplay,
    currentTurnIndex: nextIndex,
    phase: 'word-decision',
    rolledWord,
    wordDecision: rolledWord ? null : 'none',
    turnStartedAt: null,
    usedWordIds: rolledWord
      ? [...gameplay.usedWordIds, rolledWord.id]
      : gameplay.usedWordIds,
  };
}

export function startNextRoundState(
  gameplay: GameplayState,
  players: Player[],
  settings: PartySettings,
  rng: () => number = Math.random,
): GameplayState {
  const turnOrder = shuffleTurnOrder(
    players.map((p) => p.id),
    rng,
  );
  const rolledWord = rollVocabularyWord(settings, gameplay.usedWordIds, rng);
  return {
    ...gameplay,
    round: gameplay.round + 1,
    turnOrder,
    currentTurnIndex: 0,
    phase: 'word-decision',
    rolledWord,
    wordDecision: rolledWord ? null : 'none',
    turnStartedAt: null,
    usedWordIds: rolledWord
      ? [...gameplay.usedWordIds, rolledWord.id]
      : gameplay.usedWordIds,
  };
}
