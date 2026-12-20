# Feature Specification: Core Gameplay — Git-Commit Story & Host Console

**Feature Branch**: `005-core-gameplay-host-console`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Implement Epic 5: Core Gameplay — Git-Commit Story & Host Console (US-5.1 to US-5.6) from @user_stories_specification.md and @design_system_specification.md"

## Clarifications

### Session 2026-12-20

- Q: When a random vocabulary word is rolled and the host clicks `SKIP WORD (PENALTY)`, should the player still submit a sentence for the story (at `-2 PTS`) or skip their entire turn immediately? → A: Player still gets their turn timer to submit a sentence, receiving `-2 PTS` penalty on submission (or `0 PTS` on empty timeout).
- Q: Once the host clicks `ACCEPT WORD` / `SKIP WORD` (or when no random word was rolled), should the turn countdown start immediately or wait until the host clicks `START TURN` / `START VOICE`? → A: Start the turn countdown immediately after `ACCEPT WORD` / `SKIP WORD` (or immediately when no word is rolled).
- Q: If a player receives a `-2 PTS` penalty when their total score is `0`, should their cumulative score be allowed to go negative (e.g., `-2`) or stay floored at `0`? → A: Allow negative cumulative scores (e.g., `-2`) so commit badges always sum exactly to the player's total.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Git-Commit Story Timeline & View-Only Player Screens (Priority: P1)

As a player in an active match (especially a non-host player watching on my phone), I want to see
the pinned opening sentence, a straight vertical Git-commit story timeline showing each submitted
line with author and points, the active speaker callout, any rolled random vocabulary word, the
live countdown timer, and cumulative scores—while non-host screens stay strictly view-only.

**Why this priority**: The vertical Git-commit timeline and host-driven, view-only model are the
defining visual and multiplayer experience of StoryVerse.

**Independent Test**: Can be tested independently by entering Active Gameplay in a 2+ player
lobby, verifying non-host screens show the pinned opening sentence, timeline commits (avatar + name
on left, sentence with highlighted random word in center, points badge on right), active speaker,
timer, and scores with a `VIEW-ONLY` status bar and zero voice/text/round-control inputs.

**Acceptance Scenarios**:

1. **Given** a match transitions from Opening Sentence Voting into Active Gameplay, **When** the
   screen loads, **Then** all players see a pinned top banner showing `ROUND 1`, turn progress
   (e.g., `1 / 4`), and the winning opening sentence.
2. **Given** a turn is submitted, **When** the new story commit appears, **Then** it renders along
   a straight glowing cyan vertical timeline connected by commit nodes (`●`), with the player's
   avatar and name on the left, the submitted sentence in the center (highlighting the accepted
   random word in glowing cyan when used), and the color-coded points badge (`+5`, `+3`, `0`, or
   `-2`) on the right.
3. **Given** a non-host player is viewing Active Gameplay, **When** they inspect the bottom area
   of their screen, **Then** they see a clean `VIEW-ONLY` status indicator showing whose turn it is
   and live scores, with zero voice, text, word accept/skip, or round-end controls.

---

### User Story 2 - Random Player Order per Round & Turn Progression (Priority: P1)

As a player, I want the game to select a random player for each turn without repeating anyone
within the same round so that every player gets exactly one fair turn per round before the host
decides to play another round or end the game.

**Why this priority**: Fair, non-repeating turn order and clean round boundaries drive the entire
match loop.

**Independent Test**: Can be tested independently in a lobby of `N` players by completing `N` turns
and verifying every player ID appears exactly once in Round 1, followed by host-only `NEXT ROUND`
and `END & SCORE STORY` actions where `NEXT ROUND` reshuffles all `N` players for Round 2 while
preserving cumulative points and the growing story timeline.

**Acceptance Scenarios**:

1. **Given** a lobby has `N` players starting Round `R`, **When** the round initializes, **Then** a
   shuffled turn queue of length `N` containing each player exactly once is created and synced to
   all screens.
