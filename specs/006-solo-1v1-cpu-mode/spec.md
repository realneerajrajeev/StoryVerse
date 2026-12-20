# Feature Specification: 1v1 vs CPU Mode

**Feature Branch**: `006-solo-1v1-cpu-mode`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Implement Epic 6: 1v1 vs CPU Mode (US-6.1) from @user_stories_specification.md and @design_system_specification.md"

## Clarifications

### Session 2026-12-20

- Q: In 1v1 vs CPU mode, should the human player always take Turn 1 and `StoryBot CPU` respond on Turn 2, or should the turn order shuffle randomly each round? → A: Human always takes Turn 1 and `StoryBot CPU` always responds on Turn 2.
- Q: When `StoryBot CPU` is rolled a random vocabulary word, should it always use the word (`100%` `+5 PTS`) or have a realistic ~80% success rate so solo matches stay competitive? → A: Balanced ~80% chance to use the rolled word (`+5 PTS`) and ~20% chance to skip/omit it (`-2 PTS`).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Solo Practice Loop Against Local StoryBot CPU (Priority: P1)

As a solo player, I want to play a full *Complete the Story* 1v1 match against a local CPU
opponent (`StoryBot CPU`) without needing a multiplayer lobby or paid API key so that I can
practice English vocabulary and storytelling anytime.

**Why this priority**: Solo 1v1 mode lets any visitor experience the complete StoryVerse loop
immediately—even when playing alone—while upholding the zero-paid-API-key principle.

**Independent Test**: Can be fully tested by clicking `1v1 VS CPU` on the landing page, entering a
player name, optionally adjusting solo settings, completing the 5-second opening vote, submitting a
player turn, observing `StoryBot CPU` automatically respond with a context-aware local sentence
that pops onto the Git-commit timeline with scored points, and completing a round to choose
`NEXT ROUND` or `END & SCORE STORY` into `ResultsScreen`.

**Acceptance Scenarios**:

1. **Given** a solo player completes their profile in `1v1 VS CPU` mode and enters the 1v1 staging
   screen, **When** they view the screen, **Then** they see themselves matched against
   `StoryBot CPU`, can optionally adjust solo practice settings (`Turn Timer`, `Random Word
   Generator`, `Word Spawn Chance`), and can click `START OPENING VOTE`.
2. **Given** the solo player finishes the 5-second opening sentence vote, **When** Active Gameplay
   begins, **Then** Round 1 includes both the human player and `StoryBot CPU` in the turn roster
   and displays both players' live cumulative scores.
3. **Given** it is the human player's turn in 1v1 mode, **When** they play their turn, **Then**
   they use the exact same random word Accept/Skip challenge, turn timer, Voice/Text controls, and
   scoring rules (`+5`, `+3`, `0`, `-2`) as Group Party mode.
