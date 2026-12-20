---

description: "Actionable task list for Epic 5: Core Gameplay — Git-Commit Story & Host Console (US-5.1 to US-5.6)"
---

# Tasks: Core Gameplay — Git-Commit Story & Host Console

**Input**: Design documents from `/specs/005-core-gameplay-host-console/`

**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/core-gameplay.md`, `quickstart.md`

**Tests**: Vitest + React Testing Library tests are included per `plan.md` and `quickstart.md` to verify `turnEngine.ts`, all 4 scoring rules, Voice & Text Host Console, non-host `VIEW-ONLY` isolation, Git-commit timeline, and round progression.

**Organization**: Tasks are grouped by phase and user story to enable clean, traceable implementation.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`[US1]`, `[US2]`, `[US3]`, `[US4]`)
- Exact file paths included in every task description

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Extend shared TypeScript types for Epic 5.

- [X] T001 Extend `src/types/game.ts` with `VocabularyWord` (`id`, `word`, `difficulty`: `'easy' | 'medium' | 'hard'`, `definition`), `WordDecision` (`'accepted' | 'skipped' | 'none'`), `StoryCommit`, `GameplayPhase` (`'word-decision' | 'active-turn' | 'round-end' | 'finished'`), `GameplayState`, `'results'` in `AppScreen`, and optional `gameplay` on `PartyLobby`

---

## Phase 2: Foundational (Pure Turn Engine, Speech Wrapper, Realtime & Stores)

**Purpose**: Build the 100% local vocabulary bank, pure TypeScript turn/scoring engine, safe Web Speech API wrapper, and host-authoritative gameplay sync.

**⚠️ CRITICAL**: No UI work can begin until this phase is complete.

- [X] T002 [P] Create curated local vocabulary bank of 48 English words (`easy`, `medium`, `hard` with concise definitions; zero paid APIs) in `src/engine/vocabulary.json`
- [X] T003 Implement pure TypeScript turn & scoring engine (`getAllVocabularyWords`, `shuffleTurnOrder` with zero repeats per round, `rollVocabularyWord`, `containsTargetWord` using case-insensitive `\bword\b` regex, `scoreTurnSubmission` enforcing exact `+5`/`+3`/`0`/`-2` tiers with negative cumulative totals allowed, `createInitialGameplayState`, `advanceToNextTurnOrRoundEnd`, `startNextRoundState`, zero React imports) in `src/engine/turnEngine.ts`
- [X] T004 [P] Create browser-native Web Speech API wrapper (`isSpeechRecognitionSupported`, `createSpeechSession` handling `SpeechRecognition` / `webkitSpeechRecognition` with safe unmount stop/cleanup) in `src/utils/speechRecognition.ts`
- [X] T005 Extend `RoomService` in `src/services/realtime.ts` so `resolveVote` initializes `lobby.gameplay = createInitialGameplayState(lobby.players, lobby.settings)` and add `syncGameplay(code, hostId, gameplay, players)` broadcasting `room_state`
- [X] T006 [P] Extend `src/store/useLobbyStore.ts` with `syncGameplay(hostId, gameplay, players)` action
- [X] T007 [P] Extend `src/store/useGameStore.ts` with solo `soloGameplay` state (`initSoloGameplay`, `setSoloGameplay`, `soloPlayers`, `updateSoloPlayers`) initialized on `resolveSoloVote` so solo 1v1 shares the same turn engine

**Checkpoint**: Foundation ready — UI components and screens can now be built.

---

## Phase 3: User Story 1 & 2 - Git-Commit Timeline, View-Only Mode & Round Progression (Priority: P1) 🎯 MVP

**Goal**: Deliver the straight vertical glowing cyan Git-commit story timeline, strict non-host `VIEW-ONLY` screen, round/turn progress header, and Results staging shell.

**Independent Test**: Verify commits render along the vertical cyan line (avatar + name left, sentence with cyan highlighted word center, `+5`/`+3`/`0`/`-2` badge right), non-host screens render `VIEW-ONLY` with zero input/round buttons, and finishing a game advances all players to `ResultsScreen`.

### Implementation

- [X] T008 [P] [US1] Create `CommitTimeline` component rendering the straight glowing vertical cyan line (`#38BDF8`) with commit nodes (`●`), left `AvatarDisplay` + name, center sentence with safe `<mark>` cyan highlight on matched `assignedWord.word` (or `"Turn timed out — no sentence submitted."` when `timedOut`), and right color-coded points badge (`+5 PTS` mint, `+3 PTS` amber, `0 PTS` slate, `-2 PTS` coral) with Framer Motion `steps(6)` pop-in in `src/components/CommitTimeline.tsx`
- [X] T009 [P] [US2] Create `ResultsScreen` cosmic 16-bit staging shell displaying final ranked cumulative leaderboard, completed story commit transcript, and `< BACK TO LANDING` button in `src/pages/ResultsScreen.tsx`, and route `activeScreen === 'results'` in `src/App.tsx`

