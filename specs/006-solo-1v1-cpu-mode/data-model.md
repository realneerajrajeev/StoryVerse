# Data Model: 1v1 vs CPU Mode

**Feature**: `006-solo-1v1-cpu-mode`  
**Date**: 2026-12-20

## Entities

### 1. `StoryBot CPU` (`Player`)

```ts
export const CPU_PLAYER_ID = 'cpu-storybot';

export function createCpuOpponent(): Player {
  return {
    id: CPU_PLAYER_ID,
    name: 'StoryBot CPU',
    avatarType: 'preset',
    avatarValue: 'robot',
    isHost: false,
    isReady: true,
    points: 0,
  };
}
```

### 2. `CpuResponseInput` & `CpuResponseOutput` (`src/engine/cpuEngine.ts`)

```ts
export interface CpuResponseInput {
  previousSentence: string;
  openingSentence: string;
  assignedWord: VocabularyWord | null;
  usedTemplateIds: string[];
  rng?: () => number;
}

export interface CpuResponseOutput {
  sentence: string;
  templateId: string;
  wordDecision: WordDecision; // 'accepted' (~80%), 'skipped' (~20%), or 'none' (no word rolled)
}
```

## Solo 1v1 Turn Flow

```text
SoloEntryScreen (configure soloSettings → START OPENING VOTE)
  └── VotingScreen (5s 4-starter vote → resolveSoloVote)
      └── GameplayScreen (Round R, turnOrder = [human.id, 'cpu-storybot'])
          ├── Turn 1 (Human): Word Accept/Skip → Active Turn (Voice/Text) → Commit scored
          ├── Turn 2 (StoryBot CPU): "STORYBOT CPU IS THINKING..." (~1s) →
          │     generateCpuResponse() → scoreTurnSubmission() → Commit appended
          └── Round-End: NEXT ROUND (Round R+1, [human, cpu]) | END & SCORE STORY → ResultsScreen
```
