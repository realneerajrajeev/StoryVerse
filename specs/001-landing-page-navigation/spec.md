# Feature Specification: Landing Page & Navigation

**Feature Branch**: `001-landing-page-navigation`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Implement Epic 1 (Landing Page & Navigation) from @user_stories_specification.md following the UI rules in @design_system_specification.md"

## Clarifications

### Session 2026-12-20

- Q: What should happen when a visitor clicks the `PLAY NOW` button in the top navigation bar? → A: Open the `GROUP PARTY` entry flow directly (create or join a party).
- Q: Before Epic 2 (Profile & Party Setup) is built, how should the landing page display the handoff when a player selects a mode or submits a valid 6-digit quick-join code? → A: Open a floating cosmic pixel-art modal overlay over the dimmed portal showing the selected mode (and pre-filled 6-digit code, if any) with a Back/Close action.
- Q: How should a player submit a 6-digit party code in the bottom quick-join bar? → A: Require clicking a `JOIN` button or pressing `Enter` after entering 6 digits.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Game Selection Tabs & Top Navigation (Priority: P1)

As a first-time or returning visitor arriving at StoryVerse, I want to see the brand header, two
game selection tabs (`Complete the Story` and `Hangman`), and a primary `PLAY NOW` action so that
I can immediately start *Complete the Story* while clearly seeing that *Hangman* is planned for
Phase 2.

**Why this priority**: The top navigation establishes the StoryVerse multi-game platform identity,
defaults visitors into the active Phase 1 game, and sets clear expectations around the upcoming
Phase 2 game without dead links or broken screens.

**Independent Test**: Can be fully tested by loading the landing page, verifying the active
`Complete the Story` tab and locked `Hangman` (`PHASE 2`) tab, clicking `Hangman` to observe the
`"Coming in Phase 2!"` notice, and activating `PLAY NOW` to confirm entry into the game flow.

**Acceptance Scenarios**:

1. **Given** a visitor opens the StoryVerse landing page, **When** the page finishes loading,
   **Then** the top navigation bar displays the `STORYVERSE` logo on the left, `Complete the Story`
   and `Hangman` tabs in the center, and a `PLAY NOW` primary button on the right.
2. **Given** the visitor is on the landing page, **When** they view the game selection tabs,
   **Then** `Complete the Story` is active by default with a glowing cyan highlight, and `Hangman`
   appears visually muted/disabled with a pixel padlock icon and a `PHASE 2` badge.
3. **Given** the visitor is on the landing page, **When** they click or tap the locked `Hangman`
   tab, **Then** the active game remains `Complete the Story` and a brief retro tooltip or toast
   message reading `"Coming in Phase 2!"` appears and automatically dismisses.
4. **Given** the visitor is on the landing page, **When** they click or tap `PLAY NOW`,
   **Then** the visitor is taken directly into the `GROUP PARTY` entry flow (create or join a
   party).

---

### User Story 2 - Choose Game Mode & Quick-Join Party Code (Priority: P1)

As a player on the landing page, I want to choose between **1v1 vs CPU** and **Group Party
(Max 25)** in the hero section, or enter a 6-digit party code in the bottom quick-join bar, so
that I can either practice solo immediately, create/join a multiplayer party, or jump straight
into a friend's lobby with my code pre-filled.

**Why this priority**: Mode selection and quick-join are the core conversion actions of the landing
page; every player must pass through one of these paths to enter gameplay.

**Independent Test**: Can be fully tested by clicking `1v1 VS CPU`, clicking `GROUP PARTY`, and
entering a valid 6-digit code in the bottom quick-join bar, confirming each action transitions into
its respective next step with the appropriate mode or pre-filled party code.

**Acceptance Scenarios**:

1. **Given** a player is viewing the landing page hero section, **When** the page loads,
   **Then** they see the eyebrow `LEVEL UP YOUR VOCABULARY`, the prominent uppercase headline
   `COMPLETE THE STORY`, a brief explanatory subtitle, and side-by-side `1v1 VS CPU` and
   `GROUP PARTY` (with `MAX 25` indicator) buttons over the cosmic portal starfield.
2. **Given** the player is on the landing page, **When** they click `1v1 VS CPU`,
   **Then** they transition to the solo 1v1 player profile entry flow.
