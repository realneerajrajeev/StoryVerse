# Data Model: Opening Sentence Voting

**Feature**: `004-opening-sentence-voting`  
**Date**: 2026-12-20

## Shared TypeScript Interfaces (`src/types/game.ts`)

### 1. `StarterSentence`

| Field | Type | Constraints / Rules |
|-------|------|---------------------|
| `id` | `string` | Unique identifier (e.g., `'starter-01'`) |
| `text` | `string` | Engaging opening story sentence (non-empty) |
| `genre` | `string` | Theme tag (`'Cosmic'`, `'Mystery'`, `'Fantasy'`, `'Sci-Fi'`, `'Comedy'`) |

### 2. `VoteState`

| Field | Type | Constraints / Rules |
|-------|------|---------------------|
| `options` | `StarterSentence[]` | Exactly `4` distinct starter sentences dealt from `starters.json` |
| `votesByPlayer` | `Record<string, string>` | Maps `playerId` → `starterId` (strictly 1 active vote per player) |
| `startedAt` | `number` | Epoch ms timestamp when voting began |
| `durationSeconds` | `number` | `5` (full 5-second countdown, never ends early) |
| `winningStarterId` | `string \| null` | `null` until resolved; set to authoritative winner ID at `00:00` |
| `wasTie` | `boolean` | `true` if 2+ options tied for highest votes (including 0-vote tie) |
| `isResolved` | `boolean` | `false` while voting open; `true` once locked & resolved at `00:00` |

### 3. `AppScreen` & `PartyLobby` Extensions

```ts
export type AppScreen = 'landing' | 'lobby' | 'solo-1v1' | 'voting' | 'gameplay';
```

`PartyLobby` adds:
- `voteState?: VoteState`
- `openingSentence?: StarterSentence`

## State Transitions

```text
startGame / startSoloVote
  └── Deal 4 distinct StarterSentence options → voteState (isResolved: false, votesByPlayer: {})
      ├── Player clicks card (secondsLeft > 0) ──► votesByPlayer[playerId] = starterId (live sync)
      ├── Countdown reaches 00:00 ───────────────► Cards lock; Host runs resolveVoteWinner()
      │                                            voteState.isResolved = true, winningStarterId set
      ├── Reveal pause (~1200ms) ────────────────► Winning card glows ("WINNING OPENER!" / "TIE-BREAKER WINNER!")
      └── Auto-advance ──────────────────────────► openingSentence pinned; activeScreen = 'gameplay'
```
