# Feature Specification: Opening Sentence Voting

**Feature Branch**: `004-opening-sentence-voting`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Implement Epic 4: Opening Sentence Voting (US-4.1) from @user_stories_specification.md and @design_system_specification.md"

## Clarifications

### Session 2026-12-20

- Q: Should the 5-second opening vote always run the full 5 seconds, or end early as soon as every connected player has cast a vote? → A: Always run the full 5-second countdown so players can switch votes until `00:00`.
- Q: When the countdown hits `00:00` and the winning opening sentence is locked in, should the screen briefly highlight the winning card before entering Gameplay, or transition immediately? → A: Briefly highlight the winning card (~1.2s) before automatically advancing to Active Gameplay.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 5-Second Opening Sentence Vote (Priority: P1)

As a player starting a match of *Complete the Story*, I want to vote on one of 4 curated opening
sentences within a 5-second countdown so that our group collaboratively chooses how the story
begins.

**Why this priority**: Choosing the opening sentence kicks off every match with immediate energy,
involves every player (even before non-host screens become view-only during turns), and pins the
starting line for the story timeline.

**Independent Test**: Can be fully tested by starting a 2+ player lobby (or 1v1 match), verifying
all connected players see the exact same 4 curated starter sentences and a depleting `00:05`
countdown timer, casting and switching votes while observing live vote count badges update, and
confirming that when the timer reaches `00:00`, the highest-voted sentence (or randomly chosen tie
winner by the host) becomes the pinned opening sentence for gameplay.

**Acceptance Scenarios**:

1. **Given** the host starts a match from the lobby (or a solo player starts a 1v1 match),
   **When** the Opening Sentence Voting screen loads, **Then** all connected players see the exact
   same 4 distinct curated opening sentences in a 2×2 card grid alongside a prominent glowing cyan
   `00:05` countdown timer and a depleting pixel progress bar at the top center.
2. **Given** voting is active (`00:05` down to `00:01`), **When** a player clicks or taps one of
   the 4 starter sentence cards, **Then** that card highlights with an active glowing sky-blue
   border, its live vote count badge increments by 1, and all connected players see the updated
   vote count in real time.
3. **Given** a player has already voted for one sentence while the countdown is still running,
   **When** they click a different sentence card, **Then** their vote moves cleanly to the newly
   selected card (decrementing the previous card and incrementing the new card) so each player
   always has at most one active vote.
4. **Given** the countdown reaches `00:00`, **When** voting concludes, **Then** all vote cards
   lock, the sentence with the most votes is declared the winning opening sentence, and all
   connected players advance together into Active Gameplay with that exact sentence pinned at the
   top.
5. **Given** two or more starter sentences tie for the highest vote count (including a 0-vote tie)
   when the timer hits `00:00`, **When** the host resolves the tie, **Then** the host randomly
   selects one winner strictly from the tied top-voted options and synchronizes that single winning
   sentence to every connected player.

---

### User Story 2 - Local Curated Starter Bank & Responsive Cosmic Presentation (Priority: P2)

As a player on desktop or mobile, I want every match to draw fresh, creative opening sentences
100% locally without external APIs and display the 2×2 voting grid cleanly without horizontal
overflow.

**Why this priority**: A rich local starter bank keeps replays fun at zero API cost, and a clean
responsive layout ensures mobile players can read all 4 sentences and vote comfortably within 5
seconds.

**Independent Test**: Can be tested independently by starting multiple voting rounds to confirm
4 distinct curated sentences are drawn locally with zero network API calls, and inspecting the
voting screen from `360px` to `1440px+` viewports to confirm readability and zero horizontal
overflow.

**Acceptance Scenarios**:

1. **Given** a new voting round starts, **When** the 4 starter options are dealt, **Then** all 4
   sentences are distinct, drawn 100% locally from a curated bank of at least 20 engaging opening
   sentences, with zero external AI or paid API calls.
2. **Given** a player views the voting screen on desktop (`1280px`+) or mobile (`360px`–`390px`),
   **When** the screen renders, **Then** the countdown timer, depleting pixel bar, and starter
   cards (2×2 grid on wider screens, single column on narrow phones) display with readable
   typography and zero horizontal overflow.

---

### Edge Cases

- **Zero votes cast before `00:00`**: Treated as a 4-way tie; the host randomly selects one of the
  4 starter sentences so the match proceeds smoothly.