3. **Given** the player is on the landing page, **When** they click `GROUP PARTY`,
   **Then** they transition to the Group Party profile and create/join entry flow.
4. **Given** the player has received a 6-digit party code (e.g., `849201`), **When** they enter it
   into the bottom quick-join code pill bar (`CODE: [ _ _ _ _ _ _ ]`) and click `JOIN` or press
   `Enter`, **Then** the floating entry modal overlay opens in Join Party mode with `849201`
   pre-filled.

---

### User Story 3 - Cosmic Pixel-Art Presentation, Responsive Layout & Reduced Motion (Priority: P2)

As a player visiting StoryVerse on either a mobile phone or a desktop screen, I want the landing
page to look authentically like a cosmic 16-bit pixel-art arcade game, remain completely readable
without horizontal scrolling, and respect my device's reduced-motion setting.

**Why this priority**: Visual authenticity and cross-device usability are foundational to the
StoryVerse brand and ensure both desktop hosts and mobile party players have a crisp entry
experience.

**Independent Test**: Can be tested independently by inspecting the landing page across mobile
(`360px`–`390px`) and desktop (`1280px`–`1440px+`) viewports, checking corner star-bullet callouts
and cosmic pixel styling, and toggling system reduced-motion preferences to verify decorative
starfield animations pause.

**Acceptance Scenarios**:

1. **Given** a visitor views the landing page on a desktop screen (`1280px`–`1440px+`), **When**
   the page renders, **Then** the dark deep-space backdrop, subtle twinkling pixel starfield,
   glowing blue portal focal backdrop, blocky pixel typography, stepped pixel borders, corner
   star-bullet (`★`) feature highlights, and centered quick-join pill bar are all visible without
   overlapping or clipping.
2. **Given** a visitor views the landing page on a mobile screen (`360px`–`390px`), **When** the
   page renders, **Then** the navigation bar, hero headline, mode buttons, feature callouts, and
   quick-join code bar adapt cleanly with zero horizontal overflow and comfortable tap targets.
3. **Given** a visitor has enabled reduced-motion preferences on their device, **When** they load
   the landing page, **Then** decorative twinkling starfield and ambient animations are disabled
   while all visual content and interactive controls remain fully clear and functional.

---

### Edge Cases

- **Non-numeric or formatted quick-join input**: If a player types letters/symbols or pastes a
  hyphenated code such as `849-201` into the quick-join code bar, non-digit characters are stripped
  and the value is capped at 6 numeric digits (`849201`).
- **Incomplete or empty quick-join code submission**: If a player attempts to submit the quick-join
  bar with fewer than 6 digits, navigation is prevented and a clear inline prompt indicates that a
  6-digit numeric party code is required.
- **Repeated taps on the locked `Hangman` tab**: Clicking `Hangman` multiple times rapidly does not
  stack duplicate toasts/tooltips; it cleanly refreshes or replaces the single `"Coming in Phase 2!"`
  notice.
- **Narrow viewport (`360px`) wrapping**: Long button labels (`GROUP PARTY [MAX 25]`) and top
  navigation items wrap or reflow gracefully without pushing content outside the viewport.
- **Keyboard-only navigation**: Visitors using a keyboard can tab through all interactive controls
  (`Complete the Story`, `Hangman` notice trigger, `PLAY NOW`, `1v1 VS CPU`, `GROUP PARTY`, and the
  quick-join code input and submit action) with clearly visible focus indicators.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a persistent top navigation bar on the landing page containing
  the `STORYVERSE` brand mark (left), game selection tabs for `Complete the Story` and `Hangman`
  (center), and a `PLAY NOW` primary call-to-action button (right).
- **FR-002**: System MUST render the `Complete the Story` tab as active by default with a glowing
  cyan highlight, and MUST render the `Hangman` tab as locked/muted with a pixel padlock icon and a
  `PHASE 2` badge.
- **FR-003**: System MUST prevent switching away from `Complete the Story` when the `Hangman` tab
  is activated, and MUST display a brief retro tooltip or toast reading `"Coming in Phase 2!"` that
  auto-dismisses without stacking duplicates on repeated clicks.
- **FR-004**: System MUST display a centered hero section featuring the eyebrow
  `LEVEL UP YOUR VOCABULARY`, the uppercase title `COMPLETE THE STORY`, a concise game subtitle,
  and two mode-selection actions: `1v1 VS CPU` and `GROUP PARTY` (with `MAX 25` indicator).
