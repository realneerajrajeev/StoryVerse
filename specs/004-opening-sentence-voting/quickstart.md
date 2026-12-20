# Quickstart Validation Guide: Opening Sentence Voting

**Feature**: `004-opening-sentence-voting`  
**Date**: 2026-12-20

## Automated Validation Commands

1. **Run all tests (Epics 1–4)**:
   ```powershell
   npm test
   ```
   Expected: All tests pass, including starter bank (>=20 unique sentences), 4-option deal,
   1-vote-per-player switching, full 5-second countdown (no early termination), lock at `00:00`,
   host tie-breaking (including 0-vote ties), `1200ms` winner reveal pause, auto-transition to
   `GameplayScreen` with pinned winning sentence, and solo 1v1 voting flow.

2. **Verify TypeScript strictness and production build**:
   ```powershell
   npm run build
   ```
   Expected: Exits with code `0` and produces `dist/`.

## Manual Browser Validation (`npm run dev`)

1. **Group Party 2-Tab Vote**:
   - Create a lobby in Tab 1, join in Tab 2, click `READY UP` on both, click `START GAME` in Tab 1.
   - Verify both tabs show the exact same 4 starter sentences and `00:05` depleting pixel bar.
   - Vote on Option A in Tab 1 and Option B in Tab 2 → live vote badges update across both tabs.
   - Wait for `00:00` → tie-breaker highlights `"TIE-BREAKER WINNER!"` for ~1.2s, then both tabs
     advance to `GameplayScreen` with the identical pinned opening sentence.
2. **Solo 1v1 Vote**:
   - Click `1v1 VS CPU`, enter name, click `START 1V1`, click `START OPENING VOTE`.
   - Select one of the 4 starters during the 5-second countdown → advances to `GameplayScreen` with
     that exact starter pinned at the top.
