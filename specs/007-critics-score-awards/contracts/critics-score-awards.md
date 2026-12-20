# Engine & UI Contracts: Critics Score, Best Line & Winner Awards

**Feature**: `007-critics-score-awards`  
**Date**: 2026-12-20

## 1. Pure Critic Engine (`src/engine/criticEngine.ts`)

```ts
export function scoreSentence(commit: StoryCommit): number;

export function evaluateStory(input: {
  openingSentence: StarterSentence | null;
  commits: StoryCommit[];
  players: Player[];
}): CriticReport;

export function formatFullStoryForCopy(
  openingSentence: StarterSentence | null,
  commits: StoryCommit[],
  report: CriticReport,
): string;
```

### Guarantees
- **Zero React imports, zero network calls**: Pure TypeScript module.
- **Deterministic**: Same inputs always produce identical `criticsScore`, `starRating`, `criticQuote`, `bestLine`, and `winner`.
- **Tie-breaker**: When 2+ players tie for highest `points`, `winner` is the tied player whose highest-scoring valid commit has the highest `scoreSentence(commit)` score, with `wasTieBreaker: true` and a non-empty `tieBreakerReason`.
- **Empty story safety**: When `commits` has zero valid non-empty lines, returns `criticsScore: 2.0`, `starRating: 1.0`, humorous empty-story quote, and `bestLine: null`.

## 2. UI Components & Screen Contracts

### `PixelStarRating` (`src/components/PixelStarRating.tsx`)
- Props: `{ rating: number }` (`0.5`–`5.0` in `0.5` steps)
- Renders 5 pixel SVG stars (`data-star-state="full" | "half" | "empty"`), `data-testid="pixel-star-rating"`, and accessible `aria-label="${rating} out of 5 stars"`.

### `CelebrationStars` (`src/components/CelebrationStars.tsx`)
- Decorative `aria-hidden="true"` falling pixel star overlay (`data-testid="celebration-stars"`).
- Respects `prefers-reduced-motion: reduce` (animation disabled in CSS).

### `ResultsScreen` (`src/pages/ResultsScreen.tsx`)
- Renders:
  1. `<StarfieldBg />` + `<CelebrationStars />`
  2. Top Banner: `STORY COMPLETE!`, `data-testid="critics-score-value"` (`X.X / 10`), `<PixelStarRating />`, and `data-testid="critic-quote"`
  3. Side-by-side Highlight Cards (`grid-cols-1 md:grid-cols-2`):
     - `data-testid="winner-crown-card"`: Winner avatar, name, points, and `data-testid="tie-breaker-note"` when `wasTieBreaker === true`
     - `data-testid="best-line-card"`: Best Story Line quote, author avatar + name, or `"No lines submitted this match."` when `bestLine === null`
  4. Compact ranked pixel leaderboard (`FINAL STANDINGS`) + `FULL STORY TRANSCRIPT`
  5. Actions:
     - `COPY FULL STORY` button → copies `formatFullStoryForCopy(...)` and shows inline confirmation (`COPIED!`) or fallback notice on clipboard error
     - `PLAY AGAIN` button → resets game state; navigates to `'solo-1v1'` in solo mode or leaves lobby & navigates to `'landing'` in Group Party mode
