# Engine, Service, Store & UI Contracts: Opening Sentence Voting

**Feature**: `004-opening-sentence-voting`  
**Date**: 2026-12-20

## 1. Pure Starter Engine (`src/engine/starterEngine.ts`)

```ts
export function getAllStarters(): StarterSentence[];
export function dealStarterOptions(count?: number, rng?: () => number): StarterSentence[];
export function tallyVotes(
  options: StarterSentence[],
  votesByPlayer: Record<string, string>,
): Record<string, number>;
export function resolveVoteWinner(
  options: StarterSentence[],
  votesByPlayer: Record<string, string>,
  rng?: () => number,
): { winner: StarterSentence; wasTie: boolean; topCount: number };
```

## 2. Realtime Service Extensions (`src/services/realtime.ts`)

Adds to `RoomService`:

```ts
castVote: (code: string, playerId: string, starterId: string) => Promise<PartyLobby | null>;
resolveVote: (code: string, hostId: string) => Promise<PartyLobby | null>;
```

- `startGame` deals 4 starter options via `dealStarterOptions(4)` and attaches `voteState` onto `PartyLobby`.
- `castVote` updates `voteState.votesByPlayer[playerId] = starterId` only when `!voteState.isResolved` and `starterId` is one of the 4 dealt options.
- `resolveVote` executes only for `hostId === lobby.hostId` when `!voteState.isResolved`, sets `winningStarterId`, `wasTie`, `isResolved: true`, and `lobby.openingSentence`.

## 3. Game Store Contract (`src/store/useGameStore.ts`)

```ts
export interface GameStore {
  mode: '1v1-cpu' | 'group-party';
  openingSentence: StarterSentence | null;
  soloVoteState: VoteState | null;
  startSoloVote: () => void;
  castSoloVote: (playerId: string, starterId: string) => void;
  resolveSoloVote: () => void;
  setGroupOpeningSentence: (sentence: StarterSentence) => void;
  resetGame: () => void;
}
```

## 4. UI Contracts

### `VotingScreen` (`src/pages/VotingScreen.tsx`)
- Top center: Large glowing cyan countdown `00:05` (`data-testid="voting-countdown"`) + depleting
  pixel progress bar (`role="progressbar"`).
- Body: `grid-cols-1 md:grid-cols-2` 2×2 grid of chunky `#0A132C` starter sentence cards, each
  rendering the sentence text, genre tag, and live vote count badge (`X VOTE` / `X VOTES`).
- Selected card: `border-sky-glow` (`#7CC8FF`) with glowing shadow and `aria-pressed="true"`.
- Resolved state: Winning card highlights with `"WINNING OPENER!"` (or `"TIE-BREAKER WINNER!"`
  when `wasTie === true`); all cards disabled; advances automatically to `'gameplay'` after `1200ms`.

### `GameplayScreen` (`src/pages/GameplayScreen.tsx`)
- Top pinned banner displaying `ROUND 1` and the winning `openingSentence.text`, ready for Epic 5's
  Git-commit timeline and Host Console, plus `< BACK TO LANDING` button.
