# Research & Technical Decisions: Opening Sentence Voting

**Feature**: `004-opening-sentence-voting`  
**Date**: 2026-12-20

## 1. Pure Local Starter Engine (`src/engine/`)

- **Decision**: Create `src/engine/starters.json` (24 curated opening sentences across cosmic,
  mystery, fantasy, sci-fi, and comedy themes) and `src/engine/starterEngine.ts` (pure TypeScript,
  zero React imports) exporting `dealStarterOptions`, `tallyVotes`, and `resolveVoteWinner` with
  optional `rng` injection for 100% deterministic unit tests.
- **Rationale**: Directly fulfills `.specify/memory/constitution.md`'s Zero Paid API Keys principle
  and `src/engine/` pure TypeScript architecture rule while making tie-breaking math trivially
  verifiable.
- **Alternatives Considered**:
  - Generating sentences via external LLM API: Strictly forbidden by Constitution Principle I.
  - Hardcoding sentences inside `VotingScreen.tsx`: Rejected because pure logic belongs in
    `src/engine/` with zero React imports.

## 2. Synchronized 4-Starter Deal & Host-Authoritative Tie Resolution

- **Decision**: Deal the 4 `StarterSentence` options inside `roomService.startGame(code, hostId)`
  and attach `voteState` directly onto `PartyLobby`. Every `castVote(code, playerId, starterId)`
  updates `votesByPlayer[playerId] = starterId` (guaranteeing strictly 1 vote per player) and
  broadcasts `room_state`. When the 5-second countdown hits `00:00`, only the host (or solo player)
  calls `resolveVote`, executing `resolveVoteWinner` and broadcasting the single authoritative
  `winningStarterId` + `wasTie` + `openingSentence` to all connected clients.
- **Rationale**: Guarantees 100% of connected players see the exact same 4 starter sentences and
  never disagree on a randomly broken tie.
- **Alternatives Considered**:
  - Client-side independent tie-breaking with a shared seed: More complex and brittle if a late
    vote packet arrives out of order; host-authoritative resolution is simpler and mirrors
    StoryVerse's Host-Driven Multiplayer principle.

## 3. Countdown Timer & Reveal Pause Safety

- **Decision**: Drive the `00:05` → `00:00` countdown with a 1-second `setInterval` (or
  `100ms` progress tick for smooth stepped pixel bar depletion) that always runs the full 5
  seconds (per Clarifications Q1), locks voting at `00:00`, triggers `resolveVote`, and then runs
  a `1200ms` reveal `setTimeout` highlighting `"WINNING OPENER!"` / `"TIE-BREAKER WINNER!"` before
  setting `activeScreen = 'gameplay'` (per Clarifications Q2). Both interval and timeout are
  strictly cleared in `useEffect` cleanup functions on unmount or early exit.
- **Rationale**: Prevents timer leaks/double-ticks per Constitution Coding Rules and keeps
  automated fake-timer tests crisp and deterministic.

## 4. Shared Voting Flow for Group Party & 1v1 vs CPU (`useGameStore`)

- **Decision**: Introduce `src/store/useGameStore.ts` (Constitution-prescribed store name) to hold
  `mode`, `openingSentence`, and `soloVoteState` (`startSoloVote`, `castSoloVote`,
  `resolveSoloVote`) so `VotingScreen` supports both Group Party (via `useLobbyStore`) and 1v1 vs
  CPU (via `useGameStore`) with identical UI and countdown behavior.
- **Rationale**: Eliminates duplicate voting UI between Group and 1v1 modes and establishes
  `useGameStore` cleanly ahead of Epics 5–7.
