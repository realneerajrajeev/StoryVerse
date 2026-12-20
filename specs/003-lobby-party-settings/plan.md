# Implementation Plan: Lobby & Party Settings

**Branch**: `003-lobby-party-settings` | **Date**: 2026-12-20 | **Spec**: [spec.md](file:///C:/Users/neera/OneDrive/Documents/My%20projects/StoryVerse/specs/003-lobby-party-settings/spec.md)

**Input**: Feature specification from `/specs/003-lobby-party-settings/spec.md`

## Summary

Complete **Epic 3: Lobby & Party Settings (US-3.1, US-3.2)** by adding live `READY UP` / `UNREADY`
toggling for all connected players (including the host), a pure `evaluateStartGate` all-ready
check (`>= 2` players and `100%` `READY`), host-only `START GAME` transitioning `lobby.status` to
`'in-progress'` and advancing all connected clients simultaneously to the Opening Sentence Voting
stage (`VotingScreen`), cross-device Supabase Realtime Broadcast join/state handshake in
`src/services/realtime.ts`, and full Vitest coverage for every Lobby & Ready-Check edge case.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict: true`), React 18+, Node.js 18+  
**Primary Dependencies**: Vite 6, Tailwind CSS 3, Framer Motion 11, Zustand 5, `@supabase/supabase-js`  
**Storage**: Browser `localStorage` + `BroadcastChannel` local multi-tab room sync (automatic fallback when Supabase env vars are absent)  
**Testing**: Vitest + `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom` + `jsdom`  
**Target Platform**: Modern desktop & mobile web browsers (`360px`–`1440px+`), hosted on Cloudflare Pages (`dist/`)  
**Project Type**: Single-page web application (frontend-only SPA)  
**Performance Goals**: <1s live propagation for settings, ready toggles, and game-start transitions  
**Constraints**: Zero paid API keys; host-only editable Party Settings vs joiner locked read-only; `Word Spawn Chance` dimmed/disabled when `Random Word Generator` is `OFF`; settings changes preserve `READY` states; `START GAME` requires `>= 2` players & `100%` `READY`; Cosmic 16-Bit Pixel Art aesthetic; zero horizontal overflow across `360px`–`1440px+`  
**Scale/Scope**: Extends `realtime.ts`, `useLobbyStore.ts`, `LobbyScreen.tsx`, `App.tsx`, and `game.ts`; adds `VotingScreen.tsx` staging shell and `tests/LobbyPartySettings.test.tsx`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitution Rule | Status | Verification / Notes |
|-------------------|--------|----------------------|
| **I. Zero Paid API Keys (NON-NEGOTIABLE)** | PASS | 100% local / Supabase Free Tier Realtime only; zero paid APIs. |
| **II. Authentic Cosmic Pixel-Art Aesthetic** | PASS | Follows Screen 3 blueprint in `design_system_specification.md`: mint-green `READY` (`#4ADE80`), muted-slate `WAITING...` (`#94A3B8`), stepped pixel borders, `Sky Glow` `START GAME`, `Ghost Cyan` `READY UP`. |
| **III. Host-Driven, View-Only Multiplayer** | PASS | Non-host players have locked read-only Party Settings and no `START GAME` button; only host can modify settings and start the match. |
| **IV. Mobile-First & Responsive Design** | PASS | 2-column desktop (`65% / 35%`) stacks cleanly on mobile (`360px`–`390px`) with responsive action bar and zero horizontal overflow. |
| **Tech Stack Standards** | PASS | React 18+, Vite, TypeScript (`strict: true`), Tailwind CSS, Zustand (`useLobbyStore`), Supabase Realtime Free Tier. |
| **Coding & Architecture Rules** | PASS | Clean separation (`src/services/realtime.ts`, `src/store/useLobbyStore.ts`, `src/pages/LobbyScreen.tsx`, `src/pages/VotingScreen.tsx`); backward-compatible Realtime event names; zero Hangman scaffolding. |
| **Quality Gates** | PASS | `npm test` + `npm run build` zero-error check + 2-tab multi-player flow verification. |

*Post-Phase 1 Re-Check*: All design artifacts (`research.md`, `data-model.md`, `contracts/lobby-party-settings.md`, `quickstart.md`) pass every Constitution gate with zero violations.

## Project Structure

### Documentation (this feature)

```text
specs/003-lobby-party-settings/
├── plan.md                             # This file (/speckit-plan command output)
├── research.md                         # Phase 0 output (/speckit-plan command)
├── data-model.md                       # Phase 1 output (/speckit-plan command)
├── quickstart.md                       # Phase 1 output (/speckit-plan command)
├── contracts/
│   └── lobby-party-settings.md         # Phase 1 service, store & UI contracts
├── checklists/
│   └── requirements.md                 # Spec quality checklist
└── tasks.md                            # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
src/
├── App.tsx                             # Routes activeScreen === 'voting' to VotingScreen
├── types/
│   └── game.ts                         # Adds 'voting' to AppScreen, StartGateStatus, StartGameResult
├── services/
│   └── realtime.ts                     # Adds toggleReady, startGame, and cross-device Supabase room handshake
├── store/
│   └── useLobbyStore.ts                # Adds toggleReady, startGame, and pure evaluateStartGate helper
├── components/
│   └── PartySettingsPanel.tsx          # Ensures Word Spawn Chance stays dimmed/disabled when OFF while preserving value
└── pages/
    ├── LobbyScreen.tsx                 # Adds X/Y READY counter, READY UP/UNREADY toggle, host-only START GAME + hints, and auto-transition to VotingScreen
    └── VotingScreen.tsx                # Cosmic 16-bit Opening Sentence Voting staging shell ready for Epic 4
tests/
└── LobbyPartySettings.test.tsx         # Automated tests covering US-3.1, US-3.2, all-ready gate, late joiners, and host transfer
```

**Structure Decision**: Continues the single-project Vite SPA layout established in Epics 1–2 and
prescribed by `.specify/memory/constitution.md`.

## Complexity Tracking

> No Constitution Check violations. No complexity exceptions required.
