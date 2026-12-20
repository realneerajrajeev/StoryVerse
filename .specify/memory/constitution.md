<!--
Sync Impact Report
==================
- Version change: [UNRATIFIED TEMPLATE] → 1.0.0
- Modified principles:
  - [PRINCIPLE_1_NAME] → I. Zero Paid API Keys (NON-NEGOTIABLE)
  - [PRINCIPLE_2_NAME] → II. Authentic Cosmic Pixel-Art Aesthetic
  - [PRINCIPLE_3_NAME] → III. Host-Driven, View-Only Multiplayer
  - [PRINCIPLE_4_NAME] → IV. Mobile-First & Responsive Design
  - [PRINCIPLE_5_NAME] → Removed (project defines 4 core principles)
- Added sections:
  - Tech Stack Standards
  - Coding & Architecture Rules
  - Branching, Deployment & Quality Gates
- Removed sections:
  - Placeholder template sections ([SECTION_2_NAME], [SECTION_3_NAME], [PRINCIPLE_5_NAME])
- Follow-up TODOs: None
-->

# StoryVerse Constitution

This constitution defines the non-negotiable architectural, technical, UX, and workflow rules for
building and maintaining **StoryVerse ("Complete the Story")** in Antigravity with SpecKit.

## Core Principles

### I. Zero Paid API Keys (NON-NEGOTIABLE)

All story starters, random vocabulary words, 1v1 CPU responses, Best Story Line selection, and
Critics Score calculations MUST run 100% locally in the browser using deterministic JSON banks and
heuristic NLP rules. Contributors MUST NOT introduce OpenAI, Gemini, or any other paid external AI
API keys into the codebase.

**Rationale**: Keeps the application zero-cost to host and operate, eliminates API latency and
quota failures during live party sessions, and guarantees deterministic, offline-capable core game
logic.

### II. Authentic Cosmic Pixel-Art Aesthetic

Every screen, modal, button, and animation MUST adhere to `design.md`. Generic unstyled HTML,
rounded SaaS cards, and off-palette gradients MUST NOT be used.

**Rationale**: Visual consistency is central to StoryVerse's arcade party-game identity; off-theme
UI primitives break immersion across screens.

### III. Host-Driven, View-Only Multiplayer

After joining a lobby and clicking `READY`, non-host players MUST be strictly view-only during
active gameplay. All turn submissions (Voice and Text) and round transitions MUST be executed
exclusively on the Host (Party Creator) screen.

**Rationale**: Centralizing turn execution on the Host screen mirrors in-person party play (e.g.,
passing or sharing a host display) and prevents concurrent state races from remote clients.

### IV. Mobile-First & Responsive Design

Both the Host screen (typically a laptop or tablet) and View-Only player screens (typically mobile
phones) MUST render crisply, remain readable, and stay free of horizontal overflow from `360px` to
`1440px+` viewports.

**Rationale**: Party players join predominantly on mobile devices while hosts often project or share
larger screens; both form factors are first-class targets.

## Tech Stack Standards

- **Framework**: React 18+ with Vite and TypeScript (`strict: true` MUST be enabled).
- **Styling**: Tailwind CSS with custom pixel-art utility classes (`image-rendering: pixelated;`
  and stepped pixel borders).
- **Typography**: Google Fonts `Press Start 2P` for display text, headers, and buttons, and
  `Silkscreen` for body copy, sentences, timers, and room codes.
- **Animations**: Framer Motion using stepped easing (`steps(6)`) for retro transitions, commit
  node pop-ins, and twinkling stars.
- **State Management**: Zustand with centralized stores for `usePlayerStore`, `useLobbyStore`, and
  `useGameStore`.
- **Realtime Sync**: Supabase Realtime (`Broadcast` and `Presence`) on the Free Tier; a custom
  WebSocket or Express backend server MUST NOT be introduced.
- **Voice Input**: Browser-native Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)
  with automatic graceful fallback to Text Mode when unsupported or denied.
- **Hosting**: Cloudflare Pages (`npm run build` producing `dist/` with SPA fallback routing to
  `index.html`).

## Coding & Architecture Rules

