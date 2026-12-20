---

description: "Actionable task list for Epic 2: Player Profile & Party Entry (US-2.1 to US-2.3)"
---

# Tasks: Player Profile & Party Entry

**Input**: Design documents from `/specs/002-player-profile-party-entry/`

**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/profile-party-entry.md`, `quickstart.md`

**Tests**: Vitest + React Testing Library tests are included per `plan.md` and `quickstart.md` to verify all Epic 2 acceptance scenarios, join guards, and edge cases.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`[US1]`, `[US2]`, `[US3]`)
- Exact file paths included in every task description

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare dependencies, shared Epic 2 types, and Quick-Join paste fix.

- [X] T001 Add `@supabase/supabase-js` dependency to `package.json` (used only when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured; zero paid API keys), add `.env.example` documenting optional `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for live Supabase Realtime (falling back to local multi-tab sync when unset), and remove raw HTML `maxLength={6}` truncation in `src/components/QuickJoinBar.tsx` so pasting hyphenated codes like `849-201` preserves all 6 digits (`849201`)
- [X] T002 [P] Extend `src/types/game.ts` with `PresetAvatarId` (`'astronaut' | 'wizard' | 'robot' | 'explorer' | 'cat'`), `Player` (`id`, `name` 1–16 trimmed chars, `avatarType`, `avatarValue`, `isHost`, `isReady`, `points`), `PartySettings` (`turnTimer`: `15 | 30 | 45 | 60`, `randomWordEnabled`, `wordSpawnChance`: `25 | 50 | 100`), `LobbyStatus`, `PartyLobby` (max 25 players, 6-digit numeric `code`), `JoinPartyErrorCode`, `JoinPartyResult`, and `AppScreen` (`'landing' | 'lobby' | 'solo-1v1'`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core stores, client-side photo auto-crop utility, and realtime room service with local multi-tab fallback.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T003 [P] Extend `src/store/useNavigationStore.ts` with `activeScreen: AppScreen` (default `'landing'`) and `setActiveScreen(screen)`
- [X] T004 [P] Implement Zustand `usePlayerStore` (`id`, `name`, `avatarType`, `presetAvatarId` defaulting to `'astronaut'`, `uploadedAvatarDataUrl` session-only, `setName`, `selectPresetAvatar`, `setUploadedAvatar`, `clearUploadedAvatar`, `toPlayer`) persisting only `{ name, presetAvatarId }` to `localStorage` under `storyverse:profile` in `src/store/usePlayerStore.ts`
- [X] T005 [P] Implement image upload validator (allowed MIME `image/png`, `image/jpeg`, `image/webp`, `image/gif`; max `5 * 1024 * 1024` bytes) and `128x128` square center-cropper with graceful fallback when canvas 2D context is unavailable in `src/utils/avatarImage.ts`
- [X] T006 [P] Implement `RoomService` in `src/services/realtime.ts` using Supabase Realtime (`Broadcast` + `Presence`) when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set (documented in `.env.example`), with automatic `localStorage` + `BroadcastChannel` multi-tab fallback (covered by automated Vitest suites `T016`/`T019`), unique 6-digit numeric code generation (`000000`–`999999`), and `INVALID_CODE`, `NOT_FOUND`, `GAME_STARTED`, and `LOBBY_FULL` (max `25` players) join guards
- [X] T007 Implement Zustand `useLobbyStore` (`lobby`, `isLoading`, `error`, `createParty` initializing default settings `{ turnTimer: 30, randomWordEnabled: true, wordSpawnChance: 100 }`, `joinParty`, host-only `updateSettings`, `leaveLobby`, `clearError`) wired to `src/services/realtime.ts` in `src/store/useLobbyStore.ts`

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - Mandatory Name & Optional Pixel Avatar or Photo (Priority: P1) 🎯 MVP

**Goal**: Deliver the floating cosmic Profile & Party Setup modal with 5 crisp built-in pixel avatars, optional square-cropped photo upload, mandatory `1–16` trimmed Player Name validation, automatic default avatar assignment, `localStorage` persistence of name & preset avatar, and 1v1 solo entry handoff.

**Independent Test**: Open the modal from Landing, verify empty/whitespace names are blocked and >16 chars are capped, select among all 5 pixel avatars, upload a valid image (cropped square preview) and an invalid file (inline error preserving current avatar), verify reload persistence of name + preset avatar (uploaded photo session-only), and submit in `1v1 VS CPU` mode to enter `SoloEntryScreen`.

### Implementation for User Story 1

- [X] T008 [P] [US1] Author 5 crisp 16×16 inline SVG Cosmic 16-Bit pixel avatars (`Astronaut`, `Wizard`, `Robot`, `Explorer`, `Cat`) with `image-rendering: pixelated;` and exported `PRESET_AVATARS` metadata list in `src/components/PixelAvatars.tsx`
- [X] T009 [P] [US1] Create reusable `AvatarDisplay` square pixelated avatar component rendering either a `PresetAvatarId` SVG or an uploaded cropped square image in `src/components/AvatarDisplay.tsx`
- [X] T010 [P] [US1] Create `SoloEntryScreen` cosmic pixel-art 1v1 staging screen displaying the player's `AvatarDisplay` + name vs CPU opponent with a `< BACK` button returning to `'landing'` in `src/pages/SoloEntryScreen.tsx`
- [X] T011 [US1] Implement `ProfilePartyModal` inside `PixelModal` (square avatar preview, selectable row of 5 built-in pixel avatars with cyan active border, `UPLOAD PHOTO` file input with `avatarImage.ts` validation/inline error + clear option, mandatory `Player Name` input enforcing `1 <= trimmed.length <= 16` with `X / 16` counter and disabled/validated submit, and `START 1V1` solo entry) in `src/components/ProfilePartyModal.tsx`, replace `EntryHandoffModal` in `src/pages/LandingScreen.tsx`, delete unused `src/components/EntryHandoffModal.tsx` (Constitution "No Dead Code" rule), and switch `activeScreen` in `src/App.tsx`
- [X] T012 [US1] Add automated tests for US-2.1 (mandatory trimmed 1–16 char name validation, 5 built-in avatars, default avatar fallback, photo upload validation + square preview, switching back from photo to preset, `localStorage` persistence of name + preset avatar while keeping uploaded photo session-only, and `1v1 VS CPU` entry) in `tests/ProfilePartyEntry.test.tsx`

**Checkpoint**: User Story 1 is independently functional and testable as the Epic 2 MVP.

---

## Phase 4: User Story 2 - Create Group Party (Priority: P1)

**Goal**: Enable hosts to create a Group Party from the `CREATE PARTY` modal tab (profile-only fields, default settings `30s`/`ON`/`100%`), receive a unique 6-digit numeric party code, and enter the Lobby with a `HOST` badge, one-click copyable party code, `1 / 25 PLAYERS` counter, and editable Party Settings.

**Independent Test**: Open `GROUP PARTY` / `PLAY NOW`, verify `CREATE PARTY` tab is active by default, enter a valid name, submit `ENTER LOBBY`, and confirm Lobby renders a unique 6-digit code with one-click copy (`COPIED!` feedback), `HOST` badge on the creator's card, `1 / 25 PLAYERS`, and enabled Party Settings controls.

### Implementation for User Story 2

- [X] T013 [P] [US2] Create `PartySettingsPanel` (`Turn Timer`: `15s`/`30s`/`45s`/`60s`, `Random Word Generator`: `ON`/`OFF`, `Word Spawn Chance`: `25%`/`50%`/`100%` disabled/hidden when generator is `OFF`; interactive when `isHost === true`, visually locked/disabled with `VIEW-ONLY` badge when `isHost === false`) in `src/components/PartySettingsPanel.tsx`
- [X] T014 [US2] Create `LobbyScreen` following `design_system_specification.md` Screen 3 (Top Bar: `< BACK` button calling `leaveLobby`, `PARTY CODE: XXX-XXX` code pill with one-click copy button and unmount-safe `COPIED!` timer, `X / 25 PLAYERS` counter; 2-column `65% / 35%` desktop / stacked mobile layout; player roster grid with `AvatarDisplay`, name, `HOST` badge, `WAITING...`/`READY` pill; `PartySettingsPanel`) in `src/pages/LobbyScreen.tsx` and wire `'lobby'` in `src/App.tsx`
- [X] T015 [US2] Add `CREATE PARTY` | `JOIN PARTY` toggle tabs (`CREATE PARTY` active by default for `'group-party'`, keeping modal focused on profile fields only) and `createParty` submission handler (`ENTER LOBBY` → `activeScreen = 'lobby'`) to `src/components/ProfilePartyModal.tsx`
- [X] T016 [US2] Add automated tests for US-2.2 (`CREATE PARTY` default tab, unique 6-digit numeric code generation, `HOST` badge, one-click copy button feedback, `1 / 25 PLAYERS`, and host-editable Party Settings initialized to `30s`/`ON`/`100%`) in `tests/ProfilePartyEntry.test.tsx`

**Checkpoint**: User Stories 1 and 2 work independently end-to-end.

---

## Phase 5: User Story 3 - Join Group Party (Priority: P1)

**Goal**: Enable players to join an existing Group Party via the `JOIN PARTY` tab (including pre-filled 6-digit codes from the landing Quick-Join bar), enforce all join guards (`INVALID_CODE`, `NOT_FOUND`, `GAME_STARTED`, `LOBBY_FULL` at 25 players) with clear inline errors, and enter the Lobby with Party Settings locked in view-only mode.

**Independent Test**: Enter via landing Quick-Join bar with `849-201` pasted (pre-fills `849201` on `JOIN PARTY` tab), verify inline errors for `< 6` digits, nonexistent room, already-started game, and 25/25 full lobby, and verify joining an open lobby displays both players with Party Settings disabled/read-only for the joining player.

### Implementation for User Story 3

- [X] T017 [US3] Implement `JOIN PARTY` tab behavior in `src/components/ProfilePartyModal.tsx` (auto-selected with pre-filled 6-digit code when opened with `mode === 'join-party'`, non-digit stripping via `sanitizePartyCode` without raw `maxLength={6}` truncation, `joinParty` submission surfacing distinct inline `penalty-coral` alerts for `INVALID_CODE`, `NOT_FOUND`, `GAME_STARTED`, and `LOBBY_FULL`, and transitioning to `'lobby'` on success)
- [X] T018 [US3] Update `tests/LandingScreen.test.tsx` for `ProfilePartyModal` integration (replacing old placeholder expectations) and add a clipboard paste test (`user.paste('849-201')` → `849201`) for `QuickJoinBar`
- [X] T019 [US3] Add automated tests for US-2.3 (pre-filled `JOIN PARTY` from Quick-Join, hyphenated paste in Join tab, successful join showing view-only locked Party Settings, and distinct inline errors for `< 6` digits, nonexistent code, already-started game, and 25/25 full lobby) in `tests/ProfilePartyEntry.test.tsx`

**Checkpoint**: All 3 Epic 2 user stories are complete and independently testable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final dependency install, automated test suite, strict TypeScript build, and quickstart verification.

- [X] T020 Run `npm install` (for `@supabase/supabase-js`), `npm test`, and `npm run build` to verify all Epic 1 + Epic 2 tests pass and TypeScript (`strict: true`) + Vite production build succeed with zero errors
- [X] T021 Verify `specs/002-player-profile-party-entry/quickstart.md` gates (zero paid API keys, zero Hangman logic, unmount-safe timers, responsive `360px`–`1440px+` overflow-free layout)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Starts immediately (`T001`, `T002` in parallel).
- **Phase 2 (Foundational)**: Depends on `T002` (`T003`–`T006` in parallel → `T007`). BLOCKS all user stories.
- **Phase 3 (US1 - P1 MVP)**: Depends on Phase 2 (`T008`–`T010` in parallel → `T011` → `T012`).
- **Phase 4 (US2 - P1)**: Depends on Phase 2 & `T011` (`T013` in parallel with US1 → `T014` → `T015` → `T016`).
- **Phase 5 (US3 - P1)**: Depends on Phase 4 (`T017` → `T018`, `T019`).
- **Phase 6 (Polish)**: Depends on Phases 3–5 (`T020` → `T021`).

### Parallel Opportunities

- **Setup**: `T001` and `T002` modify different files and can run in parallel.
- **Foundational**: `T003`, `T004`, `T005`, `T006` create separate modules and can run in parallel.
- **US1 + US2 Primitives**: `T008` (`PixelAvatars.tsx`), `T009` (`AvatarDisplay.tsx`), `T010` (`SoloEntryScreen.tsx`), and `T013` (`PartySettingsPanel.tsx`) are independent components that can be authored in parallel.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup) + Phase 2 (Foundational).
2. Complete Phase 3 (US1: Profile Modal, 5 pixel avatars, photo upload, `1v1 VS CPU` entry).
3. Validate US1 independently via `npm test`.

### Incremental Delivery

1. Phase 1 + Phase 2 → Types, stores, image cropper, and realtime/local room service ready.
2. Phase 3 (US1) → Full Profile setup + 1v1 solo entry live.
3. Phase 4 (US2) → `CREATE PARTY` + Host Lobby (`HOST` badge, copyable code, editable settings) live.
4. Phase 5 (US3) → `JOIN PARTY` + room guards + Joiner view-only Lobby live.
5. Phase 6 → `npm test` + `npm run build` quality gate green.

---

## Phase 7: Convergence

- [X] T022 Implement cross-device Supabase Realtime room-join handshake (Broadcast request/response + Presence tracking on `storyverse:room:<code>` with timeout fallback to `NOT_FOUND`) in `src/services/realtime.ts` so joining from a separate device does not depend on local `localStorage` per FR-008 (partial)
