# Quickstart Validation Guide: Critics Score, Best Line & Winner Awards

**Feature**: `007-critics-score-awards`  
**Date**: 2026-12-20

## Prerequisites
- Node.js 18+ and project dependencies installed (`npm install`).

## Automated Verification
1. Run the full test suite (including `tests/CriticsScoreAwards.test.tsx`):
   ```powershell
   npm test
   ```
   Expected: All test files (Epics 1–7) pass with 0 failures.
2. Run TypeScript strict type-checking and Vite production build:
   ```powershell
   npm run build
   ```
   Expected: `tsc --noEmit` and `vite build` exit with code `0` and produce `dist/`.

## Manual Browser Verification (`npm run dev`)
1. **1v1 vs CPU End-to-End**:
   - Play 1 round in `1v1 VS CPU` mode and click `END & SCORE STORY`.
   - Confirm falling pixel stars, `STORY COMPLETE!`, `X.X / 10` Critics Score, 5 pixel stars (with half-star precision), witty critic quote, Winner Crown Card, Best Story Line Award, leaderboard, and full story transcript.
   - Click `COPY FULL STORY` and verify clipboard contents and `COPIED!` confirmation.
   - Click `PLAY AGAIN` and verify clean return to `1v1 VS CPU` staging with profile preserved and 0 residual commits.
2. **Tie-Breaker & Group Party Flow**:
   - Finish a Group Party match where 2 players tie for first place; confirm the tied player with the highest-scoring Best Story Line is crowned Winner with an explicit tie-breaker note.
   - Click `PLAY AGAIN` and confirm clean return to Landing with lobby cleared.
3. **Responsive & Reduced Motion**:
   - Inspect at `390px` (mobile) and `1280px` (desktop): zero horizontal overflow; Winner & Best Line cards stack on mobile and sit side-by-side on desktop.
   - Enable `prefers-reduced-motion: reduce` in DevTools and confirm falling celebration stars stop animating.