- **Component Separation**: Code MUST be organized cleanly into:
  - `src/components/` — Reusable pixel UI primitives (`PixelButton`, `PixelCard`, `PixelModal`,
    `StarfieldBg`, `CommitTimeline`).
  - `src/pages/` (or `src/screens/`) — `LandingScreen`, `ProfilePartyScreen`, `LobbyScreen`,
    `VotingScreen`, `GameplayScreen`, `ResultsScreen`.
  - `src/engine/` — Pure TypeScript logic with zero React imports:
    - `starters.json` (curated opening sentences)
    - `vocabulary.json` (curated words, difficulty levels, and short definitions)
    - `cpuEngine.ts` (1v1 keyword-matching template engine)
    - `criticEngine.ts` (heuristic scoring, Best Line selector, tie-breaker, and Critics Score
      quote mapper)
  - `src/services/realtime.ts` — Supabase Realtime channel wrapper for room codes, presence, ready
    states, votes, and game state broadcasts.
  - `src/store/` — Zustand state stores.
- **No Dead Code or Phase 2 Bloat**: The `Hangman` tab MUST remain a locked visual placeholder
  (`PHASE 2`) only. Hangman game logic MUST NOT be scaffolded during Phase 1.
- **Strict Type Safety**: Shared TypeScript interfaces (`Player`, `PartySettings`, `StoryCommit`,
  `GamePhase`, `VoteState`, `CriticReport`) MUST be defined in `src/types/game.ts`.
- **Input Safety & Edge Cases**:
  - All player names and submitted sentences MUST be sanitized and trimmed.
  - Lobbies MUST enforce a maximum of `25` players and `6-digit numeric` party codes.
  - Random vocabulary word usage MUST be verified with a case-insensitive word-boundary regex
    (`\bword\b`).
  - All timers MUST cleanly clear on component unmount to prevent double-ticks or memory leaks.

## Branching, Deployment & Quality Gates

- **Branching & Environments**:
  - `main` MUST serve as the Cloudflare Pages **Production** branch (live site).
  - Feature work MUST happen on `develop/v1`, `develop/v2`, or feature branches off them;
    non-production branches deploy automatically to Cloudflare Pages **Preview URLs** for testing
    without affecting live players.
  - Environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) MUST NEVER be committed
    to Git; they MUST be configured in the Cloudflare Pages dashboard and local `.env`.
  - Realtime event names MUST remain backward-compatible when shipping future updates (`v2+`).
- **Pre-Merge Quality Gates**:
  - `npm run build` MUST succeed with zero TypeScript or Vite bundling errors.
  - All 6 Phase 1 screens MUST render cleanly at desktop (`1280px`) and mobile (`390px`) widths.
  - The following end-to-end flows MUST be verified before merging a PR:
    1. 1v1 vs CPU full loop (vote → turns → critic report).
    2. Group lobby with multiple tabs (6-digit code join, host-only settings lock, all-ready gate,
       5s vote, voice/text submit, and tie-breaker winner).

## Governance

- **Supremacy**: This constitution supersedes all other project practices, ad-hoc conventions, and
  unwritten assumptions. Any deviation MUST be documented and justified in the relevant plan or PR
  before merging.
- **Amendment Procedure**: Amendments MUST be proposed as a tracked change to
  `.specify/memory/constitution.md` with an updated version number, `Last Amended` date, and clear
  rationale. Backward-incompatible principle removals or redefinitions MUST include a migration
  note for affected code and specs.
- **Versioning Policy**: Semantic versioning (`MAJOR.MINOR.PATCH`) applies to this constitution:
  - `MAJOR`: Backward-incompatible governance or principle removals or redefinitions.
  - `MINOR`: New principle or section added, or materially expanded guidance.
  - `PATCH`: Clarifications, wording improvements, typo fixes, or non-semantic refinements.
- **Compliance Review**: Every specification, implementation plan, and pull request MUST verify
  compliance against the Core Principles, Tech Stack Standards, Coding & Architecture Rules, and
  Pre-Merge Quality Gates defined above.

**Version**: 1.0.0 | **Ratified**: 2026-12-20 | **Last Amended**: 2026-12-20
