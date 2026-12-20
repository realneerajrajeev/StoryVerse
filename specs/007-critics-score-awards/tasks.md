# Tasks: Critics Score, Best Line & Winner Awards

**Input**: Design documents from `/specs/007-critics-score-awards/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/critics-score-awards.md, quickstart.md

**Tests**: Unit and integration tests are included in `tests/CriticsScoreAwards.test.tsx` to verify both `src/engine/criticEngine.ts` and `src/pages/ResultsScreen.tsx`.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

## Path Conventions

- Single-project Vite SPA at repository root: `src/` and `tests/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify the Epic 1–6 workspace baseline requires zero new npm packages.

- [x] T001 Confirm Epic 6 baseline (`src/types/game.ts`, `src/pages/ResultsScreen.tsx`, `src/index.css`) compiles cleanly with zero new packages needed

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared `CriticReport` types and the pure-TypeScript local `criticEngine.ts` evaluator that MUST be in place before building the Results screen UI.

**CRITICAL**: No user story UI work can begin until this phase is complete.

- [X] T002 Add `CriticMetrics`, `BestLineAward`, and `CriticReport` (`criticsScore` 1.0–10.0, `starRating` 0.5–5.0 in 0.5 increments, `criticQuote`, `bestLine` nullable, `winner` nullable, `wasTieBreaker`, `tieBreakerReason` nullable, `rankedPlayers`, `metrics`) to `src/types/game.ts`
- [X] T003 Create pure-TypeScript local critic engine (`scoreSentence`, `evaluateStory`, `formatFullStoryForCopy` with deterministic heuristic scoring of vocabulary richness, random word usage %, sentence pacing, and expressiveness; half-star `0.5` mapping; tiered pre-written critic quotes; Best Story Line selection; Best-Line tie-breaker winner determination; and empty-story fallback; zero React imports) in `src/engine/criticEngine.ts`

**Checkpoint**: Foundation ready — `CriticReport` types and pure `src/engine/criticEngine.ts` are ready for UI components and tests.

---

## Phase 3: User Story 1 - Local Critics Score, Best Story Line & Winner Celebration (Priority: P1) 🎯 MVP

**Goal**: Display the full Cosmic 16-Bit Pixel Art Critics Score & Awards screen (`STORY COMPLETE!`, `X.X / 10`, 5-star half-precision rating, witty critic quote, falling pixel star celebration respecting reduced motion, side-by-side Winner Crown Card with tie-breaker note & Best Story Line Award, compact ranked leaderboard, and full story transcript).

**Independent Test**: Render `ResultsScreen` after a finished 1v1 or Group Party match and confirm falling pixel stars, `X.X / 10` Critics Score, 5 pixel stars (`full`/`half`/`empty`), witty critic quote, Winner Crown Card (with tie-breaker note on ties), Best Story Line Award, ranked leaderboard, and full story transcript.

### Implementation for User Story 1

- [X] T004 [P] [US1] Add falling pixel-star `@keyframes pixel-star-fall` animation and `@media (prefers-reduced-motion: reduce)` disable rule in `src/index.css`
- [X] T005 [P] [US1] Create decorative reduced-motion-safe falling pixel star celebration backdrop (`data-testid="celebration-stars"`, `aria-hidden="true"`) in `src/components/CelebrationStars.tsx`
- [X] T006 [P] [US1] Create 5-star pixel SVG rating component supporting `full`, `half`, and `empty` states (`data-testid="pixel-star-rating"`, `data-star-state`, accessible `aria-label="${rating} out of 5 stars"`) in `src/components/PixelStarRating.tsx`
- [X] T007 [US1] Upgrade `src/pages/ResultsScreen.tsx` to evaluate the match via `evaluateStory`, render `<StarfieldBg />` + `<CelebrationStars />`, top `STORY COMPLETE!` banner with `X.X / 10` (`data-testid="critics-score-value"`), `<PixelStarRating />`, and critic quote (`data-testid="critic-quote"`), side-by-side Winner Crown Card (`data-testid="winner-crown-card"` + `data-testid="tie-breaker-note"`) and Best Story Line Award card (`data-testid="best-line-card"`), ranked pixel leaderboard (`FINAL STANDINGS`), and `FULL STORY TRANSCRIPT`

