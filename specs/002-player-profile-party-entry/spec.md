# Feature Specification: Player Profile & Party Entry

**Feature Branch**: `002-player-profile-party-entry`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Implement Epic 2: Player Profile & Party Entry (US-2.1 to US-2.3) from @user_stories_specification.md and @design_system_specification.md"

## Clarifications

### Session 2026-12-20

- Q: How should Group Party room creation and join validation work when Supabase Realtime environment variables are not configured locally? → A: Use Supabase Realtime when env vars are set, with automatic local multi-tab fallback when not configured.
- Q: Should Party Settings controls (Turn Timer, Random Word Generator, Word Spawn Chance) appear inside the `CREATE PARTY` modal tab or only after entering the Lobby? → A: Keep `CREATE PARTY` modal focused on profile only; initialize default settings (`30s`, `ON`, `100%`) and edit them in the Lobby.
- Q: Should a player's entered name and selected avatar be remembered across page reloads and return visits? → A: Remember name and built-in pixel avatar across reloads (keep uploaded photos session-only).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mandatory Name & Optional Pixel Avatar or Photo (Priority: P1)

As a player entering either **1v1 vs CPU** or **Group Party** mode, I want to enter my display name
and optionally pick a built-in pixel avatar or upload a personal photo so that other players (and
the story timeline) can recognize me.

**Why this priority**: Every player in StoryVerse—whether solo or in a group party—must establish a
display identity before entering a match or lobby.

**Independent Test**: Can be fully tested by opening the Profile & Party Setup modal from the
landing page, attempting submission with an empty or whitespace-only name (blocked), entering a
valid 1–16 character name, selecting among the 5 built-in pixel avatars, uploading a local photo to
verify square auto-crop preview, and submitting without choosing an avatar to confirm automatic
default assignment.

**Acceptance Scenarios**:

1. **Given** a player opens the Profile & Party Setup modal for either 1v1 or Group mode, **When**
   the modal renders, **Then** they see a square pixel avatar preview, a row of at least 5 built-in
   pixel avatars (`Astronaut`, `Wizard`, `Robot`, `Explorer`, `Cat`), an optional `UPLOAD PHOTO`
   action, a mandatory `Player Name` input, and a full-width primary submit action (`ENTER LOBBY`
   or `START 1V1`).
2. **Given** the player has not entered a name or has entered only spaces, **When** they attempt to
   submit (or inspect the submit button), **Then** submission is prevented (submit stays disabled
   or shows clear inline validation) until a trimmed name of 1 to 16 characters is provided.
3. **Given** the player enters a valid name without manually picking an avatar or uploading a
   photo, **When** they submit their profile, **Then** a default built-in pixel avatar is
   automatically assigned to their profile.
4. **Given** the player selects any of the 5 built-in pixel avatars, **When** they click or tap it,
   **Then** the square avatar preview updates immediately and the selected avatar shows an active
   highlight.
5. **Given** the player chooses `UPLOAD PHOTO` and selects a valid local image file, **When** the
   image loads, **Then** it is automatically cropped and scaled to fit the square avatar preview
   and used as the player's avatar (while still allowing them to switch back to a built-in pixel
   avatar at any time).

---

### User Story 2 - Create Group Party (Priority: P1)

As a party host, I want to create a new Group Party from the setup modal and receive a unique
6-digit numeric party code so that up to 24 other players (25 total) can join my lobby.

**Why this priority**: Party creation is the entry point for all multiplayer sessions and
establishes the Host role that drives gameplay in StoryVerse.

**Independent Test**: Can be tested independently by opening the Group Party setup modal on the
`CREATE PARTY` tab, entering a valid player name, clicking `ENTER LOBBY`, and confirming a unique
6-digit numeric code is generated, the creator enters the Lobby view with a `HOST` badge, a
one-click copy button for the code is available, and Party Settings edit controls are enabled.

**Acceptance Scenarios**:

1. **Given** a player enters Group Party setup from the landing page (`GROUP PARTY` or `PLAY NOW`),
   **When** the modal opens, **Then** toggle tabs for `CREATE PARTY` and `JOIN PARTY` are displayed
   with `CREATE PARTY` active by default.
2. **Given** the player has entered a valid name on the `CREATE PARTY` tab, **When** they submit
   (`ENTER LOBBY`), **Then** the system generates a unique 6-digit numeric party code (e.g.,
   `849201`) and transitions the player into the Lobby as the party host.
