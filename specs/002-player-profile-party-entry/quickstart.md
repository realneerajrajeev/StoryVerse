# Quickstart Validation Guide: Player Profile & Party Entry

**Feature**: `002-player-profile-party-entry`  
**Date**: 2026-12-20

## Automated Validation Commands

1. **Run all unit & component integration tests**:
   ```powershell
   npm test
   ```
   Expected: All Epic 1 + Epic 2 tests pass (name trim/length validation, 5 built-in avatars,
   default avatar fallback, photo upload validation + square crop, `CREATE PARTY` 6-digit code +
   `HOST` badge + copy button + editable settings, `JOIN PARTY` pre-filled code + `NOT_FOUND` /
   `GAME_STARTED` / `LOBBY_FULL` guards + view-only settings, `1v1 VS CPU` entry, and `localStorage`
   profile persistence).

2. **Verify TypeScript strictness and production build**:
   ```powershell
   npm run build
   ```
   Expected: Exits with code `0`, zero TypeScript errors (`strict: true`), and produces `dist/`.

## Manual Browser Validation Scenarios

Start the local dev server (`npm run dev`):

1. **Profile Setup & Validation (US-2.1)**
   - Click `GROUP PARTY` → modal opens on `CREATE PARTY` tab.
   - Leave name blank or type spaces → `ENTER LOBBY` is disabled / shows inline validation.
   - Type >16 characters → capped at 16 with `16 / 16` counter.
   - Click each of the 5 pixel avatars (`Astronaut`, `Wizard`, `Robot`, `Explorer`, `Cat`) → square
     preview updates crisply.
   - Click `UPLOAD PHOTO` with an image → preview updates to a clean square crop; click a pixel
     avatar → switches back immediately.
   - Refresh the page → name and last built-in pixel avatar are remembered; uploaded photo is not
     persisted.

2. **Create Party & Host Lobby (US-2.2)**
   - Enter name on `CREATE PARTY` and click `ENTER LOBBY`.
   - Verify Lobby displays a 6-digit code (`XXX-XXX`), one-click copy button (`COPIED!` feedback),
     `1 / 25 PLAYERS`, `HOST` badge on your card, and editable Party Settings (`30s`, `ON`, `100%`).

3. **Join Party Multi-Tab & Guards (US-2.3)**
   - Open a second browser tab at the same URL.
   - Paste the host's 6-digit code (even hyphenated like `849-201`) into the landing Quick-Join bar
     and click `JOIN` → modal opens on `JOIN PARTY` with code pre-filled.
   - Enter a second player name and click `ENTER LOBBY` → joins the host's lobby (`2 / 25 PLAYERS`),
     both tabs show both players, and the joining tab's Party Settings controls are locked
     (`VIEW-ONLY`).
   - Try joining a nonexistent code (e.g., `999999`) → clear inline `"Party code not found"` error.

4. **1v1 vs CPU Entry**
   - From Landing, click `1v1 VS CPU` → modal hides Create/Join tabs, enter name, click `START 1V1`
     → transitions to the 1v1 staging screen with player avatar & name.

5. **Live Cross-Device Supabase Realtime Verification (Optional — when env vars are provisioned)**
   - Automated Vitest tests (`T016`, `T019`) and local multi-tab testing above run against the
     zero-config local `localStorage` + `BroadcastChannel` transport in `src/services/realtime.ts`.
   - To verify live cross-device sync, copy `.env.example` to `.env` (or configure environment
     variables in Cloudflare Pages) with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, restart
     `npm run dev`, create a party on Device A, and join using the 6-digit code from Device B to
     confirm live roster and view-only settings synchronization.
