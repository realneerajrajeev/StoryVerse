# Tasks: 1v1 vs CPU Mode

**Input**: Design documents from `/specs/006-solo-1v1-cpu-mode/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/solo-cpu-mode.md, quickstart.md

**Tests**: Unit and integration tests are included in `tests/SoloCpuMode.test.tsx` to verify both the local `cpuEngine.ts` and the end-to-end 1v1 vs CPU gameplay loop.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

## Path Conventions

- Single-project Vite SPA at repository root: `src/` and `tests/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify the existing Epic 1–5 workspace is clean before adding Epic 6 modules (no new npm dependencies required).

- [x] T001 Confirm Epic 5 baseline (`src/engine/turnEngine.ts`, `src/store/useGameStore.ts`, `src/pages/SoloEntryScreen.tsx`, `src/pages/GameplayScreen.tsx`) compiles cleanly with zero new packages needed

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core pure-TypeScript CPU engine and Zustand solo store state that MUST be in place before wiring the 1v1 UI screens.

**CRITICAL**: No UI story work can begin until this phase is complete.

- [X] T002 Create pure-TypeScript local CPU engine (`CPU_PLAYER_ID`, `StoryTheme`, `CpuResponseInput`, `CpuResponseResult`, `createCpuOpponent`, `detectStoryTheme`, `generateCpuResponse` with 6 theme pools: `cosmic`, `mystery`, `magic`, `tech`, `comedy`, `adventure`, ~80% word-usage weaving passing `containsTargetWord` and ~20% skip, template non-repetition via `usedTemplateIds`, and empty-context fallback; zero React imports) in `src/engine/cpuEngine.ts`
- [X] T003 Update `src/store/useGameStore.ts` to include `createCpuOpponent()` as player 2 in `soloPlayers`, add `usedCpuTemplateIds: string[]`, `updateSoloSettings(partial: Partial<PartySettings>)`, `recordCpuTemplateUsed(templateId: string)`, reset `usedCpuTemplateIds` in `resetGame`, and enforce fixed `[human.id, CPU_PLAYER_ID]` turn order in `resolveSoloVote` and solo next-round initialization

**Checkpoint**: Foundation ready — `src/engine/cpuEngine.ts` and `src/store/useGameStore.ts` support 1v1 vs CPU rounds with deterministic Turn 1 Human / Turn 2 CPU ordering.

---

## Phase 3: User Story 1 - Solo Practice Loop Against Local StoryBot CPU (Priority: P1) 🎯 MVP

**Goal**: Enable a solo player to configure 1v1 practice settings, play Turn 1 against `StoryBot CPU`, watch `StoryBot CPU` automatically think (~1s) and commit a scored response on Turn 2, and choose `NEXT ROUND` or `END & SCORE STORY` into `ResultsScreen`.

