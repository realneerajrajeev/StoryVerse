---

description: "Actionable task list for Epic 3: Lobby & Party Settings (US-3.1, US-3.2)"
---

# Tasks: Lobby & Party Settings

**Input**: Design documents from `/specs/003-lobby-party-settings/`

**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/lobby-party-settings.md`, `quickstart.md`

**Tests**: Vitest + React Testing Library tests are included per `plan.md` and `quickstart.md` to verify all Epic 3 acceptance criteria, start-gate edge cases, and host transfer.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`[US1]`, `[US2]`)
- Exact file paths included in every task description

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Extend shared TypeScript types for Epic 3.

- [X] T001 Extend `src/types/game.ts` with `'voting'` in `AppScreen` (`'landing' | 'lobby' | 'solo-1v1' | 'voting'`), `StartGateStatus` (`readyCount`, `totalPlayers`, `canStart`, `blockReason`), and `StartGameResult` (`{ ok: true; lobby: PartyLobby } | { ok: false; reason: string }`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Add ready toggling, start-game orchestration, start-gate evaluation, and cross-device Supabase Realtime handshake.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T002 Extend `RoomService` in `src/services/realtime.ts` with `toggleReady(code, playerId)` (flips `player.isReady` while `lobby.status === 'waiting'`, forwarding via `ready_request` Broadcast in Supabase mode), `startGame(code, hostId)` (enforces `hostId === lobby.hostId`, `players.length >= 2`, and `players.every(p => p.isReady)`, setting `lobby.status = 'in-progress'` and broadcasting `room_state`), and settings updates preserving players' `isReady` flags (building on the existing cross-device Supabase Realtime Broadcast/Presence handshake activated when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set per `.env.example`)
- [X] T003 Extend `src/store/useLobbyStore.ts` with pure helper `evaluateStartGate(lobby)` (`totalPlayers >= 2 && readyCount === totalPlayers && lobby.status === 'waiting'`), `toggleReady(playerId)`, and `startGame(hostId)`

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - Host-Only Party Settings with Live Sync (Priority: P1) 🎯 MVP

**Goal**: Ensure host-only editing of Turn Timer (`15s`/`30s`/`45s`/`60s`), Random Word Generator (`ON`/`OFF`), and Word Spawn Chance (`25%`/`50%`/`100%` dimmed/disabled when `OFF` while preserving value) synchronizes live to all non-host players in locked `VIEW-ONLY` mode without resetting existing `READY` states.

**Independent Test**: Verify default settings (`30s`, `ON`, `100%`), host edits propagating live to non-host view, `OFF` dimming/disabling `Word Spawn Chance` while preserving its percentage when toggled back `ON`, non-host controls locked `VIEW-ONLY`, and players staying `READY` when settings change.

### Implementation for User Story 1

- [X] T004 [US1] Verify and refine `src/components/PartySettingsPanel.tsx` so `Word Spawn Chance` stays visible in a dimmed, disabled state (`disabled={!isHost || !settings.randomWordEnabled}`) while preserving its selected percentage when toggled back `ON`, and all controls remain strictly read-only (`VIEW-ONLY`) for non-host players
- [X] T005 [US1] Add automated tests for US-3.1 (default `30s`/`ON`/`100%`, host editing all 3 settings, `OFF` dimming/disabling `Word Spawn Chance` while preserving percentage, live sync to non-host with locked `VIEW-ONLY` controls, and preserving `READY` states on settings update) in `tests/LobbyPartySettings.test.tsx`

**Checkpoint**: User Story 1 is independently verified and complete.

---

## Phase 4: User Story 2 - Ready Check & All-Ready Start Gate (Priority: P1)

**Goal**: Deliver `READY UP` / `UNREADY` toggles for every connected player (including the host), live `X / Y READY` progress, host-only `START GAME` strictly gated on `>= 2` players and `100%` `READY`, non-host waiting status banner, and synchronized transition to `VotingScreen` (blocking late joiners).

**Independent Test**: Test `READY UP` / `UNREADY` toggling across players, `START GAME` disabled for 1 player or unready players with clear hints, re-disabled on newcomer join or un-ready, unlocked at 100% ready (`>= 2` players), simultaneous transition to `VotingScreen`, late-joiner `GAME_STARTED` rejection, and host transfer on host leave.

### Implementation for User Story 2

- [X] T006 [P] [US2] Create `VotingScreen` cosmic 16-bit Opening Sentence Voting staging shell (displaying `00:05` header, party code, active `PartySettings` summary, player count, and `< BACK TO LANDING` button calling `leaveLobby`) in `src/pages/VotingScreen.tsx` and wire `activeScreen === 'voting'` in `src/App.tsx`
- [X] T007 [US2] Update `src/pages/LobbyScreen.tsx` with live `{readyCount} / {totalPlayers} READY` counter, `READY UP` / `UNREADY` toggle button for every connected player (including the host), host-only `START GAME` primary button disabled unless `startGate.canStart === true` with inline `blockReason` hint, non-host waiting status banner (`"WAITING FOR HOST TO START..."` / `"CLICK READY UP WHEN SET"`), and `useEffect` auto-transition to `'voting'` when `lobby.status === 'in-progress'`
- [X] T008 [US2] Add automated tests for US-3.2 (every player toggling `READY UP`/`UNREADY`, mint-green `READY` vs slate `WAITING...` pills, `X / Y READY` counter, `START GAME` disabled with 1 player or unready players, newcomer join / un-ready re-disabling gate, unready player leave unlocking gate, non-host has no `START GAME` button, `START GAME` transitioning to `VotingScreen` and blocking late joiners with `GAME_STARTED`, and host transfer when host leaves; note: automated Vitest suites `T005`/`T008` validate the local transport while live cross-device Supabase sync is verified manually per `quickstart.md` once `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured) in `tests/LobbyPartySettings.test.tsx`

**Checkpoint**: Both Epic 3 user stories are complete and independently testable.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Final automated test suite, strict TypeScript build, and quickstart verification.

- [X] T009 Run `npm test` and `npm run build` to verify all Epic 1 + Epic 2 + Epic 3 tests pass and TypeScript (`strict: true`) + Vite production build succeed with zero errors
- [X] T010 Verify `specs/003-lobby-party-settings/quickstart.md` gates (zero paid API keys, zero Hangman logic, responsive `360px`–`1440px+` layout, unmount-safe timers)

---

## Dependencies & Execution Order

- **Phase 1 (Setup)**: `T001` first.
- **Phase 2 (Foundational)**: `T002` → `T003` (depends on `T001`).
- **Phase 3 (US1)**: `T004` → `T005` (depends on Phase 2).
- **Phase 4 (US2)**: `T006` (parallelizable with `T004`/`T005`) → `T007` → `T008`.
- **Phase 5 (Polish)**: `T009` → `T010`.

## Implementation Strategy

1. Complete Phase 1 + Phase 2 (`T001`–`T003`) to add `toggleReady`, `startGame`, `evaluateStartGate`, and cross-device Supabase handshake.
2. Complete Phase 3 (`T004`–`T005`) to verify US-3.1 live settings & dimmed `Word Spawn Chance`.
3. Complete Phase 4 (`T006`–`T008`) to deliver US-3.2 ready check, all-ready start gate, and `VotingScreen` handoff.
4. Run Phase 5 (`T009`–`T010`) for full build & test verification.
