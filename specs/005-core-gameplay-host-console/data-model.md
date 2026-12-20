# Data Model: Core Gameplay — Git-Commit Story & Host Console

**Feature**: `005-core-gameplay-host-console`  
**Date**: 2026-12-20

## Shared TypeScript Interfaces (`src/types/game.ts`)

### 1. `VocabularyWord`

| Field | Type | Constraints / Rules |
|-------|------|---------------------|
| `id` | `string` | Unique identifier (e.g., `'vocab-01'`) |
| `word` | `string` | Single English vocabulary word (non-empty) |
| `difficulty` | `'easy' \| 'medium' \| 'hard'` | Difficulty tier |
| `definition` | `string` | Short, kid- & party-friendly definition |

### 2. `WordDecision` & `StoryCommit`

```ts
export type WordDecision = 'accepted' | 'skipped' | 'none';

export interface StoryCommit {
  id: string;
  round: number;
  turnNumber: number; // 1-indexed within round
  playerId: string;
  playerName: string;
  avatarType: 'preset' | 'uploaded';
  avatarValue: string;
  sentence: string; // Empty string if timed out
  assignedWord: VocabularyWord | null;
  wordDecision: WordDecision;
  wordUsed: boolean;
  pointsDelta: 5 | 3 | 0 | -2;
  timedOut: boolean;
  createdAt: number;
}
```

### 3. `GameplayPhase` & `GameplayState`

```ts
export type GameplayPhase = 'word-decision' | 'active-turn' | 'round-end' | 'finished';

export interface GameplayState {
  round: number;
  turnOrder: string[]; // Shuffled permutation of all N player IDs (no repeats)
  currentTurnIndex: number; // 0..turnOrder.length - 1
  phase: GameplayPhase;
  rolledWord: VocabularyWord | null;
  wordDecision: WordDecision | null;
  turnStartedAt: number | null;
  commits: StoryCommit[];
  usedWordIds: string[];
}
```

### 4. `AppScreen` & `PartyLobby` Extensions

```ts
export type AppScreen = 'landing' | 'lobby' | 'solo-1v1' | 'voting' | 'gameplay' | 'results';
```

`PartyLobby` adds:
- `gameplay?: GameplayState`

## Scoring Truth Table (`scoreTurnSubmission`)

| Condition | `pointsDelta` | `wordUsed` | `timedOut` | Badge Color |
|-----------|---------------|------------|------------|-------------|
| Timer expired / empty sentence | `0` | `false` | `true` | `muted-star` (`0 PTS`) |
| `wordDecision === 'skipped'` + valid sentence | `-2` | `false` | `false` | `penalty-coral` (`-2 PTS`) |
| `wordDecision === 'accepted'` + word matched (`\bword\b`, `/i`) | `+5` | `true` | `false` | `success-mint` (`+5 PTS`) |
| `wordDecision === 'accepted'` + word NOT matched | `-2` | `false` | `false` | `penalty-coral` (`-2 PTS`) |
| `wordDecision === 'none'` + valid sentence | `+3` | `false` | `false` | `warning-amber` (`+3 PTS`) |

Cumulative player points (`player.points`) = exact sum of all `commit.pointsDelta` for that player
(negative totals allowed per Clarifications Q3).
