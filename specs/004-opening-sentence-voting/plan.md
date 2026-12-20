# Implementation Plan: Opening Sentence Voting

**Branch**: `004-opening-sentence-voting` | **Date**: 2026-12-20 | **Spec**: [spec.md](file:///C:/Users/neera/OneDrive/Documents/My%20projects/StoryVerse/specs/004-opening-sentence-voting/spec.md)

**Input**: Feature specification from `/specs/004-opening-sentence-voting/spec.md`

## Summary

Implement **Epic 4: Opening Sentence Voting (`US-4.1`)** by authoring the 100% local curated
starter sentence bank (`src/engine/starters.json`, 24 opening sentences) and pure TypeScript voting
engine (`src/engine/starterEngine.ts`), introducing `src/store/useGameStore.ts`, extending
`src/services/realtime.ts` and `src/store/useLobbyStore.ts` with synchronized 4-starter dealing,
live 1-per-player vote casting, and host-authoritative random tie-breaking, upgrading
`src/pages/VotingScreen.tsx` with the cosmic 16-bit `00:05` countdown + depleting pixel progress
bar + 2×2 starter card grid + ~1.2s winner reveal, and adding `src/pages/GameplayScreen.tsx`
staging shell with the pinned opening sentence.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict: true`), React 18+, Node.js 18+  
**Primary Dependencies**: Vite 6, Tailwind CSS 3, Framer Motion 11, Zustand 5, `@supabase/supabase-js`  
**Storage**: 100% local JSON starter bank (`src/engine/starters.json`) + synchronized room/game state in Zustand & `realtime.ts`  
**Testing**: Vitest + `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom` + `jsdom`  
**Target Platform**: Modern desktop & mobile web browsers (`360px`–`1440px+`), hosted on Cloudflare Pages (`dist/`)  
**Project Type**: Single-page web application (frontend-only SPA)  
**Performance Goals**: <1s live vote count propagation, accurate 5-second countdown with zero timer leaks on unmount  
**Constraints**: Zero paid API keys; pure `src/engine/` with zero React imports; full 5-second countdown (never ends early); ~1.2s winner reveal before advancing to Gameplay; Cosmic 16-Bit Pixel Art aesthetic; zero horizontal overflow across `360px`–`1440px+`  
**Scale/Scope**: Adds `starters.json`, `starterEngine.ts`, `useGameStore.ts`, `GameplayScreen.tsx`; upgrades `VotingScreen.tsx`, `SoloEntryScreen.tsx`, `realtime.ts`, `useLobbyStore.ts`, `App.tsx`, `game.ts`; adds `tests/OpeningSentenceVoting.test.tsx`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitution Rule | Status | Verification / Notes |
|-------------------|--------|----------------------|
| **I. Zero Paid API Keys (NON-NEGOTIABLE)** | PASS | All 24 starter sentences and tie-breaking logic live 100% locally in `src/engine/`. |
| **II. Authentic Cosmic Pixel-Art Aesthetic** | PASS | Follows Screen 4 blueprint in `design_system_specification.md`: glowing cyan `00:05` countdown, depleting pixel bar, 2×2 `#0A132C` cards, `#7CC8FF` selected glow, stepped borders. |
| **III. Host-Driven, View-Only Multiplayer** | PASS | All players vote during the 5-second opening vote (US-4.1); host is authoritative for dealing the 4 options and breaking ties. |
| **IV. Mobile-First & Responsive Design** | PASS | `grid-cols-1 md:grid-cols-2` voting cards and responsive header remain overflow-free from `360px` to `1440px+`. |
| **Tech Stack Standards** | PASS | React 18+, Vite, TypeScript (`strict: true`), Tailwind CSS, Zustand (`useGameStore`, `useLobbyStore`), Supabase Realtime + local fallback. |
| **Coding & Architecture Rules** | PASS | `src/engine/starters.json` & `src/engine/starterEngine.ts` contain zero React imports; `VoteState` defined in `src/types/game.ts`; all countdown & reveal timers cleanly cleared on unmount. |
| **Quality Gates** | PASS | `npm test` + `npm run build` zero-error check. |

*Post-Phase 1 Re-Check*: All design artifacts (`research.md`, `data-model.md`, `contracts/opening-sentence-voting.md`, `quickstart.md`) pass every Constitution gate with zero violations.

## Project Structure

### Documentation (this feature)

```text
specs/004-opening-sentence-voting/
├── plan.md                             # This file (/speckit-plan command output)
├── research.md                         # Phase 0 output (/speckit-plan command)
├── data-model.md                       # Phase 1 output (/speckit-plan command)
├── quickstart.md                       # Phase 1 output (/speckit-plan command)
├── contracts/
│   └── opening-sentence-voting.md      # Phase 1 engine, service, store & UI contracts
├── checklists/
│   └── requirements.md                 # Spec quality checklist
└── tasks.md                            # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
src/
├── App.tsx                             # Routes activeScreen === 'gameplay' to GameplayScreen
├── types/
│   └── game.ts                         # Adds StarterSentence, VoteState, 'gameplay' AppScreen, PartyLobby vote fields
├── engine/
│   ├── starters.json                   # 24 curated cosmic/mystery/fantasy/sci-fi/comedy opening sentences
│   └── starterEngine.ts                # Pure TS (zero React): dealStarterOptions, tallyVotes, resolveVoteWinner
├── services/
│   └── realtime.ts                     # Deals 4 starters on startGame; adds castVote & resolveVote
├── store/
│   ├── useLobbyStore.ts                # Adds castVote & resolveVote actions
│   └── useGameStore.ts                 # Solo 1v1 vote state + pinned openingSentence store
└── pages/
    ├── SoloEntryScreen.tsx             # Adds START OPENING VOTE button launching solo 5s voting
    ├── VotingScreen.tsx                # Full Screen 4: 00:05 timer, depleting pixel bar, 2x2 cards, live badges, 1.2s winner reveal
    └── GameplayScreen.tsx              # Active Gameplay staging shell with pinned winning opening sentence (ready for Epic 5)
tests/
└── OpeningSentenceVoting.test.tsx      # Automated unit + component tests for starterEngine & US-4.1 (Group & 1v1)
```

**Structure Decision**: Continues the single-project Vite SPA layout prescribed by
`.specify/memory/constitution.md`, introducing `src/engine/` (pure TypeScript) and `useGameStore`.

## Complexity Tracking

> No Constitution Check violations. No complexity exceptions required.
