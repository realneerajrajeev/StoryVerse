# Feature Specification: Critics Score, Best Line & Winner Awards

**Feature Branch**: `007-critics-score-awards`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Implement Epic 7: Critics Score, Best Line & Winner Awards (US-7.1) from @user_stories_specification.md and @design_system_specification.md"

## Clarifications

### Session 2026-12-20

- Q: How should the 5-star pixel visual rating display intermediate Critics Scores (such as `7.4 / 10`)? → A: Support half-star precision (`score / 2` rounded to nearest `0.5`, rendering filled, half-filled, and empty pixel stars).
- Q: When `PLAY AGAIN` is clicked at the end of a Group Party match, where should players go? → A: Reset finished game state and return to the Landing screen (in `1v1 VS CPU` mode, return to the `1v1 VS CPU` staging screen).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Local Critics Score, Best Story Line & Winner Celebration (Priority: P1)

As a player finishing a *Complete the Story* match (in either Group Party or 1v1 vs CPU mode), I
want to see an immediate Critics Score (`X.X / 10`), a 5-star visual rating, a witty critic review
quote, the Best Story Line award, and the Winning Player with fair tie-breaking so that every match
ends with a fun, memorable celebration—without requiring any external paid AI API keys.

**Why this priority**: The end-of-game celebration is the payoff for the entire collaborative
storytelling loop, rewarding both vocabulary mastery and expressive writing.

**Independent Test**: Can be fully tested by completing a 1v1 or Group Party match and clicking
`END & SCORE STORY`, then verifying the Results screen displays the falling pixel-star celebration
backdrop, `STORY COMPLETE!`, a deterministic `X.X / 10` Critics Score, 5 pixel stars, a witty
critic quote, the Winner Crown Card (including tie-breaker explanation when tied), the Best Story
Line Award card, the ranked pixel leaderboard, and the full story transcript.

**Acceptance Scenarios**:

1. **Given** a match ends with one or more submitted story lines, **When** players arrive on the
   Critics Score & Awards screen, **Then** they see a falling pixel-star celebration backdrop
   (respecting reduced-motion preferences), a `STORY COMPLETE!` header, a Critics Score formatted
   as `X.X / 10`, a 5-star pixel visual rating, and a witty pre-written critic review quote matched
   to the story's score tier.
2. **Given** players submitted multiple story lines during the match, **When** the local scoring
   evaluator grades the story, **Then** it automatically selects the **Best Story Line** based on
   the highest heuristic sentence score (weighing vocabulary richness, random word usage, pacing,
   and expressiveness) and highlights the winning line alongside its author's name and avatar.
3. **Given** one player has a strictly higher cumulative point total than all other players,
   **When** the Winner Crown Card is displayed, **Then** that player is crowned the winner with
   their avatar, name, and final points.
4. **Given** two or more players are tied for the highest cumulative points (including when all
   players have identical points), **When** the Winner Crown Card is displayed, **Then** the tie is
   broken by awarding victory to the tied player who authored the highest-scoring Best Story Line,
   and a clear tie-breaker explanation note is displayed on the Winner Crown Card.

---

### User Story 2 - Copy Full Story & Play Again Flow (Priority: P2)

As a player celebrating the end of a story, I want to copy the complete collaborative story to my
clipboard and easily start a new match (`PLAY AGAIN`) so that I can share our creation with friends
and jump straight into another round.

**Why this priority**: Sharing the funny or imaginative story and seamlessly starting another round
drives replayability in party settings.

**Independent Test**: Can be tested independently on the Results screen by clicking `COPY FULL
STORY` (confirming clipboard copy and toast/button confirmation) and clicking `PLAY AGAIN`
(confirming clean state reset and navigation back to a fresh match flow).

**Acceptance Scenarios**:

1. **Given** a player is viewing the Critics Score & Awards screen, **When** they click `COPY FULL
   STORY`, **Then** the complete formatted story (opening sentence followed by all non-empty player
   lines in order, plus Critics Score summary) is copied to the clipboard and a crisp visual
   confirmation (`COPIED!`) is shown.
2. **Given** a solo player (`1v1 VS CPU`) clicks `PLAY AGAIN`, **When** the action runs, **Then**
   the previous match state is cleared and they return cleanly to the 1v1 staging flow ready to
   start a fresh match.
3. **Given** a Group Party player clicks `PLAY AGAIN`, **When** the action runs, **Then** the
   finished lobby and game state are cleared and they return cleanly to the Landing screen so
   another party or solo match can begin immediately without residual scores or commits.

---

### Edge Cases

- **All players timed out (zero non-empty story lines)**: The Critics Score evaluator gracefully
  produces a low-tier score (e.g., `1.0 / 10`–`3.0 / 10`) with a humorous empty-story critic quote,
  displays `"No lines submitted this match."` in the Best Story Line card, and still ranks players
  without crashing.