---

## Phase 4: User Story 3 & 4 - Random Word Challenge, Voice/Text Host Console & Gameplay Integration (Priority: P1)

**Goal**: Deliver the Host-only fixed bottom console (`ACCEPT WORD` / `SKIP WORD (PENALTY)`, immediate turn countdown with `<10s` amber warning, Voice Mode `START VOICE` / pulsing red `END VOICE` with Text fallback note, Text Mode `input` + `SUBMIT`/`Enter`, `NEXT ROUND` & `END & SCORE STORY`), integrated into `GameplayScreen.tsx`.

**Independent Test**: Verify rolled word Accept/Skip before timer starts, immediate countdown after decision, all 4 scoring tiers (`+5`/`+3`/`0`/`-2`), Text Mode submit & whitespace guard, Voice Mode start/stop & unsupported fallback note, timeout `0 PTS`, `NEXT ROUND` reshuffling while preserving cumulative scores, and `END & SCORE STORY` advancing to `ResultsScreen`.

### Implementation

- [X] T010 [US3] Create `HostConsole` fixed bottom console component (`ACCEPT WORD` / `SKIP WORD (PENALTY)` banner with rolled word + definition before timer starts; immediate countdown on decision or when no word rolled with `<10s` warning-amber highlight; Voice Mode `START VOICE` / pulsing red `END VOICE` + live transcript or clear Text fallback note when unsupported; Text Mode `<form>` with sentence input + `SUBMIT`/`Enter`; Round-End `NEXT ROUND` & `END & SCORE STORY` buttons; strict timer & speech cleanup on unmount) in `src/components/HostConsole.tsx`
- [X] T011 [US4] Upgrade `src/pages/GameplayScreen.tsx` to combine Top Pinned Banner (`ROUND X`, turn progress `turn / N`, pinned opening sentence preserving `data-testid="pinned-opening-sentence"` for Epic 4 test compatibility, live cumulative score strip), scrollable `CommitTimeline`, Host-only `HostConsole` OR strict non-host `VIEW-ONLY` status bar (showing active speaker, rolled word, timer, and zero controls), and automatic `useEffect` transition to `'results'` when `gameplay.phase === 'finished'`
- [X] T012 [US3] Add automated unit tests for `turnEngine.ts` (48+ words, non-repeating turn order, `\bword\b` matching with punctuation & substring rejection, all 4 scoring tiers `+5`/`+3`/`0`/`-2`, negative cumulative totals, round reshuffle) in `tests/CoreGameplay.test.tsx`
- [X] T013 [US4] Add automated component tests for `GameplayScreen` (Host `ACCEPT WORD` + Text Mode `+5 PTS` with cyan word highlight, `SKIP WORD (PENALTY)` `-2 PTS`, accepted-word-omitted `-2 PTS`, timer expiration `0 PTS`, Voice Mode unsupported fallback note & mocked `SpeechRecognition` start/end submit, strict non-host `VIEW-ONLY` isolation with zero controls, `NEXT ROUND` preserving cumulative points, and `END & SCORE STORY` advancing to `ResultsScreen`) in `tests/CoreGameplay.test.tsx`

**Checkpoint**: All Epic 5 user stories (`US-5.1` to `US-5.6`) are complete and independently testable.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Final automated test suite, strict TypeScript build, and quickstart verification.

- [X] T014 Run `npm test` and `npm run build` to verify all Epic 1–5 tests pass and TypeScript (`strict: true`) + Vite production build succeed with zero errors
- [X] T015 Verify `specs/005-core-gameplay-host-console/quickstart.md` gates (zero paid API keys, zero React imports in `src/engine/`, unmount-safe timers & speech sessions, responsive `360px`–`1440px+` zero overflow)

---

## Dependencies & Execution Order

- **Phase 1**: `T001` first.
- **Phase 2**: `T002` → `T003` → `T005`; `T004`, `T006`, `T007` in parallel after `T003`.
- **Phase 3**: `T008` & `T009` in parallel.
- **Phase 4**: `T010` → `T011` → `T012` & `T013`.
- **Phase 5**: `T014` → `T015`.

---

## Phase 6: Convergence

- [X] T016 Display a live read-only countdown timer (derived from `gameplay.turnStartedAt` and `settings.turnTimer` with unmount-safe interval cleanup) inside the non-host `VIEW-ONLY` status bar in `src/pages/GameplayScreen.tsx` and assert it renders in `tests/CoreGameplay.test.tsx` per FR-007 (partial)