**Checkpoint**: User Story 1 delivers the full Screen 6 Critics Score, Best Story Line & Winner celebration.

---

## Phase 4: User Story 2 - Copy Full Story & Play Again Flow (Priority: P2)

**Goal**: Enable single-click `COPY FULL STORY` (formatted story + Critics Score summary with confirmation feedback and graceful clipboard error fallback) and `PLAY AGAIN` (clean reset routing solo players to `'solo-1v1'` preserving profile and Group Party players to `'landing'` after leaving lobby).

**Independent Test**: Click `COPY FULL STORY` on `ResultsScreen` (verifying clipboard text, `COPIED!` confirmation, and error fallback when clipboard rejects) and click `PLAY AGAIN` in both solo and Group Party modes (verifying state reset and exact screen navigation).

### Implementation & Tests for User Story 2

- [X] T008 [US2] Wire `COPY FULL STORY` (using `formatFullStoryForCopy`, `navigator.clipboard.writeText`, `COPIED!` inline feedback, and graceful clipboard-unavailable fallback) and `PLAY AGAIN` (solo → reset game & navigate to `'solo-1v1'`; group → leave lobby, reset game & navigate to `'landing'`) in `src/pages/ResultsScreen.tsx`
- [X] T009 [US2] Create unit and integration tests in `tests/CriticsScoreAwards.test.tsx` covering: `criticEngine.ts` deterministic scoring, half-star mapping, tiered quotes, Best Story Line selection, outright winner vs tie-breaker winner by Best Story Line, empty/all-timed-out fallback, `formatFullStoryForCopy`, `ResultsScreen` celebration/cards/leaderboard rendering, `COPY FULL STORY` success + clipboard rejection fallback, and `PLAY AGAIN` solo (`'solo-1v1'`) vs group (`'landing'`) routing

**Checkpoint**: Both User Story 1 and User Story 2 are independently verified.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Full test suite, TypeScript strict check, production build, and quickstart verification.

- [X] T010 Run full test suite (`npm test`) and production build (`npm run build`) to verify zero TypeScript, Vite, or test regressions across all 7 Epics, and validate against `specs/007-critics-score-awards/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Verified (`T001`).
- **Phase 2 (Foundational)**: `T002` (`src/types/game.ts`) → `T003` (`src/engine/criticEngine.ts`).
- **Phase 3 (User Story 1)**: Depends on Phase 2. `T004` (`src/index.css`), `T005` (`CelebrationStars.tsx`), and `T006` (`PixelStarRating.tsx`) can all run in parallel (`[P]`), followed by `T007` (`ResultsScreen.tsx`).
- **Phase 4 (User Story 2)**: Depends on `T007` (`T008` adds Copy & Play Again to `ResultsScreen.tsx`, followed by `T009` `tests/CriticsScoreAwards.test.tsx`).
- **Phase 5 (Polish)**: Depends on Phases 3 and 4 (`T010`).

### Parallel Opportunities

- `T004` (`src/index.css`), `T005` (`src/components/CelebrationStars.tsx`), and `T006` (`src/components/PixelStarRating.tsx`) touch independent files and can be implemented in parallel once Phase 2 completes.

---

## Implementation Strategy

### MVP First (User Story 1)

1. Complete Phase 2 (`T002` → `T003`) for shared `CriticReport` types and the pure local `criticEngine.ts`.
2. Complete Phase 3 (`T004`, `T005`, `T006` in parallel → `T007`) for the Screen 6 Critics Score, Winner Crown, and Best Story Line experience.
3. Complete Phase 4 (`T008` → `T009`) for `COPY FULL STORY`, `PLAY AGAIN`, and comprehensive unit/integration tests.
4. Complete Phase 5 (`T010`) to verify `npm test` and `npm run build` pass cleanly across all 7 Epics.
