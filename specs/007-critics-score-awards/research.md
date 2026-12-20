# Research & Technical Decisions: Critics Score, Best Line & Winner Awards

**Feature**: `007-critics-score-awards`  
**Date**: 2026-12-20

## 1. Local Heuristic Critics Score Engine (`src/engine/criticEngine.ts`)

- **Decision**: Implement a 100% browser-local, deterministic heuristic evaluator in `src/engine/criticEngine.ts` with zero React imports and zero external network/API calls.
- **Rationale**: Satisfies Constitution Principle I (Zero Paid API Keys), guarantees identical Critics Score, Best Story Line, and Winner across all connected multiplayer clients in Group Party mode without extra Realtime broadcasts, and enables exact deterministic unit tests.
- **Scoring Breakdown**:
  - **Sentence Score (`0`–`100`)**:
    - Pacing (`0`–`30`): rewards complete thoughts in the 8–22 word sweet spot (shorter fragments get partial credit; very long run-ons taper gently).
    - Vocabulary richness (`0`–`30`): ratio of unique words + bonus for longer descriptive words (`length >= 6`).
    - Random vocabulary word mastery (`0`–`25`): full `+25` bonus when `commit.wordUsed === true`.
    - Expressiveness & punctuation (`0`–`15`): rewards terminal punctuation (`.`, `!`, `?`), expressive marks (`!`, `?`, `—`, `"`), and internal rhythm (commas/clauses).
  - **Critics Score (`1.0`–`10.0`, 1 decimal)**:
    - Weighted composite of average vocabulary richness, random word usage percentage (or neutral baseline when no words were rolled), average sentence pacing, and expressiveness.
    - Empty/all-timed-out matches gracefully score `2.0 / 10` with a humorous empty-story critic quote.
  - **Half-Star Rating**: `Math.round((criticsScore / 2) * 2) / 2` clamped to `[0.5, 5.0]` so `7.4 / 10` → `3.5` stars, rendered as crisp full/half/empty pixel SVG stars.
- **Alternatives Considered**:
  - Calling an external LLM API for critic reviews → Rejected (violates Constitution Principle I).
  - Random critic quotes → Rejected (non-deterministic across multiplayer clients viewing the same finished story).

## 2. Tie-Breaker Winner Logic

- **Decision**: Highest cumulative `player.points` wins outright. When 2+ players tie for first place (including 0–0 or all-equal totals), inspect every valid commit authored by the tied players and crown the tied player with the highest single-line `scoreSentence(commit)` score, surfacing an explicit tie-breaker note on the Winner Crown Card. If none of the tied players submitted a valid line, fall back deterministically to the first tied player in roster order.
- **Rationale**: Directly fulfills `US-7.1` Acceptance Criteria and handles edge cases cleanly with zero `undefined` states.

## 3. Falling Pixel Star Celebration & Reduced Motion

- **Decision**: Render a lightweight CSS-animated `<CelebrationStars />` overlay using pure CSS `@keyframes` on `#38BDF8`, `#7CC8FF`, `#FACC15`, and `#FFFFFF` pixel squares, disabled automatically via `@media (prefers-reduced-motion: reduce)`.
- **Rationale**: Matches `design_system_specification.md` Section 4.6 & Section 5 with near-zero CPU cost and full accessibility compliance.

## 4. Copy Full Story & Play Again

- **Decision**: Format the full story via `formatFullStoryForCopy()` and copy with `navigator.clipboard.writeText(...)` inside a `try/catch` block showing inline `COPIED!` feedback (or `"COPY FAILED — SELECT STORY TEXT ABOVE"` if clipboard is unavailable). `PLAY AGAIN` resets game state and routes solo players to `'solo-1v1'` (preserving profile) and Group Party players to `'landing'` (after leaving the finished lobby).
- **Rationale**: Satisfies `FR-005` and clarified `FR-006` with zero residual state or unhandled promise rejections.
