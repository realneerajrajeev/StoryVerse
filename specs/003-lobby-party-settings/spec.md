# Feature Specification: Lobby & Party Settings

**Feature Branch**: `003-lobby-party-settings`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Implement Epic 3: Lobby & Party Settings (US-3.1, US-3.2) from @user_stories_specification.md and @design_system_specification.md"

## Clarifications

### Session 2026-12-20

- Q: Should the party host also need to click `READY UP` before `START GAME` unlocks, or should the host be marked `READY` automatically? → A: Every player including the host must click `READY UP` before `START GAME` unlocks.
- Q: When the host toggles `Random Word Generator` to `OFF`, should `Word Spawn Chance` stay visible in a dimmed/disabled state or be hidden completely? → A: Keep `Word Spawn Chance` visible in a dimmed, disabled state.
- Q: If the host changes a Party Setting after some players have already clicked `READY UP`, should those players stay `READY` or automatically reset to `WAITING...`? → A: Keep existing players `READY` when the host changes settings.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Host-Only Party Settings with Live Sync (Priority: P1)

As a party creator (host), I want to configure the turn timer, random word generator toggle, and
word spawn probability inside the lobby while all non-host players see my changes live in locked
read-only mode so that the group knows the exact game rules before starting.

**Why this priority**: Agreeing on difficulty and pacing rules before a match starts prevents
confusion during turns and enforces the host-driven multiplayer model.

**Independent Test**: Can be fully tested by opening a lobby as the host and a second participant,
changing Turn Timer (`15s`/`30s`/`45s`/`60s`), toggling Random Word Generator (`ON`/`OFF`) to
verify Word Spawn Chance (`25%`/`50%`/`100%`) disables/hides when `OFF`, and confirming the
non-host sees every change live with all controls locked read-only.

**Acceptance Scenarios**:

1. **Given** a host is in a newly created lobby, **When** they view the `PARTY SETTINGS` panel,
   **Then** default values are selected (`30s` Turn Timer, Random Word Generator `ON`, `100%` Word
   Spawn Chance) and all controls are enabled for editing.
2. **Given** the host changes Turn Timer (`15s`, `30s`, `45s`, or `60s`), Random Word Generator
   (`ON` or `OFF`), or Word Spawn Chance (`25%`, `50%`, or `100%`), **When** the selection is made,
   **Then** the updated settings appear immediately for the host and synchronize live to every
   connected non-host player.
3. **Given** the host toggles Random Word Generator to `OFF`, **When** the panel updates, **Then**
   the Word Spawn Chance controls are disabled/hidden (and restore their previous percentage if
   toggled back `ON`).
4. **Given** a non-host player is viewing the lobby, **When** they inspect `PARTY SETTINGS`,
   **Then** all settings reflect the host's live selections with a clear read-only/locked indicator
   and non-host players cannot alter any setting.

---

### User Story 2 - Ready Check & All-Ready Start Gate (Priority: P1)

As a party creator (host), I want every player in the lobby to click `READY UP` before I can click
`START GAME` so that nobody misses the 5-second opening sentence vote.

**Why this priority**: Because the opening vote lasts only 5 seconds, guaranteeing 100% player
readiness (with at least 2 players in Group mode) ensures a fair, synchronized start for the whole
party.

**Independent Test**: Can be fully tested in a 2+ player lobby by toggling `READY UP` / `UNREADY`
on each player, verifying player cards switch between `WAITING...` (muted slate) and `READY` (mint
green) in real time, confirming `START GAME` stays disabled until at least 2 players are present
and 100% are `READY`, and clicking `START GAME` as host to transition all players into the game's
opening voting phase.

**Acceptance Scenarios**:

1. **Given** players are connected in the lobby, **When** they view the player roster, **Then**
   every player card displays their avatar, name, `HOST` badge (for the host), and live status pill
   (`READY` in mint green or `WAITING...` in muted slate), alongside a live ready counter (e.g.,
   `1 / 3 READY`).
2. **Given** any connected player (host or joiner) is in the lobby before the game starts, **When**
   they click `READY UP` (or `UNREADY`), **Then** their own status toggles between `READY` and
   `WAITING...` and updates live across all connected players' screens.
3. **Given** the host is alone in the lobby (`1 / 25` players), **When** the host marks themselves
   `READY`, **Then** `START GAME` remains disabled with a clear status hint indicating at least 2
   players are required in Group mode.
4. **Given** 2 or more players are in the lobby and at least one player is still `WAITING...`,
   **When** the host views the start controls, **Then** `START GAME` remains disabled with a clear
   hint showing how many players are still not ready.
5. **Given** 2 or more players are in the lobby and 100% of connected players are marked `READY`,
   **When** the host clicks `START GAME`, **Then** the lobby status locks to `in-progress`
   (blocking new late joiners) and all connected players transition simultaneously out of the lobby
   into the Opening Sentence Voting stage.
6. **Given** a non-host player is in the lobby, **When** they view the action area, **Then** they
   see their `READY UP` / `UNREADY` toggle and a status message indicating the host will start the
   game (they do not have a `START GAME` button).

---

### Edge Cases

