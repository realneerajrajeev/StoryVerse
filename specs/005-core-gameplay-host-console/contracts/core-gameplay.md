# Engine, Service & UI Contracts: Core Gameplay — Git-Commit Story & Host Console

**Feature**: `005-core-gameplay-host-console`  
**Date**: 2026-12-20

## 1. Pure Turn Engine (`src/engine/turnEngine.ts`)

```ts
export function getAllVocabularyWords(): VocabularyWord[];
export function shuffleTurnOrder(playerIds: string[], rng?: () => number): string[];
export function rollVocabularyWord(
  settings: PartySettings,
  usedWordIds: string[],
  rng?: () => number,
): VocabularyWord | null;
export function containsTargetWord(sentence: string, word: string): boolean;
export function scoreTurnSubmission(input: {
  sentence: string;
  wordDecision: WordDecision;
  assignedWord: VocabularyWord | null;
  timedOut: boolean;
}): { pointsDelta: 5 | 3 | 0 | -2; wordUsed: boolean; timedOut: boolean };
export function createInitialGameplayState(
  players: Player[],
  settings: PartySettings,
  rng?: () => number,
): GameplayState;
export function advanceToNextTurnOrRoundEnd(
  gameplay: GameplayState,
  settings: PartySettings,
  rng?: () => number,
): GameplayState;
export function startNextRoundState(
  gameplay: GameplayState,
  players: Player[],
  settings: PartySettings,
  rng?: () => number,
): GameplayState;
```

## 2. Realtime Service Extension (`src/services/realtime.ts`)

Adds to `RoomService`:

```ts
syncGameplay: (
  code: string,
  hostId: string,
  gameplay: GameplayState,
  players: Player[],
) => Promise<PartyLobby | null>;
```

- `resolveVote` initializes `lobby.gameplay = createInitialGameplayState(lobby.players, lobby.settings)`.
- `syncGameplay` persists and broadcasts updated `gameplay` + cumulative `players` points when `hostId === lobby.hostId`.

## 3. UI Component Contracts

### `CommitTimeline` (`src/components/CommitTimeline.tsx`)
- Renders straight glowing vertical cyan line (`#38BDF8`) with commit nodes (`●`).
- Each commit row displays:
  - Left: `AvatarDisplay` + `playerName`.
  - Center: `sentence` (with matched `assignedWord.word` highlighted in `#38BDF8` electric cyan; or `"Turn timed out — no sentence submitted."` if `timedOut`).
  - Right: `+5 PTS` (mint), `+3 PTS` (amber), `0 PTS` (slate), or `-2 PTS` (coral).

### `HostConsole` (`src/components/HostConsole.tsx`)
- Rendered **exclusively** for the Host (or solo player).
- Displays active speaker callout (`ACTIVE SPEAKER`) + live countdown timer (turns `warning-amber` under `10s`).
- `phase === 'word-decision'`: Shows rolled word + definition + `ACCEPT WORD` and `SKIP WORD (PENALTY)` buttons (timer paused).
- `phase === 'active-turn'`: Timer runs immediately; provides Voice Mode (`START VOICE` / pulsing red `END VOICE` + live transcript, or clear Text Mode fallback note when unsupported) and Text Mode (`input` + `SUBMIT` / `Enter`).
- `phase === 'round-end'`: Shows `NEXT ROUND` and `END & SCORE STORY` buttons.

### `GameplayScreen` (`src/pages/GameplayScreen.tsx`)
- Top Pinned Banner: `ROUND X`, progress (`turn / N`), winning opening sentence, live player score pills.
- Center: `CommitTimeline`.
- Bottom: `HostConsole` (Host/Solo) OR strict `VIEW-ONLY` status bar (Non-Host) with zero input/round buttons.
- Auto-transitions all connected clients to `activeScreen = 'results'` when `gameplay.phase === 'finished'`.

### `ResultsScreen` (`src/pages/ResultsScreen.tsx`)
- Cosmic 16-Bit staging shell for Epic 7 showing completed story commits, final ranked leaderboard, and `< BACK TO LANDING` button.
