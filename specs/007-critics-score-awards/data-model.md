# Data Model: Critics Score, Best Line & Winner Awards

**Feature**: `007-critics-score-awards`  
**Date**: 2026-12-20

## Shared TypeScript Types (`src/types/game.ts`)

### `CriticMetrics`
```ts
export interface CriticMetrics {
  vocabularyRichness: number; // 0 - 100
  randomWordUsagePct: number; // 0 - 100 (or 100 baseline when no words were rolled)
  sentencePacing: number;     // 0 - 100
  expressiveness: number;     // 0 - 100
}
```

### `BestLineAward`
```ts
export interface BestLineAward {
  commit: StoryCommit;
  sentenceScore: number; // 0 - 100
}
```

### `CriticReport`
```ts
export interface CriticReport {
  criticsScore: number;         // 1.0 - 10.0 (1 decimal place)
  starRating: number;           // 0.5 - 5.0 in 0.5-star increments
  criticQuote: string;          // Witty pre-written quote matched to score tier
  bestLine: BestLineAward | null;
  winner: Player | null;
  wasTieBreaker: boolean;
  tieBreakerReason: string | null;
  rankedPlayers: Player[];      // Winner guaranteed at index 0, remaining sorted by points desc
  metrics: CriticMetrics;
}
```

## Relationships & Invariants

- `CriticReport` is derived purely from `(openingSentence: StarterSentence | null, commits: StoryCommit[], players: Player[])` with zero side effects.
- `starRating` is always `Math.min(5, Math.max(0.5, Math.round(criticsScore) / 2))` (equivalent to `Math.round((criticsScore / 2) * 2) / 2`).
- `rankedPlayers.length === players.length`; when `players.length > 0`, `winner` is always `rankedPlayers[0]`.
- When `wasTieBreaker === true`, `tieBreakerReason` is always a non-empty human-readable explanation string.