- **Tied players where none of the tied players submitted a line**: Falls back deterministically to
  the first tied player in turn order with a clear tie-breaker note instead of crashing or showing
  `undefined`.
- **Clipboard unavailable or denied**: `COPY FULL STORY` handles clipboard rejection gracefully and
  shows a fallback message without throwing an unhandled error.
- **Reduced motion (`prefers-reduced-motion: reduce`)**: Falling celebration pixel stars are
  disabled while keeping the static cosmic celebration aesthetic crisp.
- **Responsive layout (`360px`–`1440px+`)**: Top banner, side-by-side Winner Crown & Best Story
  Line cards (stacked on mobile), leaderboard, and action buttons render with zero horizontal
  overflow.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST compute a deterministic, 100% browser-local Critics Score (`1.0` to
  `10.0`, formatted as `X.X / 10`), a 5-star visual rating with half-star precision (`score / 2`
  rounded to the nearest `0.5`, rendering filled, half-filled, and empty pixel stars), and a witty
  pre-written critic review quote matched to the score tier, using heuristic evaluation of
  vocabulary richness, random word usage percentage, sentence pacing, and
  punctuation/expressiveness—with zero external paid API keys.
- **FR-002**: System MUST score every non-empty submitted story line using transparent local
  heuristics and automatically select the **Best Story Line** with the highest sentence score,
  displaying the quote, author name, and author avatar on the **Best Story Line Award** card.
- **FR-003**: System MUST determine the **Winning Player** by highest cumulative total points, and
  whenever two or more players tie for first place (including when all players share the same
  score), MUST award the win to the tied player who authored the highest-scoring story line,
  displaying an explicit tie-breaker note on the **Winner Crown Card**.
- **FR-004**: System MUST present the Critics Score & Awards screen following the Cosmic 16-Bit
  Pixel Art layout: falling pixel-star celebration backdrop (respecting `prefers-reduced-motion:
  reduce`), top banner (`STORY COMPLETE!`, `X.X / 10`, 5 pixel stars, critic quote), side-by-side
  Winner Crown Card and Best Story Line Award card, compact pixel leaderboard, full story
  transcript, and `COPY FULL STORY` + `PLAY AGAIN` buttons.
- **FR-005**: System MUST copy the formatted full story (opening sentence + ordered story lines +
  Critics Score summary) to the clipboard when `COPY FULL STORY` is clicked, displaying inline
  confirmation feedback and handling clipboard unavailability gracefully.
- **FR-006**: System MUST reset match state cleanly when `PLAY AGAIN` is clicked—returning solo
  players to the `1v1 VS CPU` staging screen (preserving profile) and returning Group Party players
  to the Landing screen—so players can immediately begin a new match with zero leftover commits,
  scores, or timers.
- **FR-007**: System MUST render cleanly with zero horizontal overflow across viewports from
  `360px` to `1440px+`.

### Key Entities

- **Critic Report**: Local evaluation result containing `criticsScore` (`1.0`–`10.0`),
  `starRating` (`0.5`–`5.0` in `0.5`-star steps), `criticQuote`, `bestLine` (selected commit + sentence score or `null`),
  `winner` (winning player record), `wasTieBreaker` (boolean), `tieBreakerReason` (string or
  `null`), and `metrics` (vocabulary richness, random word usage %, pacing, expressiveness).
- **Ranked Standings**: Ordered list of all match players sorted by cumulative points descending
  (with tie-breaker winner placed at `#1`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of completed matches (both 1v1 vs CPU and Group Party) immediately display a
  valid `X.X / 10` Critics Score, 5-star visual rating, critic review quote, Winner Crown Card, and
  Best Story Line Award with zero external network calls or API keys.
- **SC-002**: 100% of tie-for-first-place scenarios deterministically crown the tied player with
  the highest-scoring story line and display a clear tie-breaker explanation.
- **SC-003**: Players can copy the complete story in a single click and return to a fresh match via
  `PLAY AGAIN` with zero residual state.
- **SC-004**: The Critics Score & Awards screen renders with zero horizontal overflow from `360px`
  to `1440px+` and respects `prefers-reduced-motion: reduce`.

## Assumptions

- **Deterministic Local Scoring**: Identical story transcripts always yield the exact same Critics
  Score, Best Story Line, and Winner so tests and live party displays are consistent across all
  connected clients in Group Party mode.
- **Play Again Behavior**: In `1v1 VS CPU` mode, `PLAY AGAIN` resets game state and returns the
  player to the `1v1 VS CPU` staging screen (preserving their profile name/avatar) so they can
  start another match in one click; in Group Party mode, `PLAY AGAIN` leaves/resets the finished
  game and returns cleanly to the Landing screen.