- **Late clicks after `00:00`**: Once the countdown hits `00:00`, vote cards are disabled/locked
  and ignore further clicks.
- **Tie-breaking consistency across players**: Only the host executes random tie-breaking and
  broadcasts the winning sentence ID so all connected clients never disagree on the winner.
- **Leaving the voting screen early**: Navigating back to Landing cleanly cancels the countdown
  timer with no stray state updates or memory leaks.
- **Reduced motion preference**: The depleting progress bar updates cleanly without jarring
  decorative animations when reduced motion is enabled.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a local curated bank of at least 20 distinct, engaging opening
  story sentences with zero external paid API keys, and deal 4 unique starter sentences per voting
  session.
- **FR-002**: System MUST synchronize the exact same 4 dealt starter sentences to all connected
  players simultaneously when a Group Party starts voting.
- **FR-003**: System MUST display a prominent glowing cyan countdown timer starting at `00:05`
  that always runs the full 5 seconds (`00:05` → `00:00`, never ending early) paired with a
  depleting pixel progress bar at the top center of the voting screen.
- **FR-004**: System MUST display the 4 starter sentences in chunky cosmic-navy cards (2×2 grid on
  tablet/desktop, stacked cleanly on narrow mobile) with live vote count badges on each card.
- **FR-005**: System MUST allow each connected player to cast one vote (and switch their vote
  before `00:00`), highlighting their selected card with a glowing sky-blue border and updating
  live vote counts across all connected screens.
- **FR-006**: System MUST lock voting when the countdown reaches `00:00`, determine the winning
  sentence by highest vote count (breaking any tie—including 0 votes—randomly on the host strictly
  among the tied top options), and synchronize the authoritative winner to all players.
- **FR-007**: System MUST briefly highlight the winning card (~1.2 seconds, showing
  `"WINNING OPENER!"` or `"TIE-BREAKER WINNER!"` when a tie occurred), pin the winning opening
  sentence, and then automatically transition all connected players into the Active Gameplay view
  (or Epic 5 gameplay staging shell).
- **FR-008**: System MUST support the same 4-sentence, 5-second voting flow for solo **1v1 vs CPU**
  players entering from the solo staging screen.
- **FR-009**: System MUST cleanly clear all countdown and transition timers on unmount or early
  exit, follow the Cosmic 16-Bit Pixel Art design system (`design_system_specification.md`), and
  maintain zero horizontal overflow from `360px` to `1440px+`.

### Key Entities

- **Starter Sentence**: A curated opening line (`id`, `text`, optional `genre` / `tag`) stored in
  the local starter bank.
- **Vote State**: Active voting session state (`options` [4 distinct `StarterSentence` items],
  `votesByPlayer` [map of `playerId` → `starterId`], `startedAt` / `secondsLeft` [`5` down to `0`],
  `winningStarterId` [`string | null`], `isResolved` [boolean]).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of connected players in a Group Party receive the identical 4 starter sentences
  and see vote count updates within 1 second of each cast or changed vote.
- **SC-002**: The countdown accurately ticks from `00:05` to `00:00` in 5 seconds, locks voting
  immediately at `00:00`, and resolves a single consistent winning sentence across 100% of
  connected players (including ties and 0-vote rounds).
- **SC-003**: Each player's vote is strictly 1-per-player (switching votes never inflates total
  vote counts above the number of connected players).
- **SC-004**: Voting works 100% locally with zero external API calls and renders with zero
  horizontal overflow across all viewports from `360px` to `1440px+`.

## Assumptions

- **Epic 5 Gameplay Integration Boundary**: Once the winning opening sentence is resolved, all
  players transition to a Gameplay screen shell displaying the pinned opening sentence, active
  round header (`ROUND 1`), and synchronized lobby settings, ready for Epic 5's Git-commit story
  timeline and Host Console.
- **Winner Reveal Pause**: After `00:00`, the winning card displays a brief visual highlight
  (~1.2 seconds) showing `"WINNING OPENER!"` before advancing into Active Gameplay so players can
  see which sentence won (cleanly cancelled on unmount).
- **Solo 1v1 Entry**: Clicking `START VOTE` on `SoloEntryScreen` launches the same 5-second
  4-starter voting screen locally for the solo player (with the solo player acting as host for
  resolution).
