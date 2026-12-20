---

description: "Actionable task list for Epic 1: Landing Page & Navigation"
---

# Tasks: Landing Page & Navigation

**Input**: Design documents from `/specs/001-landing-page-navigation/`

**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/landing-navigation.md`, `quickstart.md`

**Tests**: Component & user-flow tests with Vitest + React Testing Library are included per `plan.md` and `quickstart.md` to verify all Epic 1 acceptance scenarios and edge cases.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`[US1]`, `[US2]`, `[US3]`)
- Exact file paths included in every task description

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Bootstrap the React 18 + Vite + TypeScript (`strict: true`) + Tailwind CSS + Framer Motion + Zustand + Vitest project scaffold.

- [X] T001 Initialize project dependencies (React 18+, Vite, TypeScript, Tailwind CSS, PostCSS, Autoprefixer, Framer Motion, Zustand, Vitest, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`) and `dev`/`build`/`preview`/`test` scripts in `package.json`
- [X] T002 [P] Configure TypeScript with `"strict": true` and React JSX settings in `tsconfig.json` and `tsconfig.node.json`
- [X] T003 [P] Configure Vite React plugin and Vitest (`environment: 'jsdom'`, `setupFiles: './tests/setup.ts'`) in `vite.config.ts`
- [X] T004 [P] Configure all 10 Cosmic 16-Bit color tokens (`space-black: #040712`, `midnight-navy: #0A132C`, `slate-pillar: #1B2B52`, `electric-cyan: #38BDF8`, `sky-glow: #7CC8FF`, `pure-white: #FFFFFF`, `muted-star: #94A3B8`, `success-mint: #4ADE80`, `warning-amber: #FACC15`, `penalty-coral: #F87171`) and font families (`Press Start 2P`, `Silkscreen`) in `tailwind.config.js` and `postcss.config.js`
- [X] T005 [P] Create root HTML shell loading Google Fonts `Press Start 2P` and `Silkscreen` in `index.html` and Cloudflare Pages SPA fallback (`/* /index.html 200`) in `public/_redirects`
- [X] T006 [P] Create Vitest setup file importing `@testing-library/jest-dom` and mocking `window.matchMedia` in `tests/setup.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core types, navigation state store, pixel-art design system utilities, and reusable UI primitives required before user stories.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T007 Define `GameTab`, `GameMode` (`'1v1-cpu' | 'group-party' | 'join-party'`), `EntryModalState`, `QuickJoinFormState`, and `ToastNotice` TypeScript interfaces in `src/types/game.ts`
- [X] T008 [P] Implement Zustand `useNavigationStore` (`entryModal`, `openEntryModal(mode, prefilledCode?)` sanitizing codes via `.replace(/\D/g, '').slice(0, 6)`, and `closeEntryModal()`) in `src/store/useNavigationStore.ts`
- [X] T009 [P] Define Tailwind directives, cosmic pixel-art utility classes (stepped borders with `border-radius: 0px`, `image-rendering: pixelated;`, `.pixel-code-pill`), CSS twinkling starfield keyframes, and `@media (prefers-reduced-motion: reduce)` animation overrides in `src/index.css`
- [X] T010 [P] Create crisp pixelated SVG icons (`PixelPadlockIcon`, `PixelStarIcon`, `PixelArrowIcon`) with `image-rendering: pixelated;` in `src/components/PixelIcons.tsx`
- [X] T011 [P] Create reusable `PixelButton` supporting `primary` (`Sky Glow`: `#7CC8FF` bg, `#040712` text, `0 4px 0 #38BDF8` bevel shadow shifting down `2px` on `:active`), `secondary` (`Ghost Cyan`: `2px solid #38BDF8`), and `ghost` variants with `Press Start 2P` uppercase text (`0.75rem`–`0.85rem`) in `src/components/PixelButton.tsx`
- [X] T012 [P] Create reusable `PixelModal` (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `#0A132C` card with stepped `#38BDF8` border over dimmed portal backdrop `rgba(4, 7, 18, 0.78)`, `Escape` key & backdrop close, stepped `steps(6)` Framer Motion transition) in `src/components/PixelModal.tsx`

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - Game Selection Tabs & Top Navigation (Priority: P1) 🎯 MVP

**Goal**: Deliver the persistent top navigation bar (`STORYVERSE` logo, active glowing cyan `Complete the Story` tab, locked muted `Hangman` tab with pixel padlock & `PHASE 2` badge + non-stacking `"Coming in Phase 2!"` retro toast, and `PLAY NOW` primary button opening the floating `GROUP PARTY` entry modal).

**Independent Test**: Load the landing page, verify `Complete the Story` is active with cyan highlight and `Hangman` is locked with padlock + `PHASE 2` badge, click `Hangman` rapidly to verify a single `"Coming in Phase 2!"` toast appears and auto-dismisses without stacking, and click `PLAY NOW` to confirm the floating `GROUP PARTY` modal opens and closes cleanly.

