# Implementation Plan: Critics Score, Best Line & Winner Awards

**Branch**: `007-critics-score-awards` | **Date**: 2026-12-20 | **Spec**: [spec.md](file:///C:/Users/neera/OneDrive/Documents/My%20projects/StoryVerse/specs/007-critics-score-awards/spec.md)

**Input**: Feature specification from `/specs/007-critics-score-awards/spec.md`

## Summary

Implement **Epic 7: Critics Score, Best Line & Winner Awards (`US-7.1`)** by adding `CriticReport`
types to `src/types/game.ts`, authoring the 100% browser-local deterministic heuristic evaluator
`src/engine/criticEngine.ts` (zero React imports, zero paid API keys), adding `PixelStarRating`
(half-star precision) and `CelebrationStars` (reduced-motion-safe falling pixel stars), and
upgrading `src/pages/ResultsScreen.tsx` to match Screen 6 of `design_system_specification.md` with
`COPY FULL STORY` and `PLAY AGAIN` actions.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict: true`), React 18+, Node.js 18+  
**Primary Dependencies**: Vite 6, Tailwind CSS 3, Framer Motion 11, Zustand 5  
**Storage**: Pure derived computation from in-memory `useGameStore` / `useLobbyStore` state  
**Testing**: Vitest + `@testing-library/react` + `@testing-library/jest-dom` + `jsdom`  
**Target Platform**: Modern desktop & mobile web browsers (`360px`–`1440px+`), hosted on Cloudflare Pages (`dist/`)  
**Performance Goals**: Instant local evaluation (<2ms), lightweight pure-CSS celebration stars, zero horizontal overflow  
**Constraints**: Zero paid API keys; pure `src/engine/criticEngine.ts` with zero React imports; half-star `0.5` precision rating; Best Story Line tie-breaker; Cosmic 16-Bit Pixel Art aesthetic; `prefers-reduced-motion: reduce` support  
**Scale/Scope**: Updates `src/types/game.ts`, `src/index.css`, `src/pages/ResultsScreen.tsx`; adds `src/engine/criticEngine.ts`, `src/components/PixelStarRating.tsx`, `src/components/CelebrationStars.tsx`, `tests/CriticsScoreAwards.test.tsx`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitution Rule | Status | Verification / Notes |
|-------------------|--------|----------------------|
| **I. Zero Paid API Keys (NON-NEGOTIABLE)** | PASS | `criticEngine.ts` computes Critics Score, quotes, Best Line, and tie-breaker 100% locally. |
| **II. Authentic Cosmic Pixel-Art Aesthetic** | PASS | Follows `design_system_specification.md` Screen 6 (falling pixel stars, `pixel-frame-cyan`, `Press Start 2P` + `Silkscreen`, pixel SVG stars). |
| **III. Host-Driven, View-Only Multiplayer** | PASS | All Group Party clients deterministically render identical results from synced `GameplayState`. |
| **IV. Mobile-First & Responsive Design** | PASS | Winner & Best Line cards stack on mobile (`360px`) and sit side-by-side on desktop (`md:grid-cols-2`). |
| **Coding & Architecture Rules** | PASS | `CriticReport` defined in `src/types/game.ts`; `src/engine/criticEngine.ts` has zero React imports. |
| **Quality Gates** | PASS | `npm test` + `npm run build` zero-error check. |

*Post-Phase 1 Re-Check*: All design artifacts pass every Constitution gate with zero violations.

## Project Structure

### Documentation (this feature)

```text
specs/007-critics-score-awards/
├── plan.md                                  # This file (/speckit-plan command output)
├── research.md                              # Phase 0 output
├── data-model.md                            # Phase 1 output
├── quickstart.md                            # Phase 1 output
├── contracts/
│   └── critics-score-awards.md              # Phase 1 engine & UI contracts
├── checklists/
│   └── requirements.md                      # Spec quality checklist
└── tasks.md                                 # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
src/
├── types/
│   └── game.ts                              # Adds CriticMetrics, BestLineAward, CriticReport
├── engine/
│   └── criticEngine.ts                      # Pure TS (zero React): scoreSentence, evaluateStory, formatFullStoryForCopy
├── components/
│   ├── PixelStarRating.tsx                  # 5 pixel SVG stars with full / half / empty states
│   └── CelebrationStars.tsx                 # Falling pixel star celebration backdrop (respects reduced-motion)
├── index.css                                # Adds @keyframes pixel-star-fall + reduced-motion disable rule
└── pages/
    └── ResultsScreen.tsx                    # Full Screen 6 Critics Score, Winner Crown, Best Line, Leaderboard, Copy & Play Again
tests/
└── CriticsScoreAwards.test.tsx              # Unit tests for criticEngine.ts + integration tests for ResultsScreen.tsx
```

**Structure Decision**: Continues the single-project Vite SPA layout prescribed by `.specify/memory/constitution.md`.

## Complexity Tracking

> No Constitution Check violations. No complexity exceptions required.
