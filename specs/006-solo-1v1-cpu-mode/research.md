# Research & Technical Decisions: 1v1 vs CPU Mode

**Feature**: `006-solo-1v1-cpu-mode`  
**Date**: 2026-12-20

## 1. Pure Local Keyword-Matching CPU Engine (`src/engine/cpuEngine.ts`)

- **Decision**: Implement `src/engine/cpuEngine.ts` (zero React imports, zero network calls) with
  a 6-theme keyword classifier (`cosmic`, `mystery`, `magic`, `tech`, `comedy`, `adventure`) and
  curated continuation templates (both word-weaving templates for `{word}` and standalone
  continuation templates), avoiding back-to-back template repetition via `usedTemplateIds`.
- **Rationale**: Satisfies Constitution Principle I (Zero Paid API Keys) and Coding Rules
  (`src/engine/cpuEngine.ts`), delivers contextually relevant and playful responses in <1ms, and
  supports injectable `rng` for 100% deterministic unit tests.
- **Alternatives Considered**:
  - Calling an external LLM API: Strictly forbidden by Constitution Principle I.
  - Purely random uncontextual sentences: Less engaging than keyword-matched thematic responses.

## 2. Competitive CPU Balance (~80% Word Usage) & Fixed Turn Order

- **Decision**: Enforce `[human.id, CPU_PLAYER_ID]` turn order in every 1v1 round (per Clarifications
  Q1) and give `StoryBot CPU` an 80% probability (`rng() < 0.8`) to accept and incorporate a rolled
  vocabulary word (`+5 PTS`) vs 20% probability to skip it (`-2 PTS`) (per Clarifications Q2).
- **Rationale**: Ensures the human player always steers the story first, watches `StoryBot CPU`
  react directly to their line, and has a fair, exciting chance to outscore the CPU.

## 3. Unmount-Safe CPU Thinking Delay

- **Decision**: Execute `StoryBot CPU`'s turn inside a `useEffect` in `GameplayScreen.tsx` using a
  `1000ms` `setTimeout` while rendering a `"STORYBOT CPU IS THINKING..."` status bar (hiding
  manual Host Console inputs during CPU turns), with `clearTimeout` in the effect cleanup.
- **Rationale**: Feels natural and readable on screen without blocking the UI thread, and prevents
  stray state mutations if the user exits to Landing mid-turn.