- **FR-005**: System MUST open a floating cosmic pixel-art entry modal overlay over the dimmed
  portal background when the user activates `1v1 VS CPU` (1v1 solo mode), `GROUP PARTY` (Group
  Party mode), or `PLAY NOW` (Group Party mode), displaying the selected mode and providing a
  Back/Close action to return to the landing page.
- **FR-006**: System MUST provide a centered quick-join code pill bar (`CODE: [ _ _ _ _ _ _ ]`) at
  the bottom of the landing page that accepts up to 6 numeric digits, strips non-digit characters
  on input/paste, validates that exactly 6 digits are entered before submitting, and opens the
  floating entry modal overlay in Join Party mode with the 6-digit code pre-filled when the player
  clicks `JOIN` or presses `Enter` (no automatic submission on the 6th digit).
- **FR-007**: System MUST display star-bullet (`★`) feature callouts in the bottom-left and
  bottom-right corners of the landing layout (reflowing cleanly on smaller screens) to highlight
  core *Complete the Story* features.
- **FR-008**: System MUST visually conform to the Cosmic 16-Bit Pixel Art design system
  (`design_system_specification.md`), including the deep-space palette, cosmic portal and twinkling
  starfield backdrop, blocky pixel display and body typography, stepped pixel borders without large
  rounded corners, tactile button press feedback, and crisp pixelated icon rendering.
- **FR-009**: System MUST maintain full readability, accessible interactive controls, and zero
  horizontal overflow across all viewport widths from `360px` to `1440px+`.
- **FR-010**: System MUST honor user reduced-motion preferences by disabling decorative twinkling
  starfield and ambient motion effects when reduced motion is active.
- **FR-011**: System MUST operate 100% locally in the browser with zero external paid API calls or
  Hangman gameplay scaffolding.

### Key Entities

- **Game Tab**: Represents an entry in the top navigation game switcher (`id`, `label`, `status`
  as active or locked, optional `badge` such as `PHASE 2`, and optional locked notice message).
- **Game Mode Selection**: Represents the player's chosen entry path (`1v1-cpu` or `group-party`)
  and optional pre-filled `partyCode` (6-digit numeric string) carried into the next entry screen.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of first-time visitors can identify the active game (`Complete the Story`),
  recognize that `Hangman` is locked for Phase 2, and choose a play mode (`1v1 VS CPU`,
  `GROUP PARTY`, or quick-join by code) within 10 seconds of landing on the page.
- **SC-002**: Entering a valid 6-digit party code in the quick-join bar and submitting transitions
  the user to the Join Party flow with the exact code pre-filled in 1 interaction (under 1 second
  response time).
- **SC-003**: Clicking the locked `Hangman` tab surfaces the `"Coming in Phase 2!"` feedback
  immediately (within 200ms) and keeps the user on the active `Complete the Story` view 100% of the
  time.
- **SC-004**: Zero horizontal scroll or clipped text occurs across all tested viewports from
  `360px` (mobile) to `1440px` (desktop), including both `390px` and `1280px` quality-gate widths.
- **SC-005**: All decorative ambient starfield animations cease when the device's reduced-motion
  setting is enabled, with zero loss of content legibility or control usability.

## Assumptions

- **Epic 2 Entry Handoff**: Until Epic 2 (Profile & Party Setup) replaces its contents, the
  floating entry modal overlay displays a cosmic pixel-art placeholder state confirming the
  selected mode (`1v1 VS CPU`, `GROUP PARTY`, or `JOIN PARTY`) and any pre-filled 6-digit party
  code, with a Back/Close action to dismiss it.
- **Toast Auto-Dismiss Timing**: The `"Coming in Phase 2!"` notice displayed when clicking
  `Hangman` automatically dismisses after approximately 2.5–3 seconds.
- **Star-Bullet Callout Content**: The bottom-left and bottom-right `★` callouts highlight concise
  Phase 1 value propositions (such as local CPU practice, up to 25 players, and voice/text turns).
- **Zero Hangman Scaffolding**: Per the project constitution, no Hangman game logic, routes, or
  state stores are created in Phase 1—only the locked visual tab and `"Coming in Phase 2!"` notice.