2. **Given** all `N` players have completed their turn in Round `R`, **When** the final turn of the
   round finishes, **Then** the host sees `NEXT ROUND` and `END & SCORE STORY` buttons (while
   non-host players see a waiting message).
3. **Given** the host clicks `NEXT ROUND`, **When** Round `R+1` begins, **Then** all `N` players
   are reshuffled into a fresh non-repeating turn order, cumulative player points and prior story
   commits are preserved, and turn progress resets to `1 / N` for `ROUND R+1`.
4. **Given** the host clicks `END & SCORE STORY`, **When** the match ends, **Then** all connected
   players advance simultaneously to the Critics Score & Awards stage with the completed story and
   final cumulative scores preserved.

---

### User Story 3 - Random Word Challenge, Accept/Skip Choice & Scoring Rules (Priority: P1)

As a called player, I want to see my assigned random vocabulary word (and its short definition)
*before* my turn timer begins and choose whether to accept it for bonus points or skip it with a
penalty, with fair automatic scoring on submission.

**Why this priority**: The optional random vocabulary challenge is the core educational and
risk-reward mechanic that levels up players' English vocabulary.

**Independent Test**: Can be tested independently across all 4 scoring outcomes: (a) word rolled
and accepted + used as a whole word within timer → `+5 pts`, (b) no word rolled + valid sentence
within timer → `+3 pts`, (c) word skipped OR accepted word omitted from submitted sentence →
`-2 pts`, (d) timer expires with no sentence submitted → `0 pts`.

**Acceptance Scenarios**:

1. **Given** `Random Word Generator` is `ON`, **When** a player's turn begins, **Then** the system
   rolls for a random vocabulary word from the curated local word bank according to the host's
   `Word Spawn Chance` (`25%`, `50%`, or `100%`) *before* starting the turn countdown.
2. **Given** a random vocabulary word is rolled for the active player, **When** the Host Console
   presents the challenge, **Then** the word and its brief definition are visible to all players,
   and the host sees `ACCEPT WORD` and `SKIP WORD (PENALTY)` controls before the timer starts.
3. **Given** the player accepts the rolled word and submits a valid sentence before the timer
   reaches `0` containing that word (case-insensitive whole-word match), **When** the turn is
   scored, **Then** the commit awards `+5 PTS` (mint green badge) and highlights the used word in
   glowing cyan.
4. **Given** the player accepts the rolled word and submits a valid sentence that does NOT contain
   the exact word (or only contains it as a substring of another word), **When** the turn is
   scored, **Then** the commit records `-2 PTS` (penalty coral badge).
5. **Given** the player chooses `SKIP WORD (PENALTY)`, **When** they proceed with their turn and
   submit a valid sentence within the timer, **Then** the commit records `-2 PTS` (penalty coral
   badge) for skipping the vocabulary challenge.
6. **Given** no random word was rolled (either generator is `OFF` or spawn roll did not trigger)
   and the player submits a valid sentence within the timer, **When** the turn is scored, **Then**
   the commit awards `+3 PTS` (warning amber badge).
7. **Given** the turn timer reaches `0` with no sentence submitted (empty input), **When** the turn
   expires, **Then** the commit records `0 PTS` (muted slate badge) and advances to the next player
   (or round-end).

---

### User Story 4 - Host Voice & Text Turn Controls (Priority: P1)

As a party host, I want to run each player's turn using either **Voice Mode** (`START VOICE` /
pulsing red `END VOICE`) or **Text Mode** (sentence input + `SUBMIT` / `Enter`), with graceful
fallback to Text Mode when browser speech recognition is unavailable.

**Why this priority**: Dual Voice and Text controls let in-person party players speak naturally
through the host's device while guaranteeing 100% playability on any browser or noisy room.

**Independent Test**: Can be tested independently by executing turns via Text Mode (`Enter` and
`SUBMIT`), testing Voice Mode (`START VOICE` starting the timer + live transcript, `END VOICE`
stopping recording and submitting), testing timer warning under 10 seconds, and verifying a clear
fallback notice when speech recognition is unsupported.

