# Engine, Store & UI Contracts: 1v1 vs CPU Mode

**Feature**: `006-solo-1v1-cpu-mode`  
**Date**: 2026-12-20

## 1. Pure CPU Engine (`src/engine/cpuEngine.ts`)

```ts
export const CPU_PLAYER_ID = 'cpu-storybot';
export function createCpuOpponent(): Player;
export function detectStoryTheme(text: string): 'cosmic' | 'mystery' | 'magic' | 'tech' | 'comedy' | 'adventure';
export function generateCpuResponse(input: CpuResponseInput): CpuResponseOutput;
```

- When `assignedWord !== null`:
  - `rng() < 0.8` → `wordDecision: 'accepted'`, returned `sentence` MUST pass `containsTargetWord(sentence, assignedWord.word)`.
  - `rng() >= 0.8` → `wordDecision: 'skipped'`, returned `sentence` continues the theme without forcing the word.
- When `assignedWord === null`:
  - `wordDecision: 'none'`, returned `sentence` continues the detected theme.

## 2. Game Store Extensions (`src/store/useGameStore.ts`)

Adds:
- `usedCpuTemplateIds: string[]`
- `updateSoloSettings: (partial: Partial<PartySettings>) => void`
- `recordCpuTemplateUsed: (templateId: string) => void`
- `startSoloVote(soloPlayer)` initializes `soloPlayers = [human, createCpuOpponent()]`.
- `resolveSoloVote()` initializes `soloGameplay` with `turnOrder = [human.id, CPU_PLAYER_ID]`.

## 3. UI Contracts

### `SoloEntryScreen` (`src/pages/SoloEntryScreen.tsx`)
- Displays Human vs `StoryBot CPU` matchup card, editable `<PartySettingsPanel isHost={true} />`
  for solo practice settings, and `START OPENING VOTE` button.

### `GameplayScreen` (`src/pages/GameplayScreen.tsx`)
- On `StoryBot CPU`'s turn (`isSolo && activePlayer?.id === CPU_PLAYER_ID`):
  - Renders `<aside data-testid="cpu-thinking-bar">` with `"STORYBOT CPU IS THINKING..."` and hides
    `<HostConsole />`.
  - After `1000ms` (cancelled on unmount), commits CPU's generated & scored line to
    `CommitTimeline`, updates `StoryBot CPU`'s score pill, and advances to `round-end`.
