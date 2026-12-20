# Implementation Plan: Core Gameplay — Git-Commit Story & Host Console

**Branch**: `005-core-gameplay-host-console` | **Date**: 2026-12-20 | **Spec**: [spec.md](file:///C:/Users/neera/OneDrive/Documents/My%20projects/StoryVerse/specs/005-core-gameplay-host-console/spec.md)

**Input**: Feature specification from `/specs/005-core-gameplay-host-console/spec.md`

## Summary

Implement **Epic 5: Core Gameplay — Git-Commit Story & Host Console (`US-5.1` to `US-5.6`)** by
building the 48-word local vocabulary bank (`src/engine/vocabulary.json`) and pure TypeScript turn
engine (`src/engine/turnEngine.ts`), a safe browser Web Speech API wrapper
(`src/utils/speechRecognition.ts`), host-authoritative gameplay synchronization in `realtime.ts`
and `useLobbyStore.ts` / `useGameStore.ts`, the straight vertical glowing cyan `CommitTimeline`,
the Host-only `HostConsole` (Word Accept/Skip, Voice Mode with Text fallback, Text Mode, Round-End
controls), strict non-host `VIEW-ONLY` mode on `GameplayScreen`, and the `ResultsScreen` staging
shell for Epic 7.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict: true`), React 18+, Node.js 18+  
**Primary Dependencies**: Vite 6, Tailwind CSS 3, Framer Motion 11, Zustand 5, `@supabase/supabase-js`, browser-native Web Speech API  
**Storage**: 100% local JSON vocabulary bank (`src/engine/vocabulary.json`) + synchronized `PartyLobby.gameplay` & `useGameStore` state  
**Testing**: Vitest + `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom` + `jsdom`  
**Target Platform**: Modern desktop & mobile web browsers (`360px`–`1440px+`), hosted on Cloudflare Pages (`dist/`)  
**Project Type**: Single-page web application (frontend-only SPA)  
**Performance Goals**: <1s live commit/score sync, smooth stepped timeline pop-ins, zero timer or speech-recognition leaks on unmount  
**Constraints**: Zero paid API keys; pure `src/engine/` with zero React imports; strict `\bword\b` case-insensitive matching; exact `+5`/`+3`/`0`/`-2` scoring with negative cumulative totals allowed; strict non-host `VIEW-ONLY` isolation; Cosmic 16-Bit Pixel Art aesthetic; zero horizontal overflow across `360px`–`1440px+`  
**Scale/Scope**: Adds `vocabulary.json`, `turnEngine.ts`, `speechRecognition.ts`, `CommitTimeline.tsx`, `HostConsole.tsx`, `ResultsScreen.tsx`; upgrades `GameplayScreen.tsx`, `realtime.ts`, `useLobbyStore.ts`, `useGameStore.ts`, `App.tsx`, `game.ts`; adds `tests/CoreGameplay.test.tsx`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitution Rule | Status | Verification / Notes |
|-------------------|--------|----------------------|
| **I. Zero Paid API Keys (NON-NEGOTIABLE)** | PASS | All 48 vocabulary words, scoring, and browser-native Web Speech API run 100% locally. |
| **II. Authentic Cosmic Pixel-Art Aesthetic** | PASS | Follows Screen 5 blueprint in `design_system_specification.md`: straight glowing cyan vertical line (`#38BDF8`), commit nodes (`●`), `#4ADE80` `+5`, `#FACC15` `+3` & `<10s` timer warning, `#F87171` `-2` & pulsing red `END VOICE`, stepped borders. |
| **III. Host-Driven, View-Only Multiplayer** | PASS | All word accept/skip, voice/text submissions, and round transitions exist exclusively on the Host Console; non-host screens are strictly `VIEW-ONLY`. |
| **IV. Mobile-First & Responsive Design** | PASS | Timeline and fixed bottom console/status bar stay crisp and overflow-free from `360px` to `1440px+`. |
| **Tech Stack Standards** | PASS | React 18+, Vite, TypeScript (`strict: true`), Tailwind CSS, Framer Motion (`steps(6)`), Zustand, Web Speech API with graceful Text fallback. |
| **Coding & Architecture Rules** | PASS | `src/engine/vocabulary.json` & `src/engine/turnEngine.ts` have zero React imports; `StoryCommit` in `src/types/game.ts`; `\bword\b` regex; timers & speech sessions cleanly cleared on unmount. |
| **Quality Gates** | PASS | `npm test` + `npm run build` zero-error check. |

*Post-Phase 1 Re-Check*: All design artifacts (`research.md`, `data-model.md`, `contracts/core-gameplay.md`, `quickstart.md`) pass every Constitution gate with zero violations.

## Project Structure

### Documentation (this feature)

```text
specs/005-core-gameplay-host-console/
├── plan.md                             # This file (/speckit-plan command output)
├── research.md                         # Phase 0 output (/speckit-plan command)
├── data-model.md                       # Phase 1 output (/speckit-plan command)
├── quickstart.md                       # Phase 1 output (/speckit-plan command)
├── contracts/
│   └── core-gameplay.md                # Phase 1 engine, service & UI contracts
├── checklists/
│   └── requirements.md                 # Spec quality checklist
└── tasks.md                            # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
src/
├── App.tsx                             # Routes activeScreen === 'results' to ResultsScreen
├── types/
│   └── game.ts                         # Adds VocabularyWord, WordDecision, StoryCommit, GameplayPhase, GameplayState, 'results' AppScreen
├── engine/
│   ├── vocabulary.json                 # 48 curated English vocabulary words (easy/medium/hard + definitions)
│   └── turnEngine.ts                   # Pure TS (zero React): shuffleTurnOrder, rollVocabularyWord, containsTargetWord, scoreTurnSubmission, turn/round state helpers
├── utils/
│   └── speechRecognition.ts            # Safe Web Speech API wrapper with support detection & unmount cleanup
├── services/
│   └── realtime.ts                     # Initializes gameplay on resolveVote; adds syncGameplay broadcast
├── store/
│   ├── useLobbyStore.ts                # Adds syncGameplay action
│   └── useGameStore.ts                 # Adds solo gameplay state & shared turn helpers
├── components/
│   ├── CommitTimeline.tsx              # Straight vertical cyan Git-commit timeline with word highlight & points badges
│   └── HostConsole.tsx                 # Host-only fixed bottom console (Word Accept/Skip, Voice/Text controls, Round-End actions)
└── pages/
    ├── GameplayScreen.tsx              # Pinned top banner + CommitTimeline + HostConsole (Host) or VIEW-ONLY bar (Non-Host)
    └── ResultsScreen.tsx               # Cosmic 16-bit Results & Awards staging shell (ready for Epic 7)
tests/
└── CoreGameplay.test.tsx               # Unit + component tests for turnEngine & US-5.1 to US-5.6
```

**Structure Decision**: Follows `.specify/memory/constitution.md`'s prescribed `src/engine/`,
`src/components/`, `src/pages/`, `src/services/`, and `src/store/` layout.

## Complexity Tracking

> No Constitution Check violations. No complexity exceptions required.