**Acceptance Scenarios**:

1. **Given** the host is ready to run a player's turn in Text Mode, **When** the host types a
   sentence into the input field and clicks `SUBMIT` or presses `Enter`, **Then** the sentence is
   trimmed, scored, appended to the Git-commit timeline, and synced live to all connected players.
2. **Given** the host's browser supports native speech recognition and the host selects Voice Mode,
   **When** the host clicks `START VOICE`, **Then** the turn countdown starts and live speech
   transcription begins; **When** the host clicks the pulsing red `END VOICE` button, **Then**
   recording stops and the captured transcript is submitted and scored.
3. **Given** the host's browser does not support native speech recognition, **When** the Host
   Console renders, **Then** Voice Mode is disabled/hidden with a clear inline fallback note
   directing the host to use Text Mode.
4. **Given** the turn countdown drops below 10 seconds, **When** the timer ticks, **Then** the
   countdown highlights in warning amber to alert the active speaker.

---

### Edge Cases

- **Whitespace-only text submission**: Clicking `SUBMIT` or pressing `Enter` with empty/whitespace
  text is ignored while the timer is still running (inline prompt encourages entering a sentence);
  if the timer reaches `0` with no text, the turn expires cleanly with `0 PTS`.
- **Whole-word matching with punctuation and capitalization**: If the rolled word is `"luminous"`,
  `"A Luminous! beam"` matches (`+5 PTS`), whereas `"luminosity"` does not match (`-2 PTS`).
- **Voice transcription empty when `END VOICE` is clicked**: If no speech was captured, host can
  retry or type in Text Mode before timer expiration (or let timer expire for `0 PTS`).
- **Timer expiration during active Voice recording**: Reaching `0` automatically stops speech
  recognition, submits any non-empty captured transcript (or records `0 PTS` if empty), and cleans
  up listeners.
- **Component unmount / leaving mid-turn**: All countdown intervals and active speech recognition
  sessions terminate cleanly on unmount with zero double-ticks or memory leaks.
- **Responsive layout (`360px`–`1440px+`)**: Long story sentences wrap cleanly inside the center
  column of the Git-commit timeline without horizontal overflow; the fixed bottom Host Console /
  View-Only bar stays accessible on mobile phones.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a curated local vocabulary bank of at least 40 English words
  (each with `word`, `difficulty`, and concise `definition`) with zero external paid API keys.
- **FR-002**: System MUST generate a non-repeating random turn order containing all `N` players at
  the start of every round, ensuring each player takes exactly 1 turn per round before round-end.
- **FR-003**: System MUST roll for a random vocabulary word before each turn's countdown begins
  using the lobby's `Random Word Generator` (`ON`/`OFF`) and `Word Spawn Chance` (`25%`/`50%`/
  `100%`) settings, avoiding recently used words within the same match when possible.
- **FR-004**: System MUST display any rolled vocabulary word and its short definition to all
  players before the turn timer starts, presenting `ACCEPT WORD` and `SKIP WORD (PENALTY)` controls
  exclusively on the Host screen; once resolved (or immediately when no word is rolled), the turn
  countdown starts immediately.
- **FR-005**: System MUST enforce the exact scoring rules on every turn commit: `+5 pts` (valid
  sentence within timer containing the accepted word via case-insensitive whole-word match),
  `+3 pts` (valid sentence within timer when no word was rolled), `-2 pts` (valid sentence
  submitted after clicking `SKIP WORD (PENALTY)`, or accepted word omitted from submitted
  sentence), and `0 pts` (timer expired with no sentence submitted). Cumulative player scores MUST
  be the exact sum of their commit point deltas (negative totals allowed).
- **FR-006**: System MUST provide the Host with both **Voice Mode** (`START VOICE` / pulsing red
  `END VOICE` with live transcription) and **Text Mode** (sentence input + `SUBMIT` / `Enter`),
  gracefully disabling Voice Mode with a clear Text Mode fallback note when browser speech
  recognition is unavailable.
