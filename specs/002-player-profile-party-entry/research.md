# Research & Technical Decisions: Player Profile & Party Entry

**Feature**: `002-player-profile-party-entry`  
**Date**: 2026-12-20

## 1. Built-In Pixel Avatars (Zero External Assets)

- **Decision**: Author 5 crisp 16×16 grid inline SVG pixel-art avatars (`astronaut`, `wizard`,
  `robot`, `explorer`, `cat`) in `src/components/PixelAvatars.tsx` styled with `image-rendering:
  pixelated;` and the Cosmic 16-Bit color palette (`#0A132C`, `#38BDF8`, `#7CC8FF`, `#4ADE80`,
  `#FACC15`, `#F87171`, `#FFFFFF`).
- **Rationale**: Zero network requests, instant rendering, sharp scaling at any DPR, and 100%
  faithful to the Cosmic 16-Bit Pixel Art design system without managing external PNG sprite sheets.
- **Alternatives Considered**:
  - External PNG sprites in `public/`: Rejected due to extra asset loading and potential blur
    without careful nearest-neighbor scaling.
  - Emoji characters: Rejected because emojis vary wildly across OSes and violate Principle II
    (Authentic Cosmic Pixel-Art Aesthetic).

## 2. Client-Side Square Photo Upload & Auto-Crop

- **Decision**: Implement `src/utils/avatarImage.ts` to validate uploaded files (accepted image MIME
  types `image/png`, `image/jpeg`, `image/webp`, `image/gif`; max size `5 * 1024 * 1024` bytes) and
  center-crop + scale the image to a `128x128` square JPEG/PNG data URL via an offscreen `<canvas>`
  (`FileReader` + `Image`), falling back cleanly to the raw data URL when canvas 2D context is
  unavailable (e.g., jsdom tests).
- **Rationale**: Guarantees non-distorted square avatars across lobby rosters and timelines, keeps
  payloads compact for realtime broadcasts, requires zero cloud storage or paid APIs, and degrades
  cleanly in headless test environments.
- **Alternatives Considered**:
  - CSS `object-cover` on raw multi-megabyte data URLs: Rejected because raw multi-MB base64 strings
    exceed realtime broadcast payload limits and slow down rendering.
  - Cloud image hosting (Supabase Storage / S3): Rejected to avoid storage buckets, auth rules, and
    cleanup complexity for ephemeral party sessions.

## 3. Profile Persistence (`usePlayerStore`)

- **Decision**: Create `src/store/usePlayerStore.ts` (Zustand) storing `id` (session UUID),
  `name`, `avatarType` (`'preset' | 'uploaded'`), `presetAvatarId` (default `'astronaut'`), and
  `uploadedAvatarDataUrl`. Persist only `name` and `presetAvatarId` to `localStorage` under
  `storyverse:profile`; keep `uploadedAvatarDataUrl` strictly in memory for the current session.
- **Rationale**: Matches Clarifications Q3 (Option A) and `.specify/memory/constitution.md`'s
  prescribed `usePlayerStore` store name while avoiding `localStorage` quota errors from large image
  data URLs.
- **Alternatives Considered**:
  - Persisting uploaded photos in `localStorage`: Rejected per Q3 (risk of quota exceeded).
  - Pure in-memory state: Rejected per Q3 (forces repeat typing on reload).

## 4. Realtime Room Service with Automatic Local Multi-Tab Fallback

- **Decision**: Implement `src/services/realtime.ts` with a clean `RoomService` interface
  (`createParty`, `joinParty`, `leaveParty`, `updateSettings`, `subscribeRoom`) backed by:
  1. **Supabase Realtime** (`@supabase/supabase-js` Broadcast + Presence) when `VITE_SUPABASE_URL`
     and `VITE_SUPABASE_ANON_KEY` are present in `import.meta.env`.
  2. **Browser-Local Multi-Tab Transport** (`localStorage` room registry + `BroadcastChannel`
     notifications) automatically selected when Supabase env vars are absent.
- **Rationale**: Matches Clarifications Q1 (Option A) and `.specify/memory/constitution.md`'s
  Supabase Realtime Free Tier architecture while allowing immediate multi-tab Create/Join testing
  and 100% deterministic unit/integration tests without requiring live Supabase credentials.
- **Alternatives Considered**:
  - Custom WebSocket/Express server: Explicitly forbidden by `.specify/memory/constitution.md`.
  - Requiring Supabase env vars unconditionally: Rejected per Q1 (blocks local testing before
    Supabase project setup).

## 5. Screen Navigation & Modal Replacement

- **Decision**: Replace Epic 1's `EntryHandoffModal` placeholder with `ProfilePartyModal` inside
  `PixelModal`, and extend `useNavigationStore` with `activeScreen: 'landing' | 'lobby' | 'solo-1v1'`
  so `App.tsx` renders `LandingScreen`, `LobbyScreen`, or `SoloEntryScreen` cleanly without adding
  heavy client-side router dependencies.
- **Rationale**: Keeps navigation lightweight, instant, and SPA-friendly on Cloudflare Pages while
  preserving `LandingScreen`'s floating modal UX from `design_system_specification.md`.
- **Alternatives Considered**:
  - Adding `react-router-dom`: Unnecessary for a modal-driven game-phase SPA where `GamePhase` /
    `activeScreen` state governs views.
