# Implementation Plan: Player Profile & Party Entry

**Branch**: `002-player-profile-party-entry` | **Date**: 2026-12-20 | **Spec**: [spec.md](file:///C:/Users/neera/OneDrive/Documents/My%20projects/StoryVerse/specs/002-player-profile-party-entry/spec.md)

**Input**: Feature specification from `/specs/002-player-profile-party-entry/spec.md`

## Summary

Replace Epic 1's `EntryHandoffModal` placeholder with the full **Profile & Party Setup Modal**
(`US-2.1`–`US-2.3`), build 5 crisp built-in Cosmic 16-Bit pixel avatars + client-side square photo
auto-crop upload, introduce Zustand `usePlayerStore` (persisting name & built-in avatar) and
`useLobbyStore`, implement `src/services/realtime.ts` (Supabase Realtime when configured with
automatic `BroadcastChannel` + `localStorage` multi-tab fallback), and deliver the Lobby entry
screen (`HOST` badge, copyable 6-digit code, `X / 25 PLAYERS`, host-editable vs joiner view-only
`PARTY SETTINGS`) and 1v1 staging view.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict: true`), React 18+, Node.js 18+  
**Primary Dependencies**: Vite 6, Tailwind CSS 3, Framer Motion 11, Zustand 5, `@supabase/supabase-js` (optional runtime client when env vars configured)  
**Storage**: Browser `localStorage` for saved player name & built-in avatar (`storyverse:profile`) and local multi-tab room registry fallback; uploaded photos strictly session-only in memory  
**Testing**: Vitest + `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom` + `jsdom`  
**Target Platform**: Modern desktop & mobile web browsers (`360px`–`1440px+`), hosted on Cloudflare Pages (`dist/`)  
**Project Type**: Single-page web application (frontend-only SPA)  
**Performance Goals**: Instant profile validation, <2s room join validation/error feedback, compact `128x128` square cropped photo data URLs  
**Constraints**: Zero paid API keys; max 25 players per lobby; 6-digit numeric party codes; `1–16` trimmed player name; host-editable vs joiner view-only Party Settings; Cosmic 16-Bit Pixel Art aesthetic; zero horizontal overflow across `360px`–`1440px+`  
**Scale/Scope**: Extends Epic 1 SPA with 2 Zustand stores (`usePlayerStore`, `useLobbyStore`), 1 realtime service (`realtime.ts`), 1 image utility (`avatarImage.ts`), 4 new UI components (`PixelAvatars`, `AvatarDisplay`, `ProfilePartyModal`, `PartySettingsPanel`), 2 screens (`LobbyScreen`, `SoloEntryScreen`), and comprehensive Vitest test coverage

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitution Rule | Status | Verification / Notes |
|-------------------|--------|----------------------|
| **I. Zero Paid API Keys (NON-NEGOTIABLE)** | PASS | 100% local avatar rendering, client-side photo cropping, and Supabase Free Tier / local fallback only. |
| **II. Authentic Cosmic Pixel-Art Aesthetic** | PASS | Follows Screen 2 & Screen 3 blueprints in `design_system_specification.md`: stepped pixel borders, `Press Start 2P` + `Silkscreen`, pixelated 16×16 SVG avatars, `Sky Glow` / `Ghost Cyan` buttons, code pill bar. |
| **III. Host-Driven, View-Only Multiplayer** | PASS | Host receives `HOST` badge and editable `PARTY SETTINGS`; non-host joiners enter in locked view-only settings mode. |
| **IV. Mobile-First & Responsive Design** | PASS | Modal scrolls cleanly on narrow phones (`360px`); Lobby switches from 2-column (`65% / 35%`) desktop layout to single-column mobile stack with zero horizontal overflow. |
| **Tech Stack Standards** | PASS | React 18+, Vite, TypeScript (`strict: true`), Tailwind CSS, Framer Motion, Zustand (`usePlayerStore`, `useLobbyStore`), Supabase Realtime Free Tier with no custom backend. |
| **Coding & Architecture Rules** | PASS | Clean separation (`src/components/`, `src/pages/`, `src/services/realtime.ts`, `src/store/`, `src/types/game.ts`); name trimming & sanitization; `max 25` players & `6-digit numeric` codes; copy-feedback timer cleaned on unmount; zero Hangman scaffolding. |
| **Quality Gates** | PASS | `npm test` + `npm run build` zero-error check + multi-tab & responsive verification. |

*Post-Phase 1 Re-Check*: All design artifacts (`research.md`, `data-model.md`, `contracts/profile-party-entry.md`, `quickstart.md`) pass every Constitution gate with zero violations.

## Project Structure

### Documentation (this feature)

```text
specs/002-player-profile-party-entry/
├── plan.md                             # This file (/speckit-plan command output)
├── research.md                         # Phase 0 output (/speckit-plan command)
├── data-model.md                       # Phase 1 output (/speckit-plan command)
├── quickstart.md                       # Phase 1 output (/speckit-plan command)
├── contracts/
│   └── profile-party-entry.md          # Phase 1 store, service & UI contracts
├── checklists/
│   └── requirements.md                 # Spec quality checklist
└── tasks.md                            # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
.env.example                            # Documents optional VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY for live Supabase Realtime
src/
├── App.tsx                             # Switches between LandingScreen, LobbyScreen, SoloEntryScreen
├── types/
│   └── game.ts                         # Adds PresetAvatarId, Player, PartySettings, PartyLobby, JoinPartyResult, AppScreen
├── utils/
│   └── avatarImage.ts                  # Validates image MIME/size (<=5MB) & center-crops to 128x128 square data URL
├── services/
│   └── realtime.ts                     # RoomService (Supabase Realtime when env vars set + local multi-tab fallback)
├── store/
│   ├── useNavigationStore.ts           # Adds activeScreen ('landing' | 'lobby' | 'solo-1v1') & setActiveScreen
│   ├── usePlayerStore.ts               # Player profile state + localStorage persistence for name & preset avatar
│   └── useLobbyStore.ts                # Party lobby state, createParty, joinParty, updateSettings, leaveLobby
├── components/
│   ├── PixelAvatars.tsx                # 5 crisp 16x16 SVG pixel avatars (Astronaut, Wizard, Robot, Explorer, Cat)
│   ├── AvatarDisplay.tsx               # Reusable square pixelated avatar renderer (preset or uploaded photo)
│   ├── ProfilePartyModal.tsx           # Floating modal replacing & deleting EntryHandoffModal.tsx (Create/Join tabs, avatar picker, photo upload, name input, 6-digit code)
│   ├── PartySettingsPanel.tsx          # Host-editable / joiner view-only settings panel (15/30/45/60s, ON/OFF, 25/50/100%)
│   └── QuickJoinBar.tsx                # Fixes raw maxLength={6} paste truncation (Epic 1 convergence F1)
└── pages/
    ├── LandingScreen.tsx               # Renders ProfilePartyModal instead of EntryHandoffModal
    ├── LobbyScreen.tsx                 # Top bar (< BACK, copyable PARTY CODE, X/25 PLAYERS), player roster + HOST badge, PartySettingsPanel
    └── SoloEntryScreen.tsx             # 1v1 vs CPU profile confirmation & staging screen with < BACK button
tests/
├── LandingScreen.test.tsx              # Updated for ProfilePartyModal + clipboard paste 849-201 test
└── ProfilePartyEntry.test.tsx          # Comprehensive tests for US-2.1, US-2.2, US-2.3, edge cases, and persistence
```

**Structure Decision**: Continues the single-project Vite SPA layout established in Epic 1 and
prescribed by `.specify/memory/constitution.md`.

## Complexity Tracking

> No Constitution Check violations. No complexity exceptions required.