- **New player joins when everyone else is `READY`**: The joining player enters as `WAITING...`,
  which immediately re-disables the host's `START GAME` button until the new player clicks
  `READY UP`.
- **Player un-readies before host clicks `START GAME`**: Their card reverts to `WAITING...` live
  and `START GAME` immediately becomes disabled again.
- **Unready player leaves the lobby**: If the remaining players number at least 2 and are all
  `READY`, `START GAME` automatically becomes enabled for the host.
- **Host leaves the lobby before starting**: Host ownership transfers automatically to the next
  connected player in the roster, who receives the `HOST` badge, editable Party Settings, and the
  `START GAME` control.
- **Late join attempt after `START GAME`**: Once the host starts the match, any new player trying
  to join with the 6-digit code is rejected with the already-started error.
- **Responsive layout (`360px`–`1440px+`)**: The 2-column desktop lobby (`65% / 35%`) stacks
  cleanly into a single column on mobile viewports with zero horizontal overflow and comfortable
  touch targets for `READY UP` and `START GAME`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow the party host to configure `Turn Timer` (`15s`, `30s`, `45s`,
  `60s`; default `30s`), `Random Word Generator` (`ON` / `OFF`; default `ON`), and `Word Spawn
  Chance` (`25%`, `50%`, `100%`; default `100%`) inside the lobby.
- **FR-002**: System MUST keep `Word Spawn Chance` controls visible in a dimmed, disabled state
  whenever `Random Word Generator` is set to `OFF`, and preserve the previously selected percentage
  if toggled back `ON`.
- **FR-003**: System MUST synchronize all Party Settings changes live to every connected player in
  the lobby while keeping all settings controls strictly read-only and visually locked for non-host
  players, and MUST preserve existing players' `READY` states when settings are updated.
- **FR-004**: System MUST display a `READY` (mint green) or `WAITING...` (muted slate) status pill
  on every player card in the lobby roster, together with a live ready summary count (e.g.,
  `X / Y READY`).
- **FR-005**: System MUST provide every connected player (including the host) with a `READY UP` /
  `UNREADY` toggle control that freely toggles their own ready state until the game starts and
  synchronizes live to all participants.
- **FR-006**: System MUST display a `START GAME` control exclusively to the host, keeping it
  disabled unless at least `2` players are connected AND `100%` of connected players (including the
  host) are marked `READY`, with a clear status hint explaining why it is disabled.
- **FR-007**: System MUST immediately re-evaluate the `START GAME` gate whenever players join,
  leave, or toggle their ready state, and MUST transfer host privileges (`HOST` badge, editable
  settings, and `START GAME` control) to the next connected player if the current host leaves.
- **FR-008**: System MUST transition the lobby status to `in-progress` and advance all connected
  players simultaneously into the Opening Sentence Voting stage when the host activates `START
  GAME` while the gate is satisfied.
- **FR-009**: System MUST follow the Cosmic 16-Bit Pixel Art design system
  (`design_system_specification.md`), maintain zero horizontal overflow from `360px` to `1440px+`,
  and operate with zero paid external API keys.

### Key Entities

- **Player Ready State**: Boolean `isReady` attribute on each `Player` in the `PartyLobby`,
  toggled individually by that player and broadcast to the lobby.
- **Start Gate Evaluation**: Derived state (`canStart`, `readyCount`, `totalPlayers`, `blockReason`)
  computed from `lobby.players` (`totalPlayers >= 2` and `readyCount === totalPlayers`).
- **Lobby Transition**: State transition from `lobby.status = 'waiting'` to `'in-progress'`,
  advancing connected clients from the Lobby view to the Opening Sentence Voting view.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Host settings changes and player `READY` / `WAITING...` toggles propagate to all
  connected lobby screens within 1 second.
- **SC-002**: 100% of attempts to start a Group Party with fewer than 2 players or with any player
  still `WAITING...` are blocked by the disabled `START GAME` gate with a clear reason displayed.
- **SC-003**: 100% of non-host players are prevented from editing Party Settings or triggering
  `START GAME`.
- **SC-004**: When all `>= 2` players are `READY` and the host clicks `START GAME`, 100% of
  connected players advance simultaneously into the Opening Sentence Voting view and subsequent
  join attempts are rejected.
- **SC-005**: The Lobby screen (roster, ready controls, start controls, and settings panel) renders
  with zero horizontal overflow across all viewports from `360px` to `1440px+`.

## Assumptions

- **Epic 4 Voting Integration Boundary**: Clicking `START GAME` transitions all connected players to
  the Opening Sentence Voting screen shell (displaying the synchronized lobby settings and player
  roster ready for Epic 4's 5-second 4-starter vote) with a `< BACK TO LANDING` exit option until
  Epic 4 implements full voting logic.
- **Cross-Device & Multi-Tab Sync**: Builds on the Epic 2 `realtime.ts` room service (supporting
  both browser-local multi-tab sync and Supabase Realtime Broadcast/Presence when env vars are
  configured, including cross-device room join handshake).
- **Host Ready Requirement**: Per US-3.2 ("every player in the lobby to click `READY` before I can
  start the game" / "100% of connected players are marked `READY`"), the host also clicks
  `READY UP` just like every other player before `START GAME` unlocks.
