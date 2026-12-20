# Quickstart Validation Guide: 1v1 vs CPU Mode

**Feature**: `006-solo-1v1-cpu-mode`  
**Date**: 2026-12-20

## Automated Validation Commands

1. **Run all tests (Epics 1–6)**:
   ```powershell
   npm test
   ```
   Expected: All tests pass, including `cpuEngine.ts` (theme keyword matching, ~80% word-weaving
   passing `\bword\b` check, ~20% skip path, empty-context fallback, template non-repetition), solo
   settings editing on `SoloEntryScreen`, full 1v1 loop (human turn → `"STORYBOT CPU IS THINKING..."`
   → automatic CPU commit & points → `NEXT ROUND` → `END & SCORE STORY` → `ResultsScreen`), and
   unmount timer cancellation.

2. **Verify TypeScript strictness and production build**:
   ```powershell
   npm run build
   ```
   Expected: Exits with code `0` and produces `dist/`.

## Manual Browser Validation (`npm run dev`)

1. Click `1v1 VS CPU`, enter your name, adjust `Turn Timer` or `Word Spawn Chance` on the staging
   screen, and click `START OPENING VOTE`.
2. Vote during the 5-second countdown → enter Active Gameplay.
3. Play Turn 1 (Accept/Skip word + Text/Voice submit) → observe `"STORYBOT CPU IS THINKING..."`
   for ~1s, followed by `StoryBot CPU`'s thematic continuation popping onto the Git-commit timeline
   with its Robot avatar and points badge.
4. Click `NEXT ROUND` for Round 2 or `END & SCORE STORY` to view final standings in `ResultsScreen`.