4. **Given** it is `StoryBot CPU`'s turn, **When** the CPU turn begins, **Then** a brief
   `"STORYBOT CPU IS THINKING..."` status banner displays (hiding manual submission controls during
   the CPU's turn), and after a short natural pause the local keyword/template engine generates a
   continuation sentence referencing recent story keywords (and weaving in any rolled random
   vocabulary word), scores it with the same scoring rules, and appends it to the Git-commit story
   timeline.
5. **Given** both the human player and `StoryBot CPU` have completed their turns in Round `R`,
   **When** Round `R` ends, **Then** the player sees `NEXT ROUND` (continuing to Round `R+1` with
   cumulative scores preserved) and `END & SCORE STORY` (advancing to `ResultsScreen` showing both
   players' final standings and the full collaborative story).

---

### User Story 2 - Local Keyword-Matching CPU Engine & Zero-API Reliability (Priority: P2)

As a solo player, I want `StoryBot CPU`'s responses to feel relevant to the story and vary across
turns while running 100% locally in the browser with zero external API keys or network failures.

**Why this priority**: Contextual, varied responses make solo practice engaging and rewarding
without introducing external AI API costs or latency.

**Independent Test**: Can be tested independently by passing sentences containing various story
themes/keywords (cosmic, mystery, magic, tech, adventure, comedy) and optional rolled vocabulary
words into the local CPU engine and confirming it returns grammatical, varied continuation
sentences that incorporate the rolled vocabulary word when assigned, with zero network requests.

**Acceptance Scenarios**:

1. **Given** the previous story sentence contains recognizable theme keywords (e.g., `portal`,
   `star`, `dragon`, `robot`, `clock`, `library`), **When** the CPU engine generates a response,
   **Then** it selects a matching thematic continuation template rather than a generic unrelated
   line.
2. **Given** `StoryBot CPU` is assigned a rolled random vocabulary word, **When** the CPU executes
   its turn, **Then** it automatically accepts and incorporates the exact vocabulary word naturally
   as a whole word ~80% of the time (earning `+5 PTS` with cyan highlighting on the Git-commit
   timeline) and skips the word ~20% of the time (earning `-2 PTS` penalty) for realistic,
   competitive scoring.
3. **Given** the previous sentence was empty (player timed out) or contained no recognized theme
   keywords, **When** the CPU generates its sentence, **Then** it falls back gracefully to the
   pinned opening sentence context or general cosmic adventure templates without errors.

---

### Edge Cases

- **Player exits to Landing while `StoryBot CPU` is thinking**: The pending CPU response delay
  timer is cleanly cancelled on unmount with zero stray commits or state updates.
- **Deterministic turn order per round**: Every round deterministically runs Turn 1 (Human)
  followed by Turn 2 (`StoryBot CPU`), ensuring both participants take exactly 1 turn per round
  before `ROUND X COMPLETE!` appears.
- **Multiple rounds in 1v1 mode**: The CPU avoids repeating the exact same template back-to-back
  across consecutive turns.
- **Responsive layout (`360px`–`1440px+`)**: Solo staging settings, CPU thinking indicator, and
  1v1 timeline remain crisp and overflow-free on both mobile and desktop screens.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST include `StoryBot CPU` (with Robot pixel avatar and cumulative score
  tracking) alongside the human player in every `1v1 VS CPU` match, always ordering the human
  player on Turn 1 and `StoryBot CPU` on Turn 2 in each round, requiring zero lobby creation or
  paid external API keys.
- **FR-002**: System MUST allow the solo player to optionally adjust solo practice settings
  (`Turn Timer`: `15s`/`30s`/`45s`/`60s`, `Random Word Generator`: `ON`/`OFF`, `Word Spawn Chance`:
  `25%`/`50%`/`100%`) on the 1v1 staging screen before starting the opening vote.
- **FR-003**: System MUST provide a 100% local, deterministic keyword-matching and template-based
  CPU response engine that inspects recent story context (previous sentence or pinned opener),
  weaves in any rolled random vocabulary word as a whole word, avoids immediate template repetition,
  and falls back gracefully when no keywords match.
- **FR-004**: System MUST automatically execute `StoryBot CPU`'s turn after a brief natural pause
  (~1 second) with a visible `"STORYBOT CPU IS THINKING..."` status banner, hiding manual turn
  submission inputs during the CPU's turn.
- **FR-005**: System MUST score `StoryBot CPU`'s generated sentence using the exact same scoring
  rules (`+5 PTS` when it uses the rolled word ~80% of the time, `-2 PTS` when it skips/omits a
  rolled word ~20% of the time, or `+3 PTS` when no word was rolled) and append it to the vertical
  Git-commit timeline with cyan word highlighting when applicable.
- **FR-006**: System MUST present `NEXT ROUND` and `END & SCORE STORY` after both the human player
  and `StoryBot CPU` complete their turn in Round `R`, preserving cumulative points and story
  commits across rounds and advancing to `ResultsScreen` when ended.
- **FR-007**: System MUST cleanly cancel any pending CPU response timer on unmount or early exit,
  follow the Cosmic 16-Bit Pixel Art design system (`design_system_specification.md`), and maintain
  zero horizontal overflow from `360px` to `1440px+`.

### Key Entities

- **CPU Opponent (`StoryBot CPU`)**: Built-in `Player` record (`id: 'cpu-storybot'`,
  `name: 'StoryBot CPU'`, `avatarType: 'preset'`, `avatarValue: 'robot'`, `isHost: false`,
  `points: number`).
- **CPU Response Context**: Input to the local CPU engine (`previousSentence`, `openingSentence`,
  `assignedWord`, `usedTemplateIds`) producing `{ sentence, templateId }`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A solo player can complete a full 1v1 match (profile → 5-second vote → human turn →
  automatic CPU response → `END & SCORE STORY` → `ResultsScreen`) in under 60 seconds with zero
  network or API key dependencies.
- **SC-002**: 100% of `StoryBot CPU` turns automatically produce a grammatical continuation
  sentence within ~1.2 seconds, using a rolled vocabulary word ~80% of the time (`+5 PTS`) or
  skipping it ~20% of the time (`-2 PTS`) — and earning `+3 PTS` when no word is rolled — scoring
  accurately on the Git-commit timeline.
- **SC-003**: Zero stray CPU commits or timer leaks occur when exiting a 1v1 match mid-turn.
- **SC-004**: Solo staging, gameplay, and results views render with zero horizontal overflow across
  all viewports from `360px` to `1440px+`.

## Assumptions

- **Human Goes First in Round 1**: In 1v1 mode, the human player takes Turn 1 and `StoryBot CPU`
  responds on Turn 2 in every round so the human always sets the creative direction and the CPU
  reacts immediately to their line (matching US-6.1: "CPU responds automatically after the player's
  turn").
- **CPU Word Challenge Behavior**: When a random vocabulary word is rolled for `StoryBot CPU`, the
  CPU decides automatically (no manual Accept/Skip prompt required from the human player): it
  accepts and incorporates the word ~80% of the time (`+5 PTS`) and skips it ~20% of the time
  (`-2 PTS`).
- **Non-Host View-Only Countdown Bonus**: While working in `GameplayScreen.tsx`, we can keep Epic
  5's `VIEW-ONLY` non-host bar crisp and cleanly compatible with Group mode (and optionally
  complete Epic 5's `T016` non-host countdown if desired).
