# Quickstart Validation Guide: Lobby & Party Settings

**Feature**: `003-lobby-party-settings`  
**Date**: 2026-12-20

## Automated Validation Commands

1. **Run all tests (Epics 1, 2, and 3)**:
   ```powershell
   npm test
   ```
   Expected: All tests pass, including host-only settings editing, Random Word `OFF` dimming
   `Word Spawn Chance` while preserving value, settings changes preserving `READY` states,
   `READY UP` / `UNREADY` toggling, `START GAME` disabled for 1 player or unready players,
   `START GAME` unlocking at 100% ready (`>= 2` players), simultaneous transition to `VotingScreen`,
   late-joiner rejection after start, and host transfer on host leave.

2. **Verify TypeScript strictness and production build**:
   ```powershell
   npm run build
   ```
   Expected: Exits with code `0` and produces `dist/`.

## Manual 2-Tab Browser Validation (`npm run dev`)

1. **Tab 1 (Host)**: Click `GROUP PARTY`, enter a name, click `ENTER LOBBY`.
   - Confirm `START GAME` is disabled with `"Need at least 2 players to start."` even after clicking
     `READY UP`.
   - Toggle `Turn Timer` to `45s` and `Random Word Generator` to `OFF` → confirm `Word Spawn Chance`
     dims and disables; toggle back `ON` → `100%` is preserved.
2. **Tab 2 (Joiner)**: Join Tab 1's 6-digit code.
   - Confirm Tab 2 sees `45s` live with all `PARTY SETTINGS` locked (`VIEW-ONLY`), sees `READY UP`
     (no `START GAME`), and Tab 1's `START GAME` remains disabled (`"Waiting for 1 player to ready up."`).
3. **All Ready & Start**: Click `READY UP` in Tab 2 → confirm `2 / 2 READY` and `START GAME`
   unlocks in Tab 1. Click `START GAME` → both tabs transition simultaneously to `VotingScreen`.
4. **Late Join Guard**: In Tab 3, attempt to join the same 6-digit code → rejected with
   `"This party's game has already started."`

## Live Cross-Device Supabase Realtime Validation (Optional — when env vars are provisioned)

- Automated Vitest tests (`T005`, `T008`) and the 2-tab walkthrough above run against the
  zero-config local `localStorage` + `BroadcastChannel` transport in `src/services/realtime.ts`.
- To verify live cross-device sync over Supabase Realtime Broadcast/Presence, copy `.env.example`
  to `.env` (or configure environment variables in Cloudflare Pages) with `VITE_SUPABASE_URL` and
  `VITE_SUPABASE_ANON_KEY`, restart `npm run dev`, and repeat steps 1–4 across two separate devices
  to confirm live settings propagation, `READY UP`/`UNREADY` sync, and simultaneous transition to
  `VotingScreen`.