### Implementation for User Story 1

- [X] T013 [P] [US1] Create non-stacking `PixelToast` (`role="status"`, `aria-live="polite"`, stepped cosmic border, Framer Motion `steps(6)` entrance/exit) in `src/components/PixelToast.tsx`
- [X] T014 [P] [US1] Create `EntryHandoffModal` wrapping `PixelModal` and reading `useNavigationStore` to display selected mode (`1v1 VS CPU`, `GROUP PARTY`, or `JOIN PARTY`), pre-filled 6-digit code when present, Epic 2 placeholder status, and `BACK TO LANDING` button in `src/components/EntryHandoffModal.tsx`
- [X] T015 [US1] Implement `TopNav` (`STORYVERSE` brand left, `<nav aria-label="Game selection">` center with `Complete the Story` `aria-current="page"` glowing cyan active tab and locked `Hangman` tab with `PixelPadlockIcon`, `PHASE 2` badge, `aria-disabled="true"` triggering `"Coming in Phase 2!"` toast via `onLockedTabClick`, and `PLAY NOW` primary `PixelButton` opening `'group-party'` modal) in `src/components/TopNav.tsx`
- [X] T016 [US1] Assemble `LandingScreen` with `TopNav`, `PixelToast` (managing a single `2800ms` auto-dismiss timeout ref cleared on re-trigger and on unmount), and `EntryHandoffModal` in `src/pages/LandingScreen.tsx`, and wire `src/App.tsx` and `src/main.tsx` (with `<MotionConfig reducedMotion="user">`)
- [X] T017 [US1] Add automated tests for US-1.1 (top nav elements, active `Complete the Story` tab, locked `Hangman` padlock & `PHASE 2` badge, `"Coming in Phase 2!"` toast display/deduplication/auto-dismiss, and `PLAY NOW` opening `GROUP PARTY` modal) in `tests/LandingScreen.test.tsx`

**Checkpoint**: User Story 1 is independently functional and testable as the MVP increment.

---

## Phase 4: User Story 2 - Choose Game Mode & Quick-Join Party Code (Priority: P1)

**Goal**: Deliver the centered Hero section (`LEVEL UP YOUR VOCABULARY`, `COMPLETE THE STORY`, subtitle, `1v1 VS CPU` & `GROUP PARTY [MAX 25]` buttons) and the bottom quick-join 6-digit code pill bar (`CODE: [ _ _ _ _ _ _ ]`) with input sanitization, inline validation, and explicit `JOIN` / `Enter` submission into the floating `JOIN PARTY` modal.

**Independent Test**: Click `1v1 VS CPU` and `GROUP PARTY` to verify their respective modal handoffs; test quick-join with `< 6` digits (inline error, modal stays closed), paste `849-201` (normalizes to `849201` without auto-submitting), and submit via `JOIN` button and `Enter` key (modal opens in `JOIN PARTY` mode with `849201` pre-filled).

### Implementation for User Story 2

- [X] T018 [P] [US2] Implement `QuickJoinBar` dark translucent pill bar (`rgba(10, 19, 44, 0.85)`, `2px solid #1B2B52`, `CODE:` label, `Silkscreen` wide-tracked `inputMode="numeric"` `maxLength={6}` input stripping non-digits via `.replace(/\D/g, '').slice(0, 6)` on input/paste, explicit `JOIN` submit button and `Enter` key submission with zero auto-submit on 6th digit, and inline `penalty-coral` validation error when length `< 6`) in `src/components/QuickJoinBar.tsx`
- [X] T019 [US2] Add Hero section (`LEVEL UP YOUR VOCABULARY` eyebrow, single `<h1>` `COMPLETE THE STORY` using `clamp(1.75rem, 5vw, 3.5rem)` uppercase `Press Start 2P`, concise subtitle, side-by-side `1v1 VS CPU` secondary button and `GROUP PARTY` + `MAX 25` primary button) and centered `QuickJoinBar` to `src/pages/LandingScreen.tsx`
- [X] T020 [US2] Add automated tests for US-1.2 and edge cases (`1v1 VS CPU` & `GROUP PARTY` modal handoffs, non-numeric stripping & `849-201` paste normalization without auto-submit, `< 6` digit inline error blocking submission, and `JOIN` / `Enter` opening `JOIN PARTY` modal with `849201` pre-filled) in `tests/LandingScreen.test.tsx`

**Checkpoint**: User Stories 1 and 2 both work independently and end-to-end.

---

## Phase 5: User Story 3 - Cosmic Pixel-Art Presentation, Responsive Layout & Reduced Motion (Priority: P2)

