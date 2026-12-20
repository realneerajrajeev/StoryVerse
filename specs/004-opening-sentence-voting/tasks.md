---

description: "Actionable task list for Epic 4: Opening Sentence Voting (US-4.1)"
---

# Tasks: Opening Sentence Voting

**Input**: Design documents from `/specs/004-opening-sentence-voting/`

**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/opening-sentence-voting.md`, `quickstart.md`

**Tests**: Vitest + React Testing Library tests are included per `plan.md` and `quickstart.md` to verify `starterEngine.ts`, 5-second countdown, live vote switching, tie-breaking, and solo + group transitions to `GameplayScreen`.

**Organization**: Tasks are grouped by phase and user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`[US1]`, `[US2]`)
- Exact file paths included in every task description

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Extend shared TypeScript types for Epic 4.

- [X] T001 Extend `src/types/game.ts` with `StarterSentence` (`id`, `text`, `genre`), `VoteState` (`options`, `votesByPlayer`, `startedAt`, `durationSeconds`, `winningStarterId`, `wasTie`, `isResolved`), `'gameplay'` in `AppScreen`, and optional `voteState` & `openingSentence` on `PartyLobby`

---

## Phase 2: Foundational (Pure Engine, Realtime Service & Stores)

**Purpose**: Build the 100% local curated starter bank, pure voting engine, synchronized room voting service, and `useGameStore`.

**⚠️ CRITICAL**: No UI work can begin until this phase is complete.

- [X] T002 [P] Create curated local starter bank of 24 distinct opening sentences across Cosmic, Mystery, Fantasy, Sci-Fi, and Comedy genres (zero paid APIs) in `src/engine/starters.json`
- [X] T003 Implement pure TypeScript voting engine (`getAllStarters`, `dealStarterOptions(count=4, rng?)`, `tallyVotes`, `resolveVoteWinner` breaking ties—including 0-vote ties—randomly strictly among top-tied options, with zero React imports) in `src/engine/starterEngine.ts`
- [X] T004 Extend `RoomService` in `src/services/realtime.ts` so `startGame` deals 4 starter options into `lobby.voteState` (`durationSeconds: 5`, `isResolved: false`), and add `castVote(code, playerId, starterId)` (1 vote per player while `!isResolved`) and `resolveVote(code, hostId)` (host-authoritative winner + `lobby.openingSentence` broadcast)
- [X] T005 [P] Extend `src/store/useLobbyStore.ts` with `castVote(playerId, starterId)` and `resolveVote(hostId)` actions
- [X] T006 [P] Create Zustand `src/store/useGameStore.ts` (`mode`, `openingSentence`, `soloVoteState`, `startSoloVote`, `castSoloVote`, `resolveSoloVote`, `setGroupOpeningSentence`, `resetGame`)

**Checkpoint**: Foundation ready — UI implementation can now begin.

---

## Phase 3: User Story 1 & 2 - 5-Second Opening Vote, Local Bank & Responsive Grid (Priority: P1) 🎯 MVP

**Goal**: Deliver the full cosmic 16-bit 5-second opening vote (`00:05` → `00:00` full countdown, depleting pixel bar, 2×2 responsive card grid, live 1-per-player vote badges, `#7CC8FF` selected glow, host tie-breaker, `1200ms` `"WINNING OPENER!"` / `"TIE-BREAKER WINNER!"` reveal, and automatic transition to `GameplayScreen` with pinned opening sentence) for both Group Party and 1v1 vs CPU modes.

**Independent Test**: Verify 4 distinct local starters dealt, vote casting & switching updates counts cleanly without double-counting, countdown always runs full 5 seconds, cards lock at `00:00`, ties (including 0 votes) resolve consistently on host, `1200ms` reveal highlights winner before advancing to `GameplayScreen` with pinned opening sentence, and solo 1v1 flow works end-to-end.

### Implementation

- [X] T007 [P] [US1] Create `GameplayScreen` cosmic 16-bit Active Gameplay staging shell displaying `ROUND 1` pinned banner with winning `openingSentence.text`, synchronized settings/player summary, and `< BACK TO LANDING` button in `src/pages/GameplayScreen.tsx`, and wire `activeScreen === 'gameplay'` in `src/App.tsx`
- [X] T008 [US1] Upgrade `src/pages/VotingScreen.tsx` to implement Screen 4 from `design_system_specification.md` (glowing cyan `00:05` → `00:00` full 5-second countdown with `data-testid="voting-countdown"` + depleting pixel `role="progressbar"`, `grid-cols-1 md:grid-cols-2` chunky `#0A132C` starter cards with live vote count badges and `#7CC8FF` selected glow, lock at `00:00`, host `resolveVote` / solo `resolveSoloVote`, `1200ms` `"WINNING OPENER!"` / `"TIE-BREAKER WINNER!"` highlight pause, auto-transition to `'gameplay'`, and strict timer cleanup on unmount)
- [X] T009 [US2] Add `START OPENING VOTE` primary `PixelButton` to `src/pages/SoloEntryScreen.tsx` calling `startSoloVote()` and setting `activeScreen = 'voting'`
- [X] T010 [US1] Update `tests/LobbyPartySettings.test.tsx` to assert `data-testid="voting-countdown"` (replacing Epic 3's placeholder `voting-timer-preview`) and add automated unit & component tests for `starterEngine.ts`, Group Party 5-second voting (vote switching, full 5s timer, lock at `00:00`, tie-breaker, `1200ms` reveal, transition to `GameplayScreen` with pinned opener), and 1v1 solo voting in `tests/OpeningSentenceVoting.test.tsx`

**Checkpoint**: All Epic 4 user stories are complete and independently testable.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Final automated test suite, strict TypeScript build, and quickstart verification.

- [X] T011 Run `npm test` and `npm run build` to verify all Epic 1–4 tests pass and TypeScript (`strict: true`) + Vite production build succeed with zero errors
- [X] T012 Verify `specs/004-opening-sentence-voting/quickstart.md` gates (zero paid API keys, zero React imports in `src/engine/`, unmount-safe timers, responsive `360px`–`1440px+` zero overflow)

---

## Dependencies & Execution Order

- **Phase 1**: `T001` first.
- **Phase 2**: `T002` → `T003` → `T004`; `T005` & `T006` in parallel after `T003`/`T004`.
- **Phase 3**: `T007` & `T009` in parallel with `T008` → `T010`.
- **Phase 4**: `T011` → `T012`.