- **FR-007**: System MUST keep all non-host player screens strictly **view-only** during active
  gameplay, displaying the pinned opening sentence, Git-commit timeline, active speaker, rolled
  word, countdown timer, live scores, and a `VIEW-ONLY` status bar with zero input or round
  controls.
- **FR-008**: System MUST render all submitted turns in a straight vertical glowing cyan
  Git-commit timeline beneath the pinned opening sentence, showing avatar + name (left), sentence
  with glowing cyan highlighted vocabulary word when used (center), and color-coded points badge
  (right).
- **FR-009**: System MUST present `NEXT ROUND` and `END & SCORE STORY` controls exclusively to the
  Host after all `N` players finish Round `R`; `NEXT ROUND` reshuffles all players for Round `R+1`
  preserving cumulative points and story commits, and `END & SCORE STORY` transitions all connected
  players to the Results & Awards stage.
- **FR-010**: System MUST cleanly stop all turn timers and speech recognition sessions on unmount
  or early exit, follow the Cosmic 16-Bit Pixel Art design system
  (`design_system_specification.md`), and maintain zero horizontal overflow from `360px` to
  `1440px+`.

### Key Entities

- **Vocabulary Word**: Curated local entry (`id`, `word`, `difficulty` [`easy` | `medium` |
  `hard`], `definition`).
- **Story Commit**: A single turn entry on the vertical Git-commit timeline (`id`, `round`,
  `turnNumber`, `playerId`, `playerName`, `avatarType`, `avatarValue`, `sentence`, `assignedWord`
  [`VocabularyWord | null`], `wordDecision` [`'accepted' | 'skipped' | 'none'`], `wordUsed`
  [`boolean`], `pointsDelta` [`5 | 3 | 0 | -2`], `timedOut` [`boolean`], `createdAt`).
- **Active Turn State**: Current turn lifecycle (`round`, `turnOrder` [array of player IDs],
  `currentTurnIndex`, `phase` [`'word-decision' | 'active-turn' | 'round-end' | 'finished'`],
  `rolledWord`, `wordDecision`, `secondsLeft`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In a match of `N` players, every round executes exactly `N` turns with zero repeated
  player IDs within the same round, and cumulative points remain 100% consistent across all
  connected screens.
- **SC-002**: 100% of turn submissions are scored accurately across all 4 point tiers (`+5`, `+3`,
  `0`, `-2`), including strict case-insensitive whole-word verification with punctuation.
- **SC-003**: 100% of non-host screens render zero turn submission, word accept/skip, or round-end
  controls while updating live within 1 second of every host commit or phase change.
- **SC-004**: Both Text Mode and Voice Mode (with automatic Text fallback when unsupported) work
  cleanly with zero timer leaks on unmount and zero horizontal overflow across `360px`–`1440px+`.

## Assumptions

- **Skip Word Turn Flow**: When the host clicks `SKIP WORD (PENALTY)`, the active player still
  gets their normal turn timer to speak or type a sentence to keep the story flowing, and upon
  submission receives the `-2 PTS` penalty badge (if they also let the timer expire with no
  sentence, `0 PTS` / timeout applies, or `-2 PTS` penalty — we can confirm this cleanly in
  `/speckit-clarify`).
- **Turn Timer Start**: When no random word is rolled, the host can immediately start the turn
  (clicking `START TURN` / `START VOICE` or typing/submitting in Text Mode). When a word IS rolled,
  the timer stays paused until the host clicks `ACCEPT WORD` or `SKIP WORD (PENALTY)`.
- **Epic 6 & 7 Integration Boundaries**: Ending a match (`END & SCORE STORY`) transitions all
  connected players to a `ResultsScreen` shell displaying the completed story commits and final
  ranked player scores, ready for Epic 7's heuristic Critics Score, Best Story Line, and Winner
  Awards. Epic 5 also works cleanly in solo mode (ready for Epic 6's local CPU opponent response
  engine to plug into CPU turns).