3. **Given** the host has entered the newly created Lobby, **When** they view the screen, **Then**
   their player card displays a `HOST` badge, the 6-digit party code is displayed with a one-click
   copy button (showing brief confirmation feedback on copy), and the Party Settings panel has edit
   controls enabled.

---

### User Story 3 - Join Group Party (Priority: P1)

As a joining player, I want to switch to `JOIN PARTY` (or arrive with a pre-filled code from the
landing page quick-join bar), enter my profile and 6-digit party code, and join an existing lobby
in view-only settings mode so that I can play with my friends.

**Why this priority**: Joining a host's room completes the multiplayer entry loop and enforces room
capacity, active-game guards, and host-only settings permissions from the moment a player connects.

**Independent Test**: Can be tested independently by opening `JOIN PARTY` (both via tab toggle and
via the landing page quick-join bar with a pre-filled code), testing error states for nonexistent
code, full lobby (25 players), and already-started game, and joining an open lobby to confirm entry
with view-only Party Settings.

**Acceptance Scenarios**:

1. **Given** a player enters via the landing page quick-join bar with a 6-digit code (e.g.,
   `849201`), **When** the Profile & Party Setup modal opens, **Then** the `JOIN PARTY` tab is
   active automatically and the 6-digit party code field is pre-filled with `849201`.
2. **Given** a player is on the `JOIN PARTY` tab with a valid name and an open lobby's 6-digit
   code, **When** they click `ENTER LOBBY`, **Then** they join the existing lobby with their chosen
   name and avatar, and all Party Settings controls are locked in view-only mode.
3. **Given** a player submits a 6-digit code that does not match any active lobby, **When** the
   system validates the room, **Then** entry is blocked and a clear inline error message states
   that the party code was not found.
4. **Given** a player attempts to join a lobby whose game has already started, **When** the system
   validates the room, **Then** entry is blocked and a clear inline error message states that the
   game is already in progress.
5. **Given** a player attempts to join a lobby that already has 25 connected players, **When** the
   system validates the room, **Then** entry is blocked and a clear inline error message states
   that the lobby is full (`25 / 25` players).

---

### Edge Cases

- **Whitespace-only or overlong player names**: Leading/trailing whitespace is trimmed before
  validation; whitespace-only input is rejected as empty, and names exceeding 16 characters are
  capped at 16 characters with a visible character count indicator.
- **Invalid or oversized uploaded photo**: Selecting a non-image file or an image larger than the
  allowed limit (5 MB) displays a clear inline error and preserves the previously selected avatar.
- **Switching from uploaded photo back to built-in avatar**: Clicking any built-in pixel avatar
  replaces the uploaded photo preview immediately; players can also clear an uploaded photo.
- **Formatted/hyphenated code pasted in Join tab**: Pasting `849-201` or `" 849 201 "` into the
  Join tab's party code input strips non-digit characters and preserves all 6 digits (`849201`).
- **Incomplete party code on Join tab**: Attempting to submit with fewer than 6 digits blocks
  submission and shows a clear inline prompt requiring a 6-digit numeric code.
- **Closing or canceling setup modal**: Closing the modal returns the user cleanly to the landing
  page without creating or joining a lobby.
- **Mobile & narrow viewports (`360px`–`390px`)**: The floating modal fits comfortably within the
  viewport (scrolling vertically inside the modal if needed) with zero horizontal overflow and
  accessible touch targets.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST present the Profile & Party Setup flow inside a centered floating cosmic
  pixel-art modal over the dimmed landing portal background, replacing the Epic 1 handoff
  placeholder.
- **FR-002**: System MUST require a Player Name for all entry modes (`1v1 vs CPU`, `Create Party`,
  and `Join Party`), trimming leading/trailing whitespace and enforcing a length between `1` and
  `16` characters inclusive.
- **FR-003**: System MUST disable submission or display clear inline validation when the trimmed
  Player Name is empty, and MUST prevent names exceeding 16 characters.
- **FR-004**: System MUST provide at least 5 selectable built-in pixel avatars (`Astronaut`,
  `Wizard`, `Robot`, `Explorer`, `Cat`) with crisp pixelated rendering and a live square avatar
  preview, automatically assigning a default built-in pixel avatar when the user makes no
  selection, and remembering the player's last name and selected built-in pixel avatar across
  reloads while keeping uploaded photos session-only.
- **FR-005**: System MUST support optional local image upload (`UPLOAD PHOTO`) that validates the
  file is a supported image under 5 MB, automatically center-crops and scales it to a square
  preview, and surfaces a clear inline error on invalid files without clearing the current avatar.