**Goal**: Deliver the full Cosmic 16-Bit Pixel Art atmosphere (`StarfieldBg` twinkling stars + ancient stone pillars & glowing cyan portal), corner `★` star-bullet feature callouts, responsive `360px`–`1440px+` layout with zero horizontal overflow, keyboard focus states, and `prefers-reduced-motion: reduce` compliance.

**Independent Test**: Inspect `StarfieldBg`, corner `★` feature callouts, and responsive layout across `360px`, `390px`, `1280px`, and `1440px` viewports; verify keyboard navigation and `Escape` modal dismissal; verify reduced-motion CSS & Framer Motion config halt ambient starfield animations.

### Implementation for User Story 3

- [X] T021 [P] [US3] Implement `StarfieldBg` with deep-space `#040712` backdrop, lightweight CSS twinkling pixel star layers, and pixel-art ancient stone pillars framing a glowing cyan energy portal (`aria-hidden="true"`, respects `prefers-reduced-motion: reduce`) in `src/components/StarfieldBg.tsx`
- [X] T022 [US3] Integrate `StarfieldBg`, bottom-left and bottom-right `★` (`PixelStarIcon`) feature callouts, responsive mobile-first flex/grid wrapping (`360px`–`1440px+` zero horizontal overflow), and high-contrast cyan keyboard focus rings into `src/pages/LandingScreen.tsx`
- [X] T023 [US3] Add automated tests for US-1.3 (decorative `StarfieldBg` `aria-hidden="true"`, corner star-bullet feature callouts rendered, single `<h1>`, keyboard `Escape` modal close, and accessible `role="dialog"` / `aria-invalid` attributes) in `tests/LandingScreen.test.tsx`

**Checkpoint**: All 3 user stories are complete, responsive, accessible, and independently testable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final build, test, and constitution/quickstart quality-gate verification.

- [X] T024 Run `npm install`, `npm test`, and `npm run build` to verify all unit/component tests pass and TypeScript (`strict: true`) + Vite production build succeed with zero errors
- [ ] T025 Run `specs/001-landing-page-navigation/quickstart.md` verification checklist (zero Hangman game logic, zero paid API keys, `public/_redirects` SPA fallback intact, reduced-motion CSS present) and explicitly verify rendered layout in a real browser at `360px`, `390px`, and `1280px` viewports confirming zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Starts immediately (`T001` first, then `T002`–`T006` in parallel).
- **Phase 2 (Foundational)**: Depends on Phase 1 (`T007` first, then `T008`–`T012` in parallel). BLOCKS all user stories.
- **Phase 3 (US1 - P1 MVP)**: Depends on Phase 2 (`T013` & `T014` in parallel → `T015` → `T016` → `T017`).
- **Phase 4 (US2 - P1)**: Depends on Phase 2 & `T016` (`T018` in parallel with US1 if desired → `T019` → `T020`).
- **Phase 5 (US3 - P2)**: Depends on Phase 2 & `T019` (`T021` in parallel → `T022` → `T023`).
- **Phase 6 (Polish)**: Depends on Phases 3–5 (`T024` → `T025`).

### Parallel Opportunities

- **Setup**: `T002`, `T003`, `T004`, `T005`, `T006` all modify separate config files and can run in parallel.
- **Foundational**: `T008`, `T009`, `T010`, `T011`, `T012` all create separate files and can run in parallel after `T007`.
- **US1**: `T013` (`PixelToast.tsx`) and `T014` (`EntryHandoffModal.tsx`) can run in parallel.
- **Cross-Story**: `T018` (`QuickJoinBar.tsx`) and `T021` (`StarfieldBg.tsx`) are standalone components that can be authored in parallel with US1 components before integrating into `LandingScreen.tsx`.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup) + Phase 2 (Foundational).
2. Complete Phase 3 (US1: Top Navigation, locked `Hangman` toast, `PLAY NOW` modal handoff).
3. Validate US1 independently via `npm test`.

### Incremental Delivery

1. Phase 1 + Phase 2 → Cosmic pixel-art foundation & store ready.
2. Phase 3 (US1) → Top nav + locked Phase 2 tab + modal handoff live.
3. Phase 4 (US2) → Hero mode selection + 6-digit Quick-Join bar live.
4. Phase 5 (US3) → Full cosmic starfield/portal backdrop, star-bullets, responsive & reduced-motion polish live.
5. Phase 6 → `npm test` + `npm run build` quality gate green.

---

## Phase 7: Convergence

- [X] T026 Remove `maxLength={6}` truncation (or handle `onPaste` with `sanitizePartyCode`) in `src/components/QuickJoinBar.tsx` so pasting hyphenated/formatted codes such as `849-201` normalizes to all 6 digits (`849201`), and add a clipboard paste test in `tests/LandingScreen.test.tsx` per FR-006 (partial)
- [ ] T027 Verify rendered landing page layout in a real browser at `360px`, `390px`, and `1280px` viewports confirming zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`) and complete `T025` per SC-004 (missing)
