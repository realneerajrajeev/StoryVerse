# Research & Technical Decisions: Core Gameplay — Git-Commit Story & Host Console

**Feature**: `005-core-gameplay-host-console`  
**Date**: 2026-12-20

## 1. Pure Turn & Vocabulary Engine (`src/engine/`)

- **Decision**: Create `src/engine/vocabulary.json` (48 curated English vocabulary words with
  `id`, `word`, `difficulty`, and concise `definition`) and `src/engine/turnEngine.ts` (pure
  TypeScript, zero React imports) implementing `shuffleTurnOrder`, `rollVocabularyWord`,
  `containsTargetWord` (case-insensitive `\bword\b` regex with escaping), `scoreTurnSubmission`,
  and `createInitialGameplayState`.
- **Rationale**: Satisfies Constitution Principle I (Zero Paid API Keys) and Coding Rules
  (`src/engine/` pure TypeScript with zero React imports; `\bword\b` word-boundary verification),
  and allows exhaustive deterministic unit testing of all 4 scoring tiers (`+5`, `+3`, `0`, `-2`).
- **Alternatives Considered**:
  - Substring `.includes(word)`: Explicitly rejected by the constitution because `"cat"` would
    falsely match `"catch"` or `"category"`.

## 2. Web Speech API Wrapper with Graceful Text Fallback

- **Decision**: Encapsulate `window.SpeechRecognition || window.webkitSpeechRecognition` in
  `src/utils/speechRecognition.ts` (`isSpeechRecognitionSupported`, `createSpeechSession`) so
  `HostConsole` offers `START VOICE` / pulsing red `END VOICE` when supported, automatically stops
  and submits on timer expiration or unmount, and cleanly disables Voice Mode with a clear Text
  Mode fallback note on unsupported browsers (and in jsdom tests).
- **Rationale**: Keeps browser-specific vendor prefixes isolated from React components and prevents
  runtime crashes or leaked mic sessions on unmount.
- **Alternatives Considered**:
  - Third-party cloud speech-to-text API (Whisper/Deepgram): Violates Constitution Principle I
    (Zero Paid API Keys).

## 3. Host-Authoritative Gameplay Sync (`realtime.ts`)

- **Decision**: Store `gameplay?: GameplayState` directly on `PartyLobby` and add
  `syncGameplay(code, hostId, gameplay, updatedPlayers)` to `RoomService` (`realtime.ts`),
  reusing the existing `room_state` broadcast event. Every host action (`ACCEPT WORD`,
  `SKIP WORD`, `SUBMIT`, timeout, `NEXT ROUND`, `END & SCORE STORY`) updates `PartyLobby` and
  broadcasts instantaneously to all view-only player screens.
- **Rationale**: Maintains backward-compatible Realtime event names (Constitution Branching &
  Deployment Discipline) and guarantees non-host screens stay strictly view-only and 100% in sync
  with the Host Console.
- **Alternatives Considered**:
  - Separate per-action RPC events for every gameplay transition: Higher complexity and greater
    risk of client drift compared to broadcasting authoritative `PartyLobby` snapshots.

## 4. Word Highlighting in `CommitTimeline`

- **Decision**: Highlight the accepted random vocabulary word inside each submitted sentence in
  `src/components/CommitTimeline.tsx` by splitting the sentence with a case-insensitive capturing
  word-boundary regex (`(\bword\b)`) and rendering matching segments in `<mark>` styled with
  `text-electric-cyan` (`#38BDF8`) and subtle cyan highlight background.
- **Rationale**: Safe (zero `dangerouslySetInnerHTML`), XSS-proof, and visually rewards players for
  using the vocabulary word.