**Independent Test**: Click `1v1 VS CPU` on the landing page, enter a name, adjust settings on `SoloEntryScreen`, complete the 5-second opening vote, submit a human turn, observe `"STORYBOT CPU IS THINKING..."` hide manual controls and automatically append a scored CPU commit to the Git-commit timeline, then click `NEXT ROUND` (verifying Round 2 starts with human Turn 1 and cumulative scores preserved) and `END & SCORE STORY` (verifying `ResultsScreen` shows both players' standings and full story).

### Implementation for User Story 1

- [X] T004 [P] [US1] Embed `<PartySettingsPanel settings={soloSettings} isHost={true} onChange={updateSoloSettings} />` in `src/pages/SoloEntryScreen.tsx` so solo players can adjust `Turn Timer`, `Random Word Generator`, and `Word Spawn Chance` before clicking `START OPENING VOTE`
- [X] T005 [US1] Update `src/pages/GameplayScreen.tsx` to detect `isCpuTurn = isSolo && currentPlayer?.id === CPU_PLAYER_ID`, render `<aside data-testid="cpu-thinking-bar">` with `"STORYBOT CPU IS THINKING..."` (hiding `<HostConsole />` during CPU's turn), run an unmount-safe `1000ms` timeout that invokes `generateCpuResponse`, records `templateId`, scores with `scoreTurn` (`+5`/`-2`/`+3`), appends the commit via `submitTurnCommit`, preserves `[human.id, CPU_PLAYER_ID]` order on solo `NEXT ROUND`, and also displays a live read-only countdown timer inside the non-host `VIEW-ONLY` bar (closing Epic 5 `T016`)
- [X] T006 [US1] Create integration tests in `tests/SoloCpuMode.test.tsx` covering: solo staging settings panel (`SoloEntryScreen`), full 1v1 loop (human Turn 1 → `"STORYBOT CPU IS THINKING..."` hides manual controls → automatic Turn 2 CPU commit & score → `ROUND 1 COMPLETE!`), `NEXT ROUND` preserving cumulative scores and human Turn 1 order, `END & SCORE STORY` advancing to `ResultsScreen` with both players, and clean timer cancellation on unmount mid-thinking

**Checkpoint**: User Story 1 is fully functional and independently testable end-to-end.

---

## Phase 4: User Story 2 - Local Keyword-Matching CPU Engine & Zero-API Reliability (Priority: P2)

**Goal**: Verify `src/engine/cpuEngine.ts` produces contextually matched, varied, grammatical sentences across all 6 themes, weaves assigned vocabulary words as whole words (~80% rate) or skips (~20% rate), avoids back-to-back template repetition, and falls back gracefully on empty/unmatched text with zero external network calls.

**Independent Test**: Run pure unit tests against `detectStoryTheme` and `generateCpuResponse` with seeded `rng` values across all 6 themes, assigned vocabulary words, empty strings, and consecutive turns.

### Tests & Verification for User Story 2

- [X] T007 [US2] Add comprehensive unit tests for `src/engine/cpuEngine.ts` in `tests/SoloCpuMode.test.tsx` verifying: `createCpuOpponent()` shape (`id: 'cpu-storybot'`, `avatarValue: 'robot'`), `detectStoryTheme` keyword matching across all 6 themes (`cosmic`, `mystery`, `magic`, `tech`, `comedy`, `adventure`) plus default fallback, `generateCpuResponse` word-weaving (`rng = () => 0.1` passes `containsTargetWord(result.sentence, assignedWord) === true` and `usedWord === true`), ~20% skip branch (`rng = () => 0.9` returns `usedWord === false`), empty/timed-out `previousSentence` fallback to `openingSentence`, and non-repeating `templateId` across consecutive calls

**Checkpoint**: Both User Story 1 and User Story 2 are independently verified and 100% browser-local.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Full test suite, TypeScript strictness, production build, and quickstart validation.

- [X] T008 Run full test suite (`npm test`) and production build (`npm run build`) to verify zero TypeScript, Vite, or test regressions across Epics 1–6, and validate responsive layout and zero-API compliance per `specs/006-solo-1v1-cpu-mode/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Already verified against Epic 5 baseline (`T001`).
- **Phase 2 (Foundational)**: `T002` (`cpuEngine.ts`) → `T003` (`useGameStore.ts` imports `createCpuOpponent` and `CPU_PLAYER_ID` from `cpuEngine.ts`).
- **Phase 3 (User Story 1)**: Depends on Phase 2 completion. `T004` (`SoloEntryScreen.tsx`) and `T005` (`GameplayScreen.tsx`) can run in parallel (`[P]` on `T004`), followed by `T006` (`tests/SoloCpuMode.test.tsx`).
- **Phase 4 (User Story 2)**: Depends on `T002` (can run in parallel with Phase 3 or immediately after `T006` since both append to `tests/SoloCpuMode.test.tsx`).
- **Phase 5 (Polish)**: Depends on Phases 3 and 4 completion (`T008`).

### Parallel Opportunities

- `T004` (`src/pages/SoloEntryScreen.tsx`) and `T005` (`src/pages/GameplayScreen.tsx`) touch different files and can be implemented in parallel once `T003` is done.

---

## Implementation Strategy

### MVP First (User Story 1)

1. Complete Phase 2 (`T002` → `T003`) to establish the pure local CPU engine and 1v1 store state.
2. Complete Phase 3 (`T004`, `T005`, `T006`) for the full interactive 1v1 vs CPU loop.
3. Complete Phase 4 (`T007`) to lock down theme matching, ~80%/~20% word usage, fallback, and non-repetition guarantees.
4. Complete Phase 5 (`T008`) to verify `npm test` and `npm run build` pass cleanly.
