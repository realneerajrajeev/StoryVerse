# Quickstart Validation Guide: Core Gameplay — Git-Commit Story & Host Console

**Feature**: `005-core-gameplay-host-console`  
**Date**: 2026-12-20

## Automated Validation Commands

1. **Run all tests (Epics 1–5)**:
   ```powershell
   npm test
   ```
   Expected: All tests pass, including `turnEngine.ts` (48+ local words, non-repeating turn order,
   whole-word `\bword\b` regex matching, all 4 scoring tiers `+5`/`+3`/`0`/`-2`, negative cumulative
   score totals), `GameplayScreen` Host Console (`ACCEPT WORD`, `SKIP WORD`, Text Mode submit,
   Voice Mode fallback & mock `SpeechRecognition` start/end, timeout `0 PTS`, `CommitTimeline` cyan
   word highlighting, `NEXT ROUND` reshuffle preserving cumulative scores, `END & SCORE STORY` →
   `ResultsScreen`), and strict non-host `VIEW-ONLY` isolation.

2. **Verify TypeScript strictness and production build**:
   ```powershell
   npm run build
   ```
   Expected: Exits with code `0` and produces `dist/`.

## Manual 2-Tab Browser Validation (`npm run dev`)

1. Start a 2-player Group Party (Tab 1 Host, Tab 2 Non-Host) and complete the 5-second opening vote.
2. Verify Tab 2 shows the pinned opening sentence, active speaker, rolled word, countdown, live
   scores, and a `VIEW-ONLY` bar with zero input controls.
3. In Tab 1 (Host), click `ACCEPT WORD`, type a sentence containing the word, and press `Enter` →
   both tabs immediately render the new Git-commit node with `+5 PTS` and the word highlighted in
   cyan.
4. Complete Turn 2 via `SKIP WORD (PENALTY)` or Text/Voice Mode → verify Round-End shows
   `NEXT ROUND` and `END & SCORE STORY` on Tab 1 only; click `NEXT ROUND` to confirm Round 2
   reshuffles while preserving points, then `END & SCORE STORY` to advance both tabs to
   `ResultsScreen`.
