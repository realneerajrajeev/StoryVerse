# Implementation Plan: 1v1 vs CPU Mode

**Branch**: `006-solo-1v1-cpu-mode` | **Date**: 2026-12-20 | **Spec**: [spec.md](file:///C:/Users/neera/OneDrive/Documents/My%20projects/StoryVerse/specs/006-solo-1v1-cpu-mode/spec.md)

**Input**: Feature specification from `/specs/006-solo-1v1-cpu-mode/spec.md`

## Summary

Implement **Epic 6: 1v1 vs CPU Mode (`US-6.1`)** by authoring the 100% local keyword-matching
template CPU engine (`src/engine/cpuEngine.ts`, zero React imports, zero paid API keys), adding
`StoryBot CPU` (`Robot` avatar) and solo practice settings to `useGameStore.ts` and
`SoloEntryScreen.tsx`, and wiring automatic Turn 2 CPU responses (`"STORYBOT CPU IS THINKING..."`
~1s pause → scored Git-commit timeline entry → Round-End `NEXT ROUND` / `END & SCORE STORY`) into
`GameplayScreen.tsx` (along with the non-host read-only countdown timer from Epic 5 convergence).

## Technical Context

**Language/Version**: TypeScript 5.x (`strict: true`), React 18+, Node.js 18+  
**Primary Dependencies**: Vite 6, Tailwind CSS 3, Framer Motion 11, Zustand 5  
**Storage**: 100% local in-memory Zustand state (`useGameStore`) + local `starters.json` / `vocabulary.json`  
**Testing**: Vitest + `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom` + `jsdom`  
**Target Platform**: Modern desktop & mobile web browsers (`360px`–`1440px+`), hosted on Cloudflare Pages (`dist/`)  
**Project Type**: Single-page web application (frontend-only SPA)  
**Performance Goals**: Instant local CPU generation (<5ms computation), ~1.0s natural UI thinking pause, zero timer leaks on unmount  
**Constraints**: Zero paid API keys; pure `src/engine/cpuEngine.ts` with zero React imports; Human Turn 1 / `StoryBot CPU` Turn 2 ordering; ~80% CPU word-usage rate vs ~20% skip; Cosmic 16-Bit Pixel Art aesthetic; zero horizontal overflow across `360px`–`1440px+`  
**Scale/Scope**: Adds `src/engine/cpuEngine.ts`; updates `useGameStore.ts`, `SoloEntryScreen.tsx`, `GameplayScreen.tsx`; adds `tests/SoloCpuMode.test.tsx`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitution Rule | Status | Verification / Notes |
|-------------------|--------|----------------------|
| **I. Zero Paid API Keys (NON-NEGOTIABLE)** | PASS | `cpuEngine.ts` is 100% local deterministic keyword matching & templates. |
| **II. Authentic Cosmic Pixel-Art Aesthetic** | PASS | Reuses `PartySettingsPanel`, `CommitTimeline`, `AvatarDisplay` (`robot`), and cosmic thinking banner. |
| **III. Host-Driven, View-Only Multiplayer** | PASS | Group Party view-only isolation remains intact (plus live read-only countdown timer). |
| **IV. Mobile-First & Responsive Design** | PASS | Solo staging settings & gameplay timeline remain overflow-free from `360px` to `1440px+`. |
| **Coding & Architecture Rules** | PASS | `src/engine/cpuEngine.ts` has zero React imports; CPU thinking timer strictly cleared on unmount. |
| **Quality Gates** | PASS | `npm test` + `npm run build` zero-error check. |

*Post-Phase 1 Re-Check*: All design artifacts pass every Constitution gate with zero violations.

## Project Structure

### Documentation (this feature)

```text
specs/006-solo-1v1-cpu-mode/
├── plan.md                             # This file (/speckit-plan command output)
├── research.md                         # Phase 0 output (/speckit-plan command)
├── data-model.md                       # Phase 1 output (/speckit-plan command)
├── quickstart.md                       # Phase 1 output (/speckit-plan command)
├── contracts/
│   └── solo-cpu-mode.md                # Phase 1 engine, store & UI contracts
├── checklists/
│   └── requirements.md                 # Spec quality checklist
└── tasks.md                            # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
src/
├── engine/
│   └── cpuEngine.ts                    # Pure TS (zero React): CPU_PLAYER_ID, createCpuOpponent, detectStoryTheme, generateCpuResponse
├── store/
│   └── useGameStore.ts                 # Adds StoryBot CPU to soloPlayers, updateSoloSettings, usedCpuTemplateIds, fixed [human, cpu] turn order
└── pages/
    ├── SoloEntryScreen.tsx             # Adds editable PartySettingsPanel for solo practice configuration
    └── GameplayScreen.tsx              # Adds automatic StoryBot CPU Turn 2 execution ("STORYBOT CPU IS THINKING...") + non-host read-only countdown
tests/
└── SoloCpuMode.test.tsx                # Unit + integration tests for cpuEngine.ts and full 1v1 vs CPU loop
```

**Structure Decision**: Continues the single-project Vite SPA layout prescribed by
`.specify/memory/constitution.md`.

## Complexity Tracking

> No Constitution Check violations. No complexity exceptions required.
