# Implementation Plan: Landing Page & Navigation

**Branch**: `001-landing-page-navigation` | **Date**: 2026-12-20 | **Spec**: [spec.md](file:///C:/Users/neera/OneDrive/Documents/My%20projects/StoryVerse/specs/001-landing-page-navigation/spec.md)

**Input**: Feature specification from `/specs/001-landing-page-navigation/spec.md`

## Summary

Bootstrap the StoryVerse React 18 + Vite + TypeScript + Tailwind CSS + Framer Motion + Zustand
frontend project and implement **Epic 1: Landing Page & Navigation** following
`design_system_specification.md` (Cosmic 16-Bit Pixel Art). The landing screen delivers the
persistent top navigation bar (`STORYVERSE`, active `Complete the Story` tab, locked `Hangman`
`PHASE 2` tab with non-stacking `"Coming in Phase 2!"` toast, and `PLAY NOW` CTA), the cosmic
starfield and glowing energy portal hero with `1v1 VS CPU` and `GROUP PARTY [MAX 25]` actions,
corner `★` star-bullet feature highlights, the bottom 6-digit quick-join code pill bar with explicit
`JOIN`/`Enter` submission, and the floating cosmic pixel-art entry modal overlay ready for Epic 2.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict: true`), React 18+, Node.js 18+ (build toolchain)  
**Primary Dependencies**: Vite 5+, Tailwind CSS 3+, Framer Motion 11+, Zustand 4+/5+, Google Fonts (`Press Start 2P`, `Silkscreen`)  
**Storage**: N/A (100% client-side in-memory UI state for Epic 1)  
**Testing**: Vitest + `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom` + `jsdom`  
**Target Platform**: Modern desktop & mobile web browsers (`360px`–`1440px+`), hosted on Cloudflare Pages (`dist/` with SPA fallback)  
**Project Type**: Single-page web application (frontend-only SPA)  
**Performance Goals**: Instant interactive response (<200ms toast feedback, <1s modal handoff), low-CPU CSS starfield animation  
**Constraints**: Zero paid API keys; zero Hangman game logic; strict cosmic 16-bit pixel-art aesthetic (`design_system_specification.md`); `prefers-reduced-motion: reduce` support; zero horizontal overflow across `360px`–`1440px+`  
**Scale/Scope**: Project bootstrap + 1 landing screen (`LandingScreen`), 8 UI components, 1 Zustand navigation store, shared types, and full unit/component test coverage for Epic 1

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Constitution Rule | Status | Verification / Notes |
|-------------------|--------|----------------------|
| **I. Zero Paid API Keys (NON-NEGOTIABLE)** | PASS | 100% local browser UI; zero external APIs or paid keys. |
| **II. Authentic Cosmic Pixel-Art Aesthetic** | PASS | All 10 design tokens, `Press Start 2P` + `Silkscreen`, stepped pixel borders (`0px`/`2px` max radius), `Sky Glow` / `Ghost Cyan` buttons, star-bullets, code pill bar, and `image-rendering: pixelated;`. |
| **III. Host-Driven, View-Only Multiplayer** | PASS (N/A for Landing) | Landing only initiates mode entry; no gameplay controls introduced. |
| **IV. Mobile-First & Responsive Design** | PASS | Responsive Tailwind breakpoints tested across `360px`, `390px`, `1280px`, and `1440px+` with zero horizontal overflow. |
| **Tech Stack Standards** | PASS | React 18+, Vite, TypeScript (`strict: true`), Tailwind CSS, Framer Motion (`steps(6)`), Zustand, Cloudflare Pages `dist/` + `public/_redirects`. |
| **Coding & Architecture Rules** | PASS | Clean separation (`src/components/`, `src/pages/`, `src/store/`, `src/types/game.ts`); `useNavigationStore.ts` serves as a lightweight UI slice for Epic 1 (Epic 2 may keep it for modal/navigation state or fold it into `useLobbyStore` alongside `usePlayerStore` and `useGameStore`); `Hangman` strictly locked placeholder (`PHASE 2`); input sanitization (`\D` strip, 6-digit numeric); timer cleanup on unmount. |
| **Quality Gates** | PASS | `npm run build` zero-error check + automated Vitest suite + responsive `1280px` & `390px` verification. |

*Post-Phase 1 Re-Check*: All design artifacts (`research.md`, `data-model.md`, `contracts/landing-navigation.md`, `quickstart.md`) remain 100% compliant with zero violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-landing-page-navigation/
├── plan.md                             # This file (/speckit-plan command output)
├── research.md                         # Phase 0 output (/speckit-plan command)
├── data-model.md                       # Phase 1 output (/speckit-plan command)
├── quickstart.md                       # Phase 1 output (/speckit-plan command)
├── contracts/
│   └── landing-navigation.md           # Phase 1 UI & store contracts
├── checklists/
│   └── requirements.md                 # Spec quality checklist
└── tasks.md                            # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
index.html                              # Loads Google Fonts (Press Start 2P, Silkscreen) & title
package.json                            # Scripts (dev, build, test, preview) & dependencies
tsconfig.json                           # strict: true TypeScript config
vite.config.ts                          # Vite + Vitest configuration
tailwind.config.js                      # Cosmic 16-bit color tokens & pixel font families
postcss.config.js                       # PostCSS + Tailwind + Autoprefixer
public/
└── _redirects                          # Cloudflare Pages SPA fallback (/* /index.html 200)
src/
├── main.tsx                            # React root wrapped in Framer Motion MotionConfig
├── App.tsx                             # Root shell rendering LandingScreen
├── index.css                           # Tailwind directives, pixel-border utilities, starfield & reduced-motion CSS
├── types/
│   └── game.ts                         # Shared GameTab, GameMode, EntryModalState interfaces
├── store/
│   └── useNavigationStore.ts           # Lightweight Epic 1 UI slice for EntryModal handoff (Epic 2 may keep or fold into useLobbyStore)
├── components/
│   ├── PixelButton.tsx                 # Sky Glow primary, Ghost Cyan secondary, Ghost variants
│   ├── PixelModal.tsx                  # Floating cosmic pixel-art modal over dimmed portal
│   ├── PixelIcons.tsx                  # Crisp pixelated SVG icons (Padlock, Star, Copy/Arrow)
│   ├── PixelToast.tsx                  # Non-stacking retro toast ("Coming in Phase 2!")
│   ├── StarfieldBg.tsx                 # Deep-space twinkling pixel stars + ancient stone pillars & glowing portal
│   ├── TopNav.tsx                      # STORYVERSE logo, Complete the Story & Hangman [PHASE 2] tabs, PLAY NOW CTA
│   ├── QuickJoinBar.tsx                # Centered CODE: [ _ _ _ _ _ _ ] pill bar with JOIN submit & validation
│   └── EntryHandoffModal.tsx           # Floating Epic 2 placeholder modal confirming selected mode & prefilled code
└── pages/
    └── LandingScreen.tsx               # Full Epic 1 layout (TopNav, Hero, Star-Bullets, QuickJoinBar, EntryHandoffModal)
tests/
├── setup.ts                            # Testing Library jest-dom setup + matchMedia mock
└── LandingScreen.test.tsx              # End-to-end component tests covering US-1.1, US-1.2, US-1.3 & edge cases
```

**Structure Decision**: Single-project Vite SPA layout matching `.specify/memory/constitution.md`'s
prescribed `src/components/`, `src/pages/`, `src/store/`, and `src/types/game.ts` structure, with
`tests/` at the repository root for Vitest + Testing Library tests.

## Complexity Tracking

> No Constitution Check violations. No complexity exceptions required.