- **FR-006**: System MUST display `CREATE PARTY` and `JOIN PARTY` toggle tabs when opened in Group
  Party mode, defaulting to `CREATE PARTY` from `GROUP PARTY`/`PLAY NOW` and defaulting to
  `JOIN PARTY` with the 6-digit code pre-filled when opened from the landing quick-join bar.
- **FR-007**: System MUST allow a player on `CREATE PARTY` with a valid profile (keeping the
  modal focused on profile fields only) to create a new lobby initialized with default Party
  Settings (`30s` turn timer, Random Word Generator `ON`, `100%` spawn chance) and assigned a
  unique 6-digit numeric party code (`000000`–`999999`), entering the Lobby with a `HOST` badge, a
  one-click copyable party code display, and editable Party Settings controls.
- **FR-008**: System MUST allow a player on `JOIN PARTY` with a valid profile and 6-digit numeric
  code (stripping non-digits on input/paste without truncating formatted codes like `849-201`) to
  join an existing open lobby in **view-only** mode for Party Settings.
- **FR-009**: System MUST block joining and display a specific, user-friendly inline error message
  when: (a) the code has fewer than 6 digits, (b) no lobby exists for that code, (c) the lobby's
  game has already started, or (d) the lobby already contains the maximum of `25` players.
- **FR-010**: System MUST allow a player entering `1v1 vs CPU` mode with a valid profile to
  proceed directly into the 1v1 solo entry state without requiring a party code or lobby creation.
- **FR-011**: System MUST adhere to the Cosmic 16-Bit Pixel Art design system
  (`design_system_specification.md`), maintain zero horizontal overflow from `360px` to `1440px+`,
  and operate with zero paid external API keys.

### Key Entities

- **Player Profile**: Represents an individual participant (`id`, `name` [1–16 trimmed chars],
  `avatarType` [`preset` | `uploaded`], `avatarValue` [preset ID or cropped square image data],
  `isHost` [boolean], `isReady` [boolean]).
- **Party Lobby**: Represents a multiplayer session room (`code` [unique 6-digit numeric string],
  `hostId`, `players` [ordered list, max 25], `status` [`waiting` | `in-progress` | `finished`],
  `settings` [turn timer, random word toggle, word spawn chance]).
- **Party Entry Request**: Represents the validated form submission (`mode` [`1v1-cpu` |
  `create-party` | `join-party`], `profile`, optional 6-digit `partyCode`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Players can complete profile setup and enter either 1v1 mode or a newly created
  Group Party lobby in under 20 seconds from opening the modal.
- **SC-002**: 100% of empty, whitespace-only, or >16-character player names are prevented from
  submitting with clear immediate feedback.
- **SC-003**: 100% of invalid join attempts (nonexistent code, already-started game, or 25/25 full
  lobby) display a distinct, actionable error message within 2 seconds and never admit the player
  into the lobby.
- **SC-004**: 100% of uploaded valid images render as a clean square preview without distorting
  aspect ratio, and 100% of players who skip avatar selection receive a default pixel avatar.
- **SC-005**: The Profile & Party Setup modal and initial Lobby entry view remain completely usable
  with zero horizontal overflow across all viewports from `360px` to `1440px+`.

## Assumptions

- **Epic 3 Lobby Integration Boundary**: Entering a created or joined party transitions to the
  Lobby view showing the top bar (`< BACK`, copyable 6-digit `PARTY CODE`, `X / 25 PLAYERS`),
  the player roster with `HOST` badge, and the Party Settings panel (editable for host, locked
  view-only for joiners). Full Epic 3 ready-check and game-start orchestration will build directly
  on this Lobby shell.
- **Epic 6 1v1 Integration Boundary**: Submitting a valid profile in `1v1 vs CPU` mode stores the
  player's profile and transitions to a clean 1v1 entry/staging view (ready for Epic 4/6 voting &
  CPU gameplay) with a `< BACK` return to Landing.
- **Local & Realtime Room Synchronization**: Group Party creation and join validation synchronize
  across devices via realtime channels when backend credentials are configured, and automatically
  fall back to browser-local multi-tab synchronization when credentials are not configured,
  enabling immediate multi-tab testing and deterministic automated tests with zero paid API keys.
- **Duplicate Names**: Multiple players in the same lobby may share the same display name because
  each player is tracked by a unique internal identifier.
- **Photo Size & Format**: Local photo uploads accept standard web image formats (PNG, JPEG, WebP,
  GIF) up to 5 MB and are resized/cropped client-side into a compact square thumbnail suitable for
  session state and realtime broadcast without requiring cloud file storage.
