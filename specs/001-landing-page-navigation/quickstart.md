# Quickstart Validation Guide: Landing Page & Navigation

**Feature**: `001-landing-page-navigation`  
**Date**: 2026-12-20

## Prerequisites

- Node.js 18+ and npm installed.
- Dependencies installed from repository root:
  ```powershell
  npm install
  ```

## Automated Validation Commands

1. **Run unit & component integration tests**:
   ```powershell
   npm test
   ```
   Expected: All Epic 1 tests pass (game selection tabs, locked Hangman toast + deduplication,
   mode buttons, quick-join code sanitization/validation/submit, modal handoff, reduced-motion
   support).

2. **Verify TypeScript strictness and production build**:
   ```powershell
   npm run build
   ```
   Expected: Exits with code `0`, zero TypeScript errors (`strict: true`), and produces `dist/`.

## Manual Browser Validation Scenarios

Start the local dev server (`npm run dev`) and open the URL in a browser:

1. **Top Navigation & Locked Hangman Tab (US-1.1)**
   - Confirm `STORYVERSE` logo (left), `Complete the Story` active glowing cyan tab + `Hangman`
     muted tab with pixel padlock & `PHASE 2` badge (center), and `PLAY NOW` button (right).
   - Click `Hangman` once → `"Coming in Phase 2!"` retro toast appears immediately and auto-dismisses
     after ~2.8s; `Complete the Story` remains active.
   - Click `Hangman` 3 times rapidly → only a single toast is visible (no stacking).
   - Click `PLAY NOW` → floating cosmic entry modal opens in `GROUP PARTY` mode; close it via
     `BACK` or `Escape`.

2. **Hero Mode Selection (US-1.2)**
   - Confirm `LEVEL UP YOUR VOCABULARY` eyebrow, `COMPLETE THE STORY` uppercase pixel headline,
     subtitle, and `1v1 VS CPU` + `GROUP PARTY [MAX 25]` buttons over the glowing portal starfield.
   - Click `1v1 VS CPU` → entry modal opens showing `1v1 VS CPU` mode.
   - Click `GROUP PARTY` → entry modal opens showing `GROUP PARTY` mode.

3. **Quick-Join 6-Digit Code Bar (US-1.2 & Edge Cases)**
   - Enter `123` and click `JOIN` (or press `Enter`) → inline validation error appears; modal does
     not open.
   - Paste `849-201` into the code input → input normalizes to `849201` without auto-submitting.
   - Click `JOIN` (or press `Enter`) → entry modal opens in `JOIN PARTY` mode with `849201`
     pre-filled.

4. **Responsive & Accessibility Checks (US-1.3)**
   - Inspect at `1280px` (desktop), `390px` (mobile), and `360px` (narrow mobile) → zero horizontal
     overflow (`document.documentElement.scrollWidth <= window.innerWidth`), crisp pixel borders,
     readable typography, and clean corner star-bullet (`★`) reflow.
   - Enable `prefers-reduced-motion: reduce` in DevTools → starfield twinkle and decorative portal
     animations pause cleanly.
   - Tab through all controls using keyboard only → visible focus indicators on every control.
