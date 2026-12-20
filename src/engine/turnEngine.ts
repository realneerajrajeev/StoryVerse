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
  const regex = new RegExp(`\\b${escapeRegExp(trimmedWord)}\\b`, 'i');
  return regex.test(sentence);
}

export interface ScoreTurnInput {
  sentence: string;
  wordDecision: WordDecision;
  assignedWord: VocabularyWord | null;
  timedOut: boolean;
}

export interface ScoreTurnOutput {
  pointsDelta: 5 | 3 | 0 | -2;
  wordUsed: boolean;
  timedOut: boolean;
}

export function scoreTurnSubmission(input: ScoreTurnInput): ScoreTurnOutput {
  const trimmed = input.sentence.trim();
  if (input.timedOut || trimmed.length === 0) {
    return { pointsDelta: 0, wordUsed: false, timedOut: true };
  }

  if (input.wordDecision === 'skipped') {
    return { pointsDelta: -2, wordUsed: false, timedOut: false };
  }

  if (input.wordDecision === 'accepted' && input.assignedWord) {
    const used = containsTargetWord(trimmed, input.assignedWord.word);
    return {
      pointsDelta: used ? 5 : -2,
      wordUsed: used,
      timedOut: false,
    };
  }

  return { pointsDelta: 3, wordUsed: false, timedOut: false };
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
    phase: rolledWord ? 'word-decision' : 'active-turn',
    rolledWord,
    wordDecision: rolledWord ? null : 'none',
    turnStartedAt: rolledWord ? null : Date.now(),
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
    phase: rolledWord ? 'word-decision' : 'active-turn',
    rolledWord,
    wordDecision: rolledWord ? null : 'none',
    turnStartedAt: rolledWord ? null : Date.now(),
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
    phase: rolledWord ? 'word-decision' : 'active-turn',
    rolledWord,
    wordDecision: rolledWord ? null : 'none',
    turnStartedAt: rolledWord ? null : Date.now(),
    usedWordIds: rolledWord
      ? [...gameplay.usedWordIds, rolledWord.id]
      : gameplay.usedWordIds,
  };
}
